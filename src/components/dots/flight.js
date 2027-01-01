import { GOLDEN_ANGLE, seededRandom } from '@/components/dots/math'

// Distances are measured in "focus lengths": a card one away from the camera is
// drawn at its natural size, two away at half of it, and so on.
const GAP = 2.1 // between one project and the next
const FAR = 1 + GAP * 3 // where a card emerges from the haze
const NEAR = 0.14 // where a dot has passed the lens
const SPRITE_SIZES = [4, 8, 16, 32, 64]
// Cards come out of the haze three stops away; one more is time to download.
const LOAD_AHEAD = 4

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const haze = (distance) =>
  distance <= 1 ? 1 : clamp(1 - (distance - 1) / (FAR - 1)) ** 1.5
// Crowds carry much further than cards: the big ones ahead are a glow from the
// very start, which is what there is to fly toward.
const glow = (distance) => (distance <= 1 ? 1 : 1 / (1 + (distance - 1) * 0.07))

/** Slows near each whole number, so the camera lingers on every project. */
const linger = (t) => t - (Math.sin(2 * Math.PI * t) / (2 * Math.PI)) * 0.78

/**
 * A camera flying through a line of project cards, each in a cloud of its own
 * visitors. The cards are ordinary elements moved with transforms; the dots are
 * drawn on one canvas over them, leaving out any that a nearer card would hide.
 *
 * Scroll position decides where the camera is going. The loop only runs while
 * it is still getting there.
 */
export class Flight {
  /**
   * @param {object} elements the parts of the section, by name
   * @param {number[]} crowds how many dots surround each card, in order
   * @param {number[]} colorOf the index into `colors` for each card's dots
   */
  constructor(elements, crowds, colorOf) {
    // track, stage, canvas, intro, and one each per project: cards, veils,
    // captions, marks.
    Object.assign(this, elements)
    this.context = this.canvas.getContext('2d')
    this.colorOf = colorOf
    this.sprites = []
    this.camera = null
    this.pointer = { x: 0, y: 0 }
    this.drift = { x: 0, y: 0 }
    this.frame = null
    this.visible = false
    this.tick = this.tick.bind(this)

    const random = seededRandom(28)
    this.clouds = crowds.map((count) => {
      const angle = new Float32Array(count)
      const radius = new Float32Array(count)
      const depth = new Float32Array(count)
      for (let i = 0; i < count; i++) {
        angle[i] = i * GOLDEN_ANGLE
        // From just clear of the card's corners outward, thinning as it goes.
        radius[i] = 1.05 + random() ** 1.5 * 1.25
        depth[i] = (random() - 0.5) * GAP
      }
      return { count, angle, radius, depth }
    })
  }

  /** Reads the layout. Returns false when the CSS has the section laid out flat. */
  measure() {
    this.active = getComputedStyle(this.stage).position === 'sticky'
    if (!this.active) {
      this.release()
      return false
    }

    const width = this.stage.clientWidth
    const height = this.stage.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    Object.assign(this, { width, height, dpr })
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.cardWidth = this.cards[0].offsetWidth
    this.cardHeight = this.cards[0].offsetHeight
    // The cards are centred by CSS in the space between header and captions.
    this.centerX = this.cards[0].offsetLeft + this.cardWidth / 2
    this.centerY = this.cards[0].offsetTop + this.cardHeight / 2
    this.dotSize = width < 640 ? 5.5 : 7.5

    // Alternate sides, so each card passes and leaves the next one in view.
    const sway = Math.min(width * 0.16, this.cardWidth * 0.36)
    this.places = this.cards.map((_, index) => ({
      x: index % 2 ? sway : -sway,
      y: (index % 3 - 1) * this.cardHeight * 0.05,
      z: index * GAP,
    }))
    // How closely the camera lines up with a card. On a phone there is no room
    // beside one, so it all but centres.
    this.follow = width < 640 ? 0.9 : 0.62
    // The approach starts well off to one side and zoomed in, with every crowd
    // strung out into the distance, then swings in line with the first card.
    this.approach = {
      x: -width * (width < 640 ? 0.55 : 0.88),
      y: this.cardHeight * (width < 640 ? 0.9 : 0.35),
    }
    this.wake()
    return true
  }

