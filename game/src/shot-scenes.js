import { startMatch, recordEnd } from './match-rules-scoring.js'
import { createStone } from './stone-physics.js'
import { seededRandom } from './canvas-art.js'

const setups = {
  cover: [[974,314],[1081,438],[884,420],[1127,286], [1047,377],[952,469],[1012,233],[825,318]],
  sweep: [[934,402],[1038,293],[1130,416], [1048,384],[947,255],[869,323]],
  play: [[1083,412],[888,427],[975,236], [975,434],[1103,286],[819,391]],
  score: [[1044,340],[965,386],[886,355],[1095,463], [1011,254],[1130,381],[898,451],[834,290]]
}

export function frozenShot(name, seed) {
  const match = startMatch('Championship')
  const random = seededRandom(seed+17)
  const coords = setups[name]
  const stones = coords.map(([x,y],i) => createStone(i < coords.length/2 ? 'red':'yellow',x,y,random()*5-2.5))
  const scoring = name === 'score', aiming = name === 'play'
  const sweeping = name === 'sweep'
  const now = 2.46
  const end = sweeping ? 4 : 3
  const history = [{red:0,yellow:2}, {red:3,yellow:0}]
  if (scoring) history.reverse()
  if (sweeping) history.push({red:0,yellow:2})
  Object.assign(match,{end, history, scores:{red:3,yellow:sweeping ? 4:2}, stones, hammer:sweeping||scoring?'red':'yellow',
    thrown:scoring ? 12 : aiming ? 6 : sweeping ? 8 : 9})
  if (scoring) recordEnd(match)
  const active = aiming || scoring ? null : createStone('red',sweeping?627:598,sweeping?340:362,-.38)
  if (active) {
    active.vx = 260
    active.vy = -22
    match.stones.push(active)
  }
  const trail = []
  const x1 = active?.x ?? (scoring ? 965 : 975)
  const y1 = active?.y ?? (scoring ? 386 : 434)
  for (let i=0; i<=120; i++) {
    const p = i/120
    const bump = sweeping ? -63 : aiming ? 28 : scoring ? 65 : 42
    trail.push({x:112+(x1-112)*p, y:355+(y1-355)*p + Math.sin(p*Math.PI)*bump,
      pressure:(aiming ? .77 : .98)*Math.min(1,p*3), time:now-2*(1-p)})
  }
  return {match, name, time:now, phase:scoring?'summary':aiming?'charge':'slide', active, trail,
    angle:-.11, curl:1, power:aiming ? .607 : .63, sweep:sweeping?1:.88, paused:false}
}
