import assert from 'node:assert/strict'
import { SHEET, deliverStone, createStone, physicsStep, speed } from '../game/src/stone-physics.js'
import { scoreEnd, nextHammer, removeShortAndOut } from '../game/src/match-rules-scoring.js'
import { startMatch, recordEnd, advanceEnd, stonesLeft } from '../game/src/match-rules-scoring.js'
import { emptyTeamStats, countTakeouts, teamStatsAfterShot } from '../game/src/match-rules-scoring.js'
import { traceDelivery, throwDistance, weightCall } from '../game/src/stone-physics.js'
import { chooseSkipShot } from '../game/src/ai-skip.js'
import { MatchController } from '../game/src/match-controller.js'
import { seededRandom } from '../game/src/canvas-art.js'
import { ArenaSound } from '../game/src/audio-synth.js'
import { CHALLENGE_SHOTS, createChallengeStones, gradeButtonDraw, gradeDoubleTakeout,
  gradeGuardTheHouse, gradeFreeze, gradeRaise, gradeHammerDraw } from '../game/src/challenge-shots.js'

function settle(rock) {
  for (let i = 0; i < 1200 && physicsStep([rock], rock); ++i) {}
  return rock
}

const straight = settle(deliverStone('red', 0, 906, 0))
assert.equal(speed(straight), 0)
assert.ok(Math.abs(straight.x - SHEET.tee) < 0.01)
const curling = settle(deliverStone('red', 0, 906, 0.75))
assert.ok(curling.y > straight.y + 30 && !curling.out)
const target = createStone('yellow', 894)
const moving = deliverStone('red', 0, 1160, 0)
moving.x = 847
physicsStep([moving, target], moving)
assert.ok(target.vx > 450 && moving.vx < 20 && moving.hit)
const short = settle(deliverStone('red', 0, 420, 0))
assert.deepEqual(removeShortAndOut([short], short), [])
const end = scoreEnd([straight, createStone('red', 958), createStone('yellow', 1120),
  createStone('red', 873), createStone('red', 809)])
assert.equal(end.team, 'red')
assert.equal(end.points, 2)
assert.equal(scoreEnd([createStone('yellow', 800)]).points, 0)
assert.equal(scoreEnd([createStone('yellow', 1078), createStone('red', 958)]).points, 0)
assert.equal(nextHammer('red', end.team), 'yellow')
assert.equal(nextHammer('yellow', 'red'), 'yellow')
assert.equal(nextHammer('yellow', 'yellow'), 'red')
assert.equal(nextHammer('red', null), 'red')
console.log('Passed friction, curl, momentum, hog line, house scoring, ties and hammer')

const swept = traceDelivery(0, throwDistance(.58), 0.7, [], 1).stone
const dry = traceDelivery(0, throwDistance(.58), 0.7).stone
assert.ok(swept.x > dry.x + 90 && swept.y < dry.y)
const game = startMatch('Championship')
game.stones = [createStone('red', 985),createStone('yellow',1103)]
game.thrown = 11
assert.equal(stonesLeft(game,'yellow'),1)
assert.equal(stonesLeft(game,'red'),0)
const move = chooseSkipShot(game, () => .5)
assert.ok(Number.isFinite(move.angle) && move.distance > 600)
recordEnd(game)
assert.equal(game.scores.red, 1)
assert.ok(advanceEnd(game))
assert.equal(game.team, 'red')
game.stones = [createStone('yellow',1025)]
recordEnd(game)
advanceEnd(game)
assert.equal(game.hammer,'red')
assert.equal(game.team,'yellow')
recordEnd(game)
advanceEnd(game)
assert.equal(game.hammer,'red')
assert.equal(advanceEnd(game),false)
console.log('Passed sweep advantage, AI planning, inventory and four-end progression')

const statsGame = startMatch('Club')
const stats = statsGame.stats
function recordDelivery(rock, removed=[]) {
  const stones = [...statsGame.stones,rock]
  rock.hit = removed.length > 0
  for (const stone of removed) stone.out = true
  const remaining = removeShortAndOut(stones,rock)
  const takeouts = countTakeouts(stones,rock,remaining)
  stats[rock.team] = teamStatsAfterShot(stats[rock.team],rock,remaining,takeouts)
  statsGame.stones = remaining
}
const initialRed = createStone('red',SHEET.tee+20)
recordDelivery(initialRed)
recordDelivery(createStone('yellow',SHEET.tee+90))
recordEnd(statsGame)
assert.deepEqual(stats.red,{takeouts:0,houseFinishes:1,closest:20,endsWon:1})
assert.deepEqual(stats.yellow,{takeouts:0,houseFinishes:1,closest:90,endsWon:0})
advanceEnd(statsGame)
const redGuard = createStone('red',800)
const redDraw = createStone('red',SHEET.tee-10)
const yellowGuard = createStone('yellow',810,420)
recordDelivery(redGuard)
recordDelivery(yellowGuard)
recordDelivery(redDraw)
recordDelivery(createStone('yellow',SHEET.tee),[redGuard,redDraw,yellowGuard])
recordEnd(statsGame)
assert.deepEqual(stats.red,{takeouts:0,houseFinishes:2,closest:10,endsWon:1})
assert.deepEqual(stats.yellow,{takeouts:2,houseFinishes:2,closest:0,endsWon:1})
advanceEnd(statsGame)
recordDelivery(createStone('yellow',810))
recordDelivery({...createStone('red',SHEET.tee),out:true})
recordEnd(statsGame)
assert.deepEqual(stats.red,{takeouts:0,houseFinishes:2,closest:10,endsWon:1})
assert.deepEqual(stats.yellow,{takeouts:2,houseFinishes:2,closest:0,endsWon:1})
console.log('Passed match stats across ends, double takeout, own removals, guards, out and blank end')

