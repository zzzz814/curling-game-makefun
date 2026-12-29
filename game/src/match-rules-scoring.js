import { SHEET, RADIUS } from './stone-physics.js'

export const ENDS = 4
export const ROCKS = 6
export const opponent = team => team === 'red' ? 'yellow' : 'red'
export const buttonDistance = s => Math.hypot(s.x - SHEET.tee, s.y - SHEET.mid)
export const inHouse = s => !s.out && buttonDistance(s) <= SHEET.house + RADIUS

export function scoreEnd(stones) {
  const house = stones.filter(inHouse)
    .sort((a, b) => buttonDistance(a) - buttonDistance(b))
  const closest = house[0]?.team
  const rival = house.find(s => s.team !== closest)
  const cutoff = rival ? buttonDistance(rival) : Infinity
  const counting = house.filter(s => buttonDistance(s) < cutoff - 1e-7)
  return { team: counting.length ? closest : null, points: counting.length, counting }
}

export function provisionalScore(stones) {
  const result = scoreEnd(stones)
  if (!result.points) return 'No team counting'
  const side = result.team === 'red' ? 'Red' : 'Yellow'
  return side + ' lies ' + result.points + (result.points === 1 ? ' point' : ' points')
}

export function nextHammer(hammer, scoringTeam) {
  return scoringTeam ? opponent(scoringTeam) : hammer
}

export function emptyTeamStats() {
  return { takeouts:0, houseFinishes:0, closest:null, endsWon:0 }
}

// Count opponents removed by the entire collision chain, including doubles.
export function countTakeouts(stones, delivered, remaining) {
  if (!delivered.hit) return 0
  return stones.filter(s => s.team !== delivered.team && !remaining.includes(s)).length
}

// Only the shooter's resting position counts, even if it gets moved later.
export function teamStatsAfterShot(previous, delivered, remaining, takeouts) {
  const stayed = remaining.includes(delivered)
  return {
    ...previous,
    takeouts:previous.takeouts + takeouts,
    houseFinishes:previous.houseFinishes + Number(stayed && inHouse(delivered)),
    closest:stayed ? Math.min(previous.closest ?? Infinity,buttonDistance(delivered)) : previous.closest
  }
}

export function startMatch(difficulty) {
  return { difficulty, hammer: 'yellow', end: 1, scores: {red:0, yellow:0}, history: [],
    stats: {red:emptyTeamStats(), yellow:emptyTeamStats()},
    thrown: 0, team: 'red', stones: [], summary: null }
}

export function stonesLeft(match, team) {
  return ROCKS - (team === match.hammer ? Math.floor(match.thrown / 2) : Math.ceil(match.thrown / 2))
}

export function recordEnd(match) {
  const result = scoreEnd(match.stones)
  const row = { red: 0, yellow: 0 }
  if (result.team) {
    row[result.team] = result.points
    match.scores[result.team] += result.points
    match.stats[result.team].endsWon++
  }
  match.history.push(row)
  match.summary = { ...result, next: nextHammer(match.hammer, result.team) }
  return match.summary
}

export function advanceEnd(match) {
  if (match.end >= ENDS) return false
  match.end++
  match.hammer = match.summary.next
  match.team = opponent(match.hammer)
  match.stones = []
  match.thrown = 0
  match.summary = null
  return true
}

export function removeShortAndOut(stones, delivered) {
  return stones.filter(s => !s.out && (s.x - RADIUS > SHEET.farHog ||
    (s === delivered && s.hit)))
}