  setColors(colors) {
    this.sprites = colors.map((color) =>
      SPRITE_SIZES.map((size) => {
        const sprite = document.createElement('canvas')
        sprite.width = sprite.height = size + 2
        const context = sprite.getContext('2d')
        context.fillStyle = color
        context.beginPath()
        context.arc(size / 2 + 1, size / 2 + 1, size / 2, 0, Math.PI * 2)
        context.fill()
        return sprite
      }),
    )
    this.wake()
  }

  setPointer(x, y) {
    this.pointer = { x, y }
    this.wake()
  }

  setVisible(visible) {
    this.visible = visible
    if (visible) {
      // Arriving from elsewhere on the page is a cut, not a flight.
      this.camera = null
      this.wake()
    }
  }

  /** Lets the screenshots load up to a few stops past the one given. */
  load(stop) {
    this.cards.forEach((card, index) => {
      if (index <= stop + LOAD_AHEAD) card.dataset.near = ''
    })
  }

  /** How far through the section the page is, in projects. -1 is the approach. */
  progress() {
    const travel = this.track.offsetHeight - this.height
    const scrolled = clamp(-this.track.getBoundingClientRect().top, 0, travel)
    return (scrolled / travel) * (this.cards.length + 0.15) - 1
  }

  /** The page position at which a project is in focus. */
  scrollFor(index) {
    const travel = this.track.offsetHeight - this.height
    const top = this.track.getBoundingClientRect().top + window.scrollY
    return top + (travel * (index + 1)) / (this.cards.length + 0.15)
  }

  wake() {
    if (this.frame === null && this.active && this.visible) {
      this.lastTime = null
      this.frame = requestAnimationFrame(this.tick)
    }
  }

  tick(time) {
    this.frame = null
    const elapsed = Math.min(64, this.lastTime === null ? 16 : time - this.lastTime)
    this.lastTime = time

    const target = this.progress()
    this.camera ??= target
    const ease = 1 - Math.exp(-elapsed / 110)
    this.camera += (target - this.camera) * ease
    this.drift.x += (this.pointer.x - this.drift.x) * ease * 0.5
    this.drift.y += (this.pointer.y - this.drift.y) * ease * 0.5

    const moving =
      Math.abs(target - this.camera) > 0.0004 ||
      Math.abs(this.pointer.x - this.drift.x) > 0.002 ||
      Math.abs(this.pointer.y - this.drift.y) > 0.002
    if (!moving) this.camera = target

    this.render()
    if (moving) this.frame = requestAnimationFrame(this.tick)
  }

  render() {
    const stop = linger(this.camera)
    const z = stop * GAP

    // The camera leans toward whichever card is nearest, but never all the way.
    const before = Math.floor(stop)
    const blend = clamp(stop - before)
    const eased = blend * blend * (3 - 2 * blend)
    const standing = (index) => {
      if (index < 0) return this.approach
      const place = this.places[Math.min(index, this.places.length - 1)]
      return { x: place.x * this.follow, y: place.y * this.follow }
    }
    const from = standing(before)
    const to = standing(before + 1)
    const eye = {
      x: from.x + (to.x - from.x) * eased + this.drift.x * this.width * 0.03,
      y: from.y + (to.y - from.y) * eased + this.drift.y * this.height * 0.03,
      z,
      // Both ease away as the first card arrives.
      zoom: 1 + 0.9 * (before < 0 ? 1 - eased : 0),
      shift: before < 0 ? -this.width * 0.12 * (1 - eased) : 0,
    }

    this.load(stop)
    const shown = this.placeCards(eye)
    this.drawDots(eye, shown)
    this.setText(stop)
  }