const wide = settle(deliverStone('red', .3, 915, 0))
const heavy = settle(deliverStone('red', 0, 1250, 0))
assert.ok(wide.out && heavy.out)
short.hit = true
assert.deepEqual(removeShortAndOut([short,wide,heavy],short), [short])
const biter = createStone('yellow', SHEET.tee - SHEET.house - 23)
assert.equal(scoreEnd([biter]).points, 1)
const targetPreview = traceDelivery(-.11,throwDistance(.607),1).stone
const actual = settle(deliverStone('red',-.11,throwDistance(.607),1))
assert.equal(targetPreview.x,actual.x)
assert.equal(targetPreview.y,actual.y)

const controller = new MatchController(new ArenaSound(),1,seededRandom(515))
controller.start()
const f = controller.frame
const match = f.match
const deliveries = new Set()
let summaries = 0
let expectedHammer = 'yellow'
for (let i=0; i<50000 && f.phase !== 'result'; i++) {
  if (f.phase === 'aim') {
    assert.equal(match.team, 'red')
    controller.charge('key')
    for (let j=0;j<106;j++) controller.tick()
    controller.release('key')
    assert.equal(f.phase,'slide')
  }
  if (f.phase === 'slide' && !deliveries.has(f.active)) {
    assert.equal(f.active.team,match.team)
    assert.equal(match.team===match.hammer,match.thrown%2===0)
    deliveries.add(f.active)
  }
  if (f.phase === 'settle') {
    assert.equal(f.lastShot.team,match.team)
    assert.equal(f.lastShot.call,match.team==='red' ? weightCall(f.power) : f.plan.kind)
    assert.equal(f.lastShot.result,f.notice)
  }
  if (f.phase === 'summary') {
    summaries++
    assert.equal(match.thrown,12)
    assert.equal(match.team,expectedHammer)
    expectedHammer = nextHammer(expectedHammer,match.summary.team)
    controller.advance()
    assert.equal(match.hammer,expectedHammer)
    assert.equal(match.thrown,0)
  }
  controller.tick()
}
assert.equal(f.phase,'result')
assert.equal(match.history.length,4)
assert.equal(summaries,3)
for (const team of ['red','yellow']) {
  assert.equal([...deliveries].filter(s=>s.team===team).length,24)
  assert.equal(match.scores[team],match.history.reduce((sum,row)=>sum+row[team],0))
  assert.equal(match.stats[team].endsWon,match.history.filter(row=>row[team]>0).length)
  assert.ok(match.stats[team].houseFinishes>0 && match.stats[team].houseFinishes<=24)
  assert.ok(Number.isFinite(match.stats[team].closest))
}
assert.ok(match.stats.red.takeouts+match.stats.yellow.takeouts>0)
controller.advance()
assert.equal(f.phase,'aim')
assert.equal(f.match.end,1)
assert.equal(f.match.history.length,0)
assert.deepEqual(f.match.stats,{red:emptyTeamStats(),yellow:emptyTeamStats()})
console.log('Passed bounds, hog contact, biter, preview agreement, 48 throws, result and restart')

function settledNotice(team, distance, targetTeam) {
  const shot = new MatchController(new ArenaSound(), 1)
  shot.start()
  const { frame } = shot
  frame.match.team = team
  frame.plan = { sweep: 0 }
  if (targetTeam) frame.match.stones.push(createStone(targetTeam, SHEET.tee))
  shot.throwStone(0, distance, 0)
  for (let i = 0; i < 1200 && frame.phase === 'slide'; i++) shot.tick()
  assert.equal(frame.phase, 'settle')
  return frame.notice
}
assert.equal(settledNotice('red', 906), 'Drawn to the button!')
assert.equal(settledNotice('yellow', 685), 'Guard is up')
assert.equal(settledNotice('yellow', 1160, 'red'), 'Takeout!')
assert.notEqual(settledNotice('red', 906, 'yellow'), 'Takeout!')
assert.equal(settledNotice('red', 1250), 'Through the house')
console.log('Passed shot notices for both teams, including contact without a takeout')

