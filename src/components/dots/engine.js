/** Small seeded generator, so the opening scatter is the same on every visit. */
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const POINTER_RADIUS = 64
const POINTER_FORCE = 3.2

/**
 * Draws a few thousand dots on a canvas and springs each one to its target.
 *
 * The loop only runs while something is moving: once every dot has settled it
 * stops, and it stays stopped until the targets, focus or pointer change.
 */
export class DotEngine {
  constructor(canvas, { reduceMotion = false } = {}) {
    this.canvas = canvas
    this.context = canvas.getContext('2d')
    this.reduceMotion = reduceMotion
    this.count = 0
    this.colors = []
    this.sprites = []
    this.focus = -1
    this.pointer = null
    this.frame = null
    this.visible = true
    this.tick = this.tick.bind(this)
  }

  resize(width, height) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.width = width
    this.height = height
    this.canvas.width = Math.round(width * this.dpr)
    this.canvas.height = Math.round(height * this.dpr)
  }

  setColors(colors) {
    this.colors = colors
    this.sprites = []
    this.wake()
  }

  /**
   * @param {{count: number, x: Float32Array, y: Float32Array,
   *   alpha: Float32Array, color: Uint8Array, group: Uint8Array,
   *   size: number}} targets
   */
  setTargets(targets) {
    const first = this.count === 0
    this.targets = targets
    this.focus = -1

    if (this.count !== targets.count) {
      this.count = targets.count
      const random = seededRandom(20)
      this.x = new Float32Array(this.count)
      this.y = new Float32Array(this.count)
      this.vx = new Float32Array(this.count)
      this.vy = new Float32Array(this.count)
      this.alpha = new Float32Array(this.count)
      this.stiffness = new Float32Array(this.count)
      for (let i = 0; i < this.count; i++) {
        this.x[i] = random() * this.width
        this.y[i] = random() * this.height
        // Slightly uneven springs, so groups gather like a crowd, not a grid.
        this.stiffness[i] = 0.022 + random() * 0.03
      }
    }

    if (first) this.size = targets.size
    if (this.reduceMotion) this.settle()
    this.wake()
  }

  /** Put every dot on its target at once. */
  settle() {
    const { x, y, alpha, size } = this.targets
    this.x.set(x)
    this.y.set(y)
    this.alpha.set(alpha)
    this.vx.fill(0)
    this.vy.fill(0)
    this.size = size
  }

  setFocus(group) {
    if (group === this.focus) return
    this.focus = group
    this.wake()
  }

  setPointer(pointer) {
    if (this.reduceMotion) return
    this.pointer = pointer
    this.wake()
  }

  setVisible(visible) {
    this.visible = visible
    if (visible) this.wake()
  }

  wake() {
    if (this.frame === null && this.targets && this.visible) {
      this.frame = requestAnimationFrame(this.tick)
    }
  }

  tick() {
    this.frame = null
    const moving = this.step()
    this.draw()
    if (moving) this.wake()
  }

  step() {
    const { targets, pointer } = this
    const sizeGap = targets.size - this.size
    this.size += this.reduceMotion ? sizeGap : sizeGap * 0.12
    let moving = Math.abs(sizeGap) > 0.01

    for (let i = 0; i < this.count; i++) {
      const visible =
        targets.alpha[i] *
        (this.focus === -1 || this.focus === targets.group[i] ? 1 : 0.16)
      const alphaGap = visible - this.alpha[i]
      if (Math.abs(alphaGap) > 0.004) {
        this.alpha[i] += this.reduceMotion ? alphaGap : alphaGap * 0.14
        moving = true
      }

      if (this.reduceMotion) continue

      const dx = targets.x[i] - this.x[i]
      const dy = targets.y[i] - this.y[i]
      let ax = dx * this.stiffness[i]
      let ay = dy * this.stiffness[i]

      if (pointer) {
        const px = this.x[i] - pointer.x
        const py = this.y[i] - pointer.y
        const distance = Math.hypot(px, py)
        if (distance < POINTER_RADIUS && distance > 0.01) {
          const push = (1 - distance / POINTER_RADIUS) ** 2 * POINTER_FORCE
          ax += (px / distance) * push
          ay += (py / distance) * push
        }
      }

      this.vx[i] = (this.vx[i] + ax) * 0.8
      this.vy[i] = (this.vy[i] + ay) * 0.8
      this.x[i] += this.vx[i]
      this.y[i] += this.vy[i]
      if (Math.abs(this.vx[i]) + Math.abs(this.vy[i]) > 0.02) moving = true
    }

    return moving
  }

  /** One pre-drawn disc per colour: far cheaper than thousands of arc() calls. */
  sprite(color) {
    const pixels = Math.max(2, Math.round(this.size * this.dpr * 4) / 4)
    if (this.spritePixels !== pixels) {
      this.sprites = []
      this.spritePixels = pixels
    }
    if (!this.sprites[color]) {
      const sprite = document.createElement('canvas')
      sprite.width = sprite.height = Math.ceil(pixels) + 2
      const context = sprite.getContext('2d')
      context.fillStyle = this.colors[color]
      context.beginPath()
      context.arc(sprite.width / 2, sprite.width / 2, pixels / 2, 0, Math.PI * 2)
      context.fill()
      this.sprites[color] = sprite
    }
    return this.sprites[color]
  }

  draw() {
    const { context, dpr, targets } = this
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, this.canvas.width, this.canvas.height)

    for (let i = 0; i < this.count; i++) {
      if (this.alpha[i] < 0.01) continue
      const sprite = this.sprite(targets.color[i])
      const half = sprite.width / 2
      context.globalAlpha = this.alpha[i]
      context.drawImage(sprite, this.x[i] * dpr - half, this.y[i] * dpr - half)
    }
    context.globalAlpha = 1
  }

  destroy() {
    if (this.frame !== null) cancelAnimationFrame(this.frame)
    this.frame = null
    this.targets = null
  }
}