  /** Moves the cards and returns the rectangles they now cover, nearest first. */
  placeCards(eye) {
    const shown = []
    this.cards.forEach((card, index) => {
      const place = this.places[index]
      const distance = place.z - eye.z + 1
      const scale = eye.zoom / distance
      // Gone by the time it fills the screen.
      const opacity =
        clamp((distance - 0.3) / 0.32) * clamp((FAR - distance) / 0.8)

      if (opacity < 0.004) {
        card.style.visibility = 'hidden'
        return
      }
      const x = (place.x - eye.x) * scale + eye.shift
      const y = (place.y - eye.y) * scale
      card.style.visibility = 'visible'
      card.style.opacity = opacity.toFixed(3)
      // Haze is laid over the card, not cut out of it: a see-through card would
      // show the one behind.
      this.veils[index].style.opacity = (1 - haze(distance)).toFixed(3)
      card.style.zIndex = this.cards.length - index
      card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      card.style.pointerEvents = Math.abs(distance - 1) < 0.45 ? 'auto' : 'none'

      shown.push({
        distance,
        opacity,
        left: this.centerX + x - (this.cardWidth / 2) * scale,
        right: this.centerX + x + (this.cardWidth / 2) * scale,
        top: this.centerY + y - (this.cardHeight / 2) * scale,
        bottom: this.centerY + y + (this.cardHeight / 2) * scale,
      })
    })
    return shown
  }

  drawDots(eye, shown) {
    const { context, dpr, width, height, sprites } = this
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, this.canvas.width, this.canvas.height)
    if (sprites.length === 0) return

    // The ellipse through the card's corners.
    const radiusX = this.cardWidth * Math.SQRT1_2
    const radiusY = this.cardHeight * Math.SQRT1_2

    this.clouds.forEach((cloud, index) => {
      const place = this.places[index]
      const offset = place.z - eye.z + 1
      if (offset + GAP / 2 < NEAR) return

      const colorSprites = sprites[this.colorOf[index]]
      // Each cloud turns a little as it is flown through.
      const turn = (1 - offset) * 0.16

      for (let i = 0; i < cloud.count; i++) {
        const distance = offset + cloud.depth[i]
        if (distance < NEAR) continue

        const scale = eye.zoom / distance
        const angle = cloud.angle[i] + turn
        const x =
          this.centerX +
          eye.shift +
          (place.x + Math.cos(angle) * cloud.radius[i] * radiusX - eye.x) * scale
        const y =
          this.centerY +
          (place.y + Math.sin(angle) * cloud.radius[i] * radiusY - eye.y) * scale
        const size = Math.max(1.4 * eye.zoom, this.dotSize * scale)
        if (x < -size || x > width + size || y < -size || y > height + size) {
          continue
        }

        let alpha = glow(distance) * clamp((distance - NEAR) / 0.6)
        for (const card of shown) {
          if (
            card.distance < distance &&
            x > card.left &&
            x < card.right &&
            y > card.top &&
            y < card.bottom
          ) {
            alpha *= 1 - card.opacity
          }
        }
        if (alpha < 0.02) continue

        const pixels = size * dpr
        const sprite =
          colorSprites[SPRITE_SIZES.findIndex((option) => option >= pixels)] ??
          colorSprites.at(-1)
        context.globalAlpha = alpha
        context.drawImage(
          sprite,
          x * dpr - pixels / 2,
          y * dpr - pixels / 2,
          pixels,
          pixels,
        )
      }
    })
    context.globalAlpha = 1
  }

  setText(stop) {
    const show = (element, opacity) => {
      element.style.opacity = opacity.toFixed(3)
      element.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none'
    }
    show(this.intro, clamp((-0.42 - stop) / 0.2))
    this.captions.forEach((caption, index) =>
      show(caption, clamp((0.4 - Math.abs(stop - index)) / 0.16)),
    )
    this.marks.forEach((mark, index) => {
      mark.style.transform = `scaleX(${clamp(stop - index + 1).toFixed(3)})`
    })
  }

  /** Hands the elements back to the stylesheet. */
  release() {
    if (this.frame !== null) cancelAnimationFrame(this.frame)
    this.frame = null
    this.camera = null
    for (const element of [
      this.intro,
      ...this.cards,
      ...this.veils,
      ...this.captions,
      ...this.marks,
    ]) {
      element.removeAttribute('style')
    }
  }
}
