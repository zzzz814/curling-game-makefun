import { SHEET, STEP, RADIUS, slideWithCurl, deliverStone, physicsStep, speed, clamp, throwDistance } from './stone-physics.js'
import { scoreEnd, removeShortAndOut, buttonDistance, stonesLeft } from './match-rules-scoring.js'

const { hack, tee, mid } = SHEET

// Rotate a test flight to the target bearing at the expected point of contact.
function planDelivery(goal, curl, sweep) {
  const range = Math.hypot(goal.x-hack, goal.y-mid)
  const distance = (range + (goal.kind === 'Takeout' ? 340 : 11 * curl**2)) * (1-.16*sweep)
  const probe = deliverStone('yellow', 0, distance, curl)
  while (speed(probe) && Math.hypot(probe.x-hack, probe.y-mid) < range) {
    slideWithCurl(probe, STEP, sweep)
  }
  const angle = Math.atan2(goal.y-mid, goal.x-hack) - Math.atan2(probe.y-mid, probe.x-hack)
  return { kind: goal.kind, distance, angle, curl, sweep }
}

function evaluateBoard(match, plan, goal) {
  const active = deliverStone('yellow', plan.angle, plan.distance, plan.curl)
  const board = [...match.stones.map(s => ({...s})), active]
  while (physicsStep(board, active, active.hit ? 0 : plan.sweep)) {}
  const score = scoreEnd(removeShortAndOut(board, active))
  const proximity = active.out ? 0 : Math.max(0, 1-buttonDistance(active)/210)
  const success = !active.out && Math.hypot(active.x-goal.x,active.y-goal.y) < 36
  const holding = score.team === 'yellow'
  const guard = plan.kind === 'Guard' && success && holding && stonesLeft(match,'yellow') > 1
  return (holding ? 1 : -1) * score.points + proximity * .67 +
    (guard ? 1.3 : 0) + (success && plan.kind === 'Freeze' ? .5 : 0) + goal.bias
}

export function chooseSkipShot(match, random = Math.random) {
  const expert = match.difficulty === 'Championship'
  const {team, counting} = scoreEnd(match.stones)
  const last = stonesLeft(match, 'yellow') === 1
  const sweep = random() < .48 ? .68 : 0
  const goals = [
    {kind:'Draw', x:tee, y:mid, bias:.1},
    {kind:'Draw', x:tee-38, y:mid+(random()-.5)*135, bias:0}
  ]
  if (!last) {
    const line = team === 'yellow' ? counting[0].y : mid
    goals.push({kind:'Guard', x:804, y:line+random()*38-19, bias:team === 'yellow' ? .42 : 0})
  }
  for (const rock of match.stones) {
    if (rock.team !== 'red' || buttonDistance(rock) > SHEET.house+RADIUS) continue
    goals.push({kind:'Takeout', x:rock.x, y:rock.y, bias:team === 'red' ? .58 : 0})
    goals.push({kind:'Freeze', x:rock.x-2*RADIUS, y:rock.y, bias:.1})
  }
  let best, value = -Infinity
  for (const goal of goals) {
    for (const curl of [-.95, -.36, .12, .74, 1]) {
      const plan = planDelivery(goal, curl, sweep)
      const rating = evaluateBoard(match, plan, goal) + random() * (expert ? .17 : .85)
      if (rating > value) {
        value = rating
        best = plan
      }
    }
  }
  const error = () => random() + random() - 1
  best.angle += error() * (expert ? .032 : .088)
  best.distance += error() * (expert ? 40 : 104)
  best.distance = clamp(best.distance,throwDistance(.23),throwDistance(1))
  return best
}
