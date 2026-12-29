// World units are pixels at the reference viewport. Integrate at 120 Hz.
export const SHEET = { left: 24, right: 1256, top: 154, bottom: 556, nearHog: 264,
  farHog: 748, hack: 112, tee: 1018, mid: 355, house: 166, back: 1184 }
export const RADIUS = 23
export const STEP = 1 / 120
const DRAG = 105
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
export const speed = stone => Math.hypot(stone.vx, stone.vy)
export const throwDistance = power => 366 + 900 * power
export const weightCall = power => power < .49 ? 'Guard' : power < .73 ? 'Draw' : 'Takeout'
export const DRAW_POWER = (SHEET.tee - SHEET.hack - throwDistance(0)) / (throwDistance(1) - throwDistance(0))

export function isOutOfPlay(rock) {
  return rock.y - RADIUS <= SHEET.top || rock.y + RADIUS >= SHEET.bottom ||
    rock.x - RADIUS > SHEET.back || rock.x - RADIUS <= SHEET.left
}

export function createStone(team, x = SHEET.hack, y = SHEET.mid, angle = 0) {
  return { team, x, y, vx: 0, vy: 0, angle, spin: 0, hit: false, out: false }
}

export function deliverStone(team, angle, distance, curl) {
  const rock = createStone(team)
  const v = Math.sqrt(2 * DRAG * distance)
  rock.vx = v * Math.cos(angle)
  rock.vy = v * Math.sin(angle)
  rock.spin = curl
  return rock
}

export function slideWithCurl(rock, dt, sweep = 0) {
  const v = speed(rock)
  if (v === 0) return
  const next = Math.max(0, v - DRAG * (1 - 0.16 * sweep) * dt)
  const travel = (v + next) * 0.5 * dt
  const heading = Math.atan2(rock.vy, rock.vx)
  const turn = rock.spin * 0.47 * (1 - Math.min(1, v / 520)) ** 2 * dt * (1 - 0.68 * sweep)
  rock.x += travel * Math.cos(heading + turn / 2)
  rock.y += travel * Math.sin(heading + turn / 2)
  rock.vx = next * Math.cos(heading + turn)
  rock.vy = next * Math.sin(heading + turn)
  rock.angle += rock.spin * dt * Math.min(3, v / 60)
}

// Same integrator as a live throw. Stop the preview at first contact.
export function traceDelivery(angle, distance, curl, stones = [], sweep = 0) {
  const stone = deliverStone('red', angle, distance, curl)
  const dots = [{x:stone.x, y:stone.y}]
  let contact
  for (let frame = 1; speed(stone) > 0; frame++) {
    slideWithCurl(stone, STEP, sweep)
    contact = stones.find(s => !s.out && Math.hypot(s.x-stone.x, s.y-stone.y) < 2*RADIUS)
    if (contact || isOutOfPlay(stone) || !speed(stone)) break
    if (frame % 8 === 0) dots.push({x:stone.x, y:stone.y})
  }
  dots.push({x:stone.x, y:stone.y})
  return { dots, contact, stone }
}

export function resolveCollision(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const gap = Math.hypot(dx, dy)
  if (gap >= RADIUS * 2) return 0
  const nx = gap ? dx / gap : 1
  const ny = gap ? dy / gap : 0
  const split = RADIUS - gap / 2
  a.x -= nx * split
  a.y -= ny * split
  b.x += nx * split
  b.y += ny * split
  const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (closing <= 0) return 0
  // Equal mass granite, restitution 0.94, with a small tangential impulse.
  const impulse = closing * 0.97
  const rub = clamp((a.spin + b.spin) * 2, -closing * 0.04, closing * 0.04)
  const ix = nx * impulse - ny * rub
  const iy = ny * impulse + nx * rub
  a.vx -= ix
  a.vy -= iy
  b.vx += ix
  b.vy += iy
  a.spin -= rub * 0.18
  b.spin -= rub * 0.18
  a.firstContactTeam ??= b.team
  b.firstContactTeam ??= a.team
  a.hit = b.hit = true
  return closing
}

export function physicsStep(stones, active, sweep = 0, onClack) {
  for (const rock of stones) {
    if (rock.out) continue
    slideWithCurl(rock, STEP, rock === active ? sweep : 0)
    if (isOutOfPlay(rock)) {
      rock.out = true
      rock.vx = rock.vy = 0
    }
  }
  for (let i = 0; i < stones.length; ++i) {
    if (stones[i].out) continue
    for (let j = i + 1; j < stones.length; ++j) {
      if (stones[j].out) continue
      const intensity = resolveCollision(stones[i], stones[j])
      if (intensity > 6) onClack?.(intensity)
    }
  }
  return stones.some(rock => !rock.out && speed(rock) > 0)
}
