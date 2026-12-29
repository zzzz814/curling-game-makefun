import { SHEET, RADIUS, createStone } from './stone-physics.js'
import { buttonDistance, inHouse, scoreEnd } from './match-rules-scoring.js'

export const MEDALS = ['Gold','Silver','Bronze']
const miss = detail => ({grade:'Miss', detail})
const distanceText = distance => (Math.ceil(distance*10)/10)+' px'

// Grade the final, legal stones after the entire collision chain has stopped.
// The delivered stone is passed separately even when it has left play.
function gradeDistance(distance, limits, suffix) {
  const tier = limits.findIndex(limit => distance <= limit)
  return {grade:MEDALS[tier] ?? 'Miss', detail:distanceText(distance)+' '+suffix}
}

const drawLimits = [RADIUS, 59, SHEET.house+RADIUS]
const drawRules = [...drawLimits.slice(0,2).map(d => 'Within '+d+' px of center'),'In the house']
const freezeLimits = [2,15,2*RADIUS]

export function gradeButtonDraw(stones, delivered) {
  if (!stones.includes(delivered)) return miss('Red left play')
  return gradeDistance(buttonDistance(delivered),drawLimits,'from the button')
}

export function gradeDoubleTakeout(stones) {
  const yellows = stones.filter(s => s.team === 'yellow')
  if (!yellows.length) return {grade:'Gold',detail:'Both yellows removed'}
  if (yellows.length === 1) return {grade:'Silver',detail:'One yellow removed'}
  if (yellows.some(s => s.hit)) return {grade:'Bronze',detail:'Contact, but both stayed in play'}
  return miss('Neither yellow hit')
}

export const guardLimits = [14,28,2*RADIUS]
export const guardLineY = (target,x) => SHEET.mid+(target.y-SHEET.mid)*(x-SHEET.hack)/(target.x-SHEET.hack)

export function gradeGuardTheHouse(stones, delivered) {
  const target = stones.find(s => s.team === 'red' && s !== delivered)
  if (!target || !scoreEnd(stones).counting.includes(target)) return miss('The original red is no longer counting')
  if (!stones.includes(delivered) || delivered.x-RADIUS <= SHEET.farHog ||
      delivered.x+RADIUS >= SHEET.tee-SHEET.house) return miss('Outside the guard zone')
  const offset = Math.abs(delivered.y-guardLineY(target,delivered.x))
  return gradeDistance(offset,guardLimits,'off the guard line')
}

export function gradeFreeze(stones, delivered) {
  const yellow = stones.find(s => s.team === 'yellow')
  if (!yellow || !stones.includes(delivered) || !inHouse(yellow) || !inHouse(delivered)) {
    return miss('Both stones must stay in the house')
  }
  const gap = Math.max(0,Math.hypot(delivered.x-yellow.x,delivered.y-yellow.y)-2*RADIUS)
  return gradeDistance(gap,freezeLimits,'between the stones')
}

export function gradeRaise(stones, delivered) {
  const guard = stones.find(s => s.team === 'red' && s !== delivered)
  if (!guard) return miss('The guard left play')
  if (!guard.hit) return miss('The guard was untouched')
  const result = gradeDistance(buttonDistance(guard),drawLimits,'from the button')
  return {grade:result.grade, detail:'Guard stopped '+result.detail}
}

export function gradeHammerDraw(stones, delivered) {
  if (delivered.hit) return miss('Contact with yellow')
  if (!stones.includes(delivered) || !inHouse(delivered)) return miss('Red missed the house')
  const distance = buttonDistance(delivered)
  const rival = Math.min(...stones.filter(s => s.team === 'yellow').map(buttonDistance))
  const grade = distance >= rival ? 'Bronze' : distance <= RADIUS ? 'Gold' : 'Silver'
  return {grade,detail:'Red '+distanceText(distance)+'   •   Yellow '+distanceText(rival)}
}

export const CHALLENGE_SHOTS = [
  {
    id:'button', name:'Button Draw', brief:'Stop as close to the center of the button as you can.',
    layout:[], rules:drawRules, grade:gradeButtonDraw
  },
  {
    id:'double', name:'Double Takeout', brief:'Split the yellows with a heavy shot to remove both.',
    layout:[['yellow',1170,321],['yellow',1170,389]],
    rules:['Remove both yellows','Remove one yellow','Hit either yellow'], grade:gradeDoubleTakeout
  },
  {
    id:'guard', name:'Guard the House', brief:'Stop in the shaded lane to protect your counting red.',
    layout:[['red',1008,300],['yellow',1070,460]],
    rules:guardLimits.map(d => 'Within '+d+' px of the line'), grade:gradeGuardTheHouse
  },
  {
    id:'freeze', name:'Freeze', brief:'Nestle against yellow. Keep both stones in the house.',
    layout:[['yellow',1036,400]],
    rules:freezeLimits.map(d => 'Gap of '+d+' px or less'), grade:gradeFreeze
  },
  {
    id:'raise', name:'Raise', brief:'Bump your red guard as close to the button as possible.',
    layout:[['red',801,394]], rules:drawRules, grade:gradeRaise
  },
  {
    id:'hammer', name:'Hammer Draw', brief:'Curl past the guard and beat yellow without contact.',
    layout:[['yellow',794,365],['yellow',1022,412]],
    rules:['Win within '+RADIUS+' px of center','Closer than yellow','In the house'], grade:gradeHammerDraw
  }
]

export function createChallengeStones(challenge) {
  return challenge.layout.map(([team,x,y]) => createStone(team,x,y))
}

const progressKey = 'aurora-curling.challenge-shots.v1'

export function loadChallengeProgress() {
  const progress = {current:0,best:{},attempts:{}}
  try {
    const saved = JSON.parse(globalThis.window?.localStorage.getItem(progressKey) ?? 'null')
    if (Number.isInteger(saved?.current) && CHALLENGE_SHOTS[saved.current]) progress.current = saved.current
    for (const {id} of CHALLENGE_SHOTS) {
      const grade = saved?.best?.[id], count = saved?.attempts?.[id]
      if (MEDALS.includes(grade) || grade === 'Miss') progress.best[id] = grade
      if (Number.isSafeInteger(count) && count > 0) progress.attempts[id] = count
    }
  } catch { /* Storage may be blocked or contain an incomplete save. */ }
  return progress
}

export function saveChallengeProgress(progress) {
  try {
    globalThis.window?.localStorage.setItem(progressKey,JSON.stringify(progress))
  } catch { /* Keep playing with the in-memory record. */ }
}

export function recordChallengeGrade(progress, id, grade) {
  progress.attempts[id] = (progress.attempts[id] ?? 0)+1
  const ranks = [...MEDALS,'Miss']
  const previous = progress.best[id]
  if (!previous || ranks.indexOf(grade) < ranks.indexOf(previous)) progress.best[id] = grade
}