// Each grader receives only stones still in play plus the original shooter.
const red = (x,y) => createStone('red',x,y)
const yellow = (x,y) => createStone('yellow',x,y)
function expectGrade(grade, expected, delivered, ...others) {
  const remaining = delivered.out ? others : [...others,delivered]
  const result = grade(remaining,delivered)
  assert.equal(result.grade,expected,grade.name+' / '+result.detail)
}

expectGrade(gradeButtonDraw,'Gold',red(SHEET.tee+23))
expectGrade(gradeButtonDraw,'Silver',red(SHEET.tee+24))
expectGrade(gradeButtonDraw,'Bronze',red(SHEET.tee-189))
expectGrade(gradeButtonDraw,'Miss',red(800))

expectGrade(gradeDoubleTakeout,'Gold',{...red(1209),out:true})
expectGrade(gradeDoubleTakeout,'Silver',red(1150),yellow(1170,389))
expectGrade(gradeDoubleTakeout,'Bronze',red(1140),{...yellow(1180,321),hit:true},yellow(1170,389))
expectGrade(gradeDoubleTakeout,'Miss',red(1000),yellow(1170,321),yellow(1170,389))

expectGrade(gradeGuardTheHouse,'Gold',red(800),red(1018))
expectGrade(gradeGuardTheHouse,'Silver',red(800,380),red(1018))
expectGrade(gradeGuardTheHouse,'Bronze',red(800,310),red(1018))
expectGrade(gradeGuardTheHouse,'Miss',red(829),red(1018))
expectGrade(gradeGuardTheHouse,'Miss',red(800),red(1090),yellow(1018))

expectGrade(gradeFreeze,'Gold',red(990),yellow(1036))
expectGrade(gradeFreeze,'Silver',red(975),yellow(1036))
expectGrade(gradeFreeze,'Bronze',red(950),yellow(1036))
expectGrade(gradeFreeze,'Miss',red(900),yellow(1036))
expectGrade(gradeFreeze,'Miss',red(1018))

const raised = x => ({...red(x),hit:true})
expectGrade(gradeRaise,'Gold',red(790),raised(1018))
expectGrade(gradeRaise,'Silver',red(790),raised(970))
expectGrade(gradeRaise,'Bronze',red(790),raised(900))
expectGrade(gradeRaise,'Miss',red(1018),red(801,394))
expectGrade(gradeRaise,'Miss',red(790),raised(828))

expectGrade(gradeHammerDraw,'Gold',red(1018),yellow(1022,412))
expectGrade(gradeHammerDraw,'Silver',red(976),yellow(1022,412))
expectGrade(gradeHammerDraw,'Bronze',red(950),yellow(1022,412))
expectGrade(gradeHammerDraw,'Miss',red(800),yellow(1022,412))
expectGrade(gradeHammerDraw,'Miss',{...red(1018),hit:true},yellow(1022,412))
console.log('Passed Gold, Silver, Bronze and Miss for all six Challenge Shots')

// Verify each layout admits a Gold at a real charge tick with no sweeping.
const training = new MatchController(new ArenaSound(),1)
const practice = training.frame
const deliveriesForGold = [
  [0,106,0], [0,208,0], [-.061,37,0], [.049,97,0], [.073,103,0], [-.11,109,1]
]
assert.equal(CHALLENGE_SHOTS.length,deliveriesForGold.length)
for (const [index,[angle,ticks,curl]] of deliveriesForGold.entries()) {
  training.showChallenges(index)
  training.advance()
  const challenge = CHALLENGE_SHOTS[index]
  assert.equal(practice.phase,'aim')
  training.aim(1018,SHEET.mid+906*Math.tan(angle))
  for (let i=0;i<curl*10;i++) training.setTurn(1)
  training.charge('key')
  for (let i=0;i<ticks;i++) training.tick()
  training.release('key')
  for (let i=0;i<1200;i++) training.tick()
  assert.equal(practice.phase,'challengeResult')
  assert.equal(practice.match.team,'red')
  assert.equal(practice.match.thrown,1)
  assert.deepEqual(practice.match.stats,{red:emptyTeamStats(),yellow:emptyTeamStats()})
  assert.equal(practice.outcome.grade,'Gold',challenge.name)
  assert.equal(practice.lastShot.result,practice.notice)
  training.advance()
  assert.deepEqual(practice.match.stones,createChallengeStones(challenge))
  assert.equal(practice.match.thrown,0)
  assert.equal(practice.lastShot,null)
  training.charge('key')
  training.release('key')
  for (let i=0;i<1200;i++) training.tick()
  assert.equal(practice.outcome.grade,'Miss')
  assert.equal(practice.progress.best[challenge.id],'Gold')
  assert.equal(practice.progress.attempts[challenge.id],2)
}
training.startChallenge(CHALLENGE_SHOTS.length)
assert.equal(practice.challenge,CHALLENGE_SHOTS[0])
training.showTitle()
training.advance()
assert.equal(training.frame.challenge,null)
assert.equal(training.frame.match.thrown,0)
console.log('Passed six playable Gold deliveries, one-shot results, retries, best grades and return to match')
