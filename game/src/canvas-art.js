// Shared vector primitives. All drawings use the same 1280 x 720 coordinate space.
export const TAU = 2 * Math.PI
export const MINT = '#62ffe2'
export const INK = '#081931'
export const GOLD = '#ffda3b'
export const RED = '#ff425a'
export const teamColor = team => team === 'yellow' ? GOLD : RED

export function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function gradient(c, x1, y1, x2, y2, ...inks) {
  const g = c.createLinearGradient(x1, y1, x2, y2)
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink))
  return g
}

export function glow(c, x, y, r, ink, fade) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, ink)
  g.addColorStop(1, fade)
  return g
}

function finish(c, fill, stroke, width) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}

export function oval(c, x, y, rx, ry, fill, stroke, width = 1) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, TAU)
  finish(c, fill, stroke, width)
}

export function disc(c, x, y, r, fill, stroke, width = 1) {
  oval(c, x, y, r, r, fill, stroke, width)
}

export function box(c, x, y, w, h, r, fill, stroke, width = 1) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  finish(c, fill, stroke, width)
}

export function path(c, xy, fill, stroke, width = 1) {
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  if (fill) c.closePath()
  finish(c, fill, stroke, width)
}

export function line(c, xy, stroke, width = 1) {
  path(c, xy, null, stroke, width)
}

export function sparkle(c, x, y, r, fill) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  path(c, [0,-1, .16,-.18, .78,0, .16,.15, 0,1, -.16,.15, -.78,0, -.16,-.18], fill)
  c.restore()
}

export function label(c, value, x, y, size, color = 'white', opts = {}) {
  const { weight = 800, align = 'center', italic = false, spacing = 0, squash = 1 } = opts
  c.save()
  c.translate(x, y)
  c.scale(squash, 1)
  c.fillStyle = color
  c.font = (italic ? 'italic ' : '') + weight + ' ' + size + 'px "Noto Sans Display", "Arial", sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.letterSpacing = spacing + 'px'
  c.fillText(value, 0, -size * 0.055, opts.width ?? 2000)
  c.restore()
}
