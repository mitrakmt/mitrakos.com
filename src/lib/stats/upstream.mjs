import { setTimeout as sleep } from 'node:timers/promises'

/** Tries per request, the first included. */
const MAX_ATTEMPTS = 4

/** Longest a single try may take, from connecting to the end of the body. */
const ATTEMPT_TIMEOUT_MS = 10_000

/** Wait before the first retry; doubles for each one after it. */
const BACKOFF_MS = 500

/**
 * Longest all the requests behind one report may take together, retries and
 * queueing included. Next abandons a page that takes over 60 seconds to build,
 * so an unreachable upstream has to give up — and let the caller fall back to
 * the snapshot — before that.
 */
const REPORT_BUDGET_MS = 45_000

/**
 * Creates the fetch one report makes its upstream requests with: `label` names
 * the request in logs and errors, the rest is as for `fetch`. It resolves to
 * `{ ok, status, body }` with the body already read as text.
 *
 * Network errors, timeouts, 429s and 5xxs are retried; every other status is an
 * answer, and is returned on the first try. A request that never gets through
 * rejects, or resolves to the last 429 or 5xx, so callers see what they would
 * have seen without the retry.
 *
 * Only for requests that are safe to repeat — everything /stats sends is a read
 * or a token exchange. Make one per report, because the time budget starts here.
 * Pass a `createLimiter` as `withSlot` to cap how many run at once.
 */
export function createUpstreamFetch({ withSlot = (task) => task() } = {}) {
  const deadline = Date.now() + REPORT_BUDGET_MS

  return async function upstreamFetch(label, url, init) {
    for (let attempt = 1; ; attempt += 1) {
      let response
      let error
      try {
        response = await withSlot(() =>
          tryOnce(urlForAttempt(url, attempt), init, deadline),
        )
        if (response.status !== 429 && response.status < 500) return response
      } catch (cause) {
        error = cause
      }

      // The slot is free during the wait, so a struggling request does not
      // hold up the ones behind it.
      const wait = BACKOFF_MS * 2 ** (attempt - 1) * (0.5 + Math.random() / 2)
      const reason = error
        ? (error.cause?.code ?? error.message)
        : `status ${response.status}`

      if (attempt === MAX_ATTEMPTS || Date.now() + wait >= deadline) {
        if (response) return response
        throw new Error(`${label} failed on attempt ${attempt}: ${reason}`, {
          cause: error,
        })
      }

      console.warn(
        `[stats] ${label}: ${reason}, retrying (${attempt}/${MAX_ATTEMPTS - 1})`,
      )
      await sleep(wait)
    }
  }
}

/**
 * Marks retries with a fragment, which is never sent upstream.
 *
 * Next dedupes identical GETs within a render, so without this a retry would be
 * handed the failure it is retrying. Passing a signal normally opts out of
 * that, but Next drops the signal when it revalidates a stale cache entry,
 * which is what every hourly rebuild of /stats does.
 */
function urlForAttempt(url, attempt) {
  if (attempt === 1) return url
  const marked = new URL(url)
  marked.hash = `attempt-${attempt}`
  return marked
}

async function tryOnce(url, init, deadline) {
  const timeout = Math.min(ATTEMPT_TIMEOUT_MS, deadline - Date.now())
  if (timeout <= 0) throw new Error('ran out of time')

  const controller = new AbortController()
  let timer

  // Raced as well as aborted, for the same reason: when Next drops the signal,
  // the abort alone would leave this waiting on a dead connection.
  const timedOut = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`no response within ${timeout}ms`)
      reject(error)
      controller.abort(error)
    }, timeout)
  })

  const read = async () => {
    const response = await fetch(url, { ...init, signal: controller.signal })
    // Read here so a connection lost halfway through the body is retried too.
    const body = await response.text()
    return { ok: response.ok, status: response.status, body }
  }

  try {
    return await Promise.race([read(), timedOut])
  } finally {
    clearTimeout(timer)
  }
}

/** Runs at most `max` tasks at once, the rest in the order they arrived. */
export function createLimiter(max) {
  const waiting = []
  let active = 0

  return async function run(task) {
    if (active < max) active += 1
    else await new Promise((resolve) => waiting.push(resolve))

    try {
      return await task()
    } finally {
      // Hand the slot straight to the next in line, or give it back.
      const next = waiting.shift()
      if (next) next()
      else active -= 1
    }
  }
}
