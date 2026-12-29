import { startMatch, advanceEnd, recordEnd, removeShortAndOut, opponent, ROCKS, ENDS,
  buttonDistance, inHouse, countTakeouts, teamStatsAfterShot } from './match-rules-scoring.js'
import { clamp, STEP, SHEET, RADIUS, physicsStep, deliverStone, speed, throwDistance, weightCall, DRAW_POWER } from './stone-physics.js'
import { chooseSkipShot } from './ai-skip.js'
import { brushTrailPoint } from './sweep-brush.js'
import { frozenShot } from './shot-scenes.js'
import { CHALLENGE_SHOTS, createChallengeStones, loadChallengeProgress, saveChallengeProgress,
  recordChallengeGrade } from './challenge-shots.js'

function describeShot(rock, remaining, takeouts) {
  if (takeouts >= 2) return takeouts === 2 ? 'Double takeout!' : 'Multiple takeout!'
  if (takeouts === 1) return 'Takeout!'
  if (rock.out) return rock.x-RADIUS > SHEET.back ? 'Through the house' : 'Out at the side'
  if (!remaining.includes(rock)) return 'Short of the hog line'
  if (buttonDistance(rock) <= RADIUS) return rock.hit ? 'Rolled to the button!' : 'Drawn to the button!'
  if (inHouse(rock)) {
    const frozen = remaining.some(s => s !== rock && Math.hypot(s.x-rock.x,s.y-rock.y) <= 2*RADIUS+2)
    if (frozen) return 'Frozen to the stone'
    if (rock.hit) return rock.firstContactTeam === rock.team ? 'Tap and roll' : 'Hit and roll'
    return buttonDistance(rock) > SHEET.house ? 'Biting the ring' : 'Draw into the house'
  }
  if (rock.hit) return 'Rolled outside the house'
  return rock.x < SHEET.tee ? 'Guard is up' : 'Wide of the house'
}

export class MatchController {
  constructor(audio,seed,random = Math.random) {
    this.audio = audio
    this.random = random
    this.seed = seed
    this.keys = new Set()
    this.energy = 0
    this.delay = 0
    this.clack = intensity => audio.clack(intensity)
    this.progress = loadChallengeProgress()
    this.showTitle()
  }

  showTitle() {
    const difficulty = this.frame?.match.difficulty ?? 'Club'
    this.keys.clear()
    this.frame = frozenShot('cover',this.seed)
    this.frame.name = ''
    this.frame.phase = 'title'
    this.frame.active.x += 61
    this.frame.trail.forEach((point,i,all)=>point.x += 61*i/(all.length-1))
    this.frame.match.difficulty = difficulty
    this.frame.progress = this.progress
  }

  start() {
    const f = this.frame
    f.paused = false
    f.challenge = f.challengeIndex = f.outcome = null
    f.lastShot = f.notice = null
    f.match = startMatch(f.match.difficulty)
    this.keys.clear()
    this.prepareThrow()
  }

  showChallenges(index = this.progress.current) {
    this.start()
    const f = this.frame
    const count = CHALLENGE_SHOTS.length
    f.challengeIndex = (index+count)%count
    f.challenge = CHALLENGE_SHOTS[f.challengeIndex]
    f.match.stones = createChallengeStones(f.challenge)
    f.phase = 'challenges'
  }

  startChallenge(index = this.frame.challengeIndex ?? this.progress.current) {
    this.showChallenges(index)
    this.progress.current = this.frame.challengeIndex
    saveChallengeProgress(this.progress)
    this.frame.phase = 'aim'
  }

  prepareThrow() {
    const f = this.frame
    f.active = null
    if (!f.match.thrown) f.trail = []
    f.angle = 0
    f.curl = 0
    f.power = DRAW_POWER
    this.energy = f.sweep = 0
    this.chargeInput = null
    if (f.match.team === 'red') {
      f.phase = 'aim'
    } else {
      f.phase = 'think'
      f.plan = chooseSkipShot(f.match,this.random)
      this.delay = 1.05
    }
  }

  advance() {
    const f = this.frame
    if (f.phase === 'challenges' || f.phase === 'challengeResult') this.startChallenge()
    else if (f.phase === 'summary' && advanceEnd(f.match)) this.prepareThrow()
    else if (f.phase === 'title' || f.phase === 'result') this.start()
  }

  pause() {
    const f = this.frame
    if (['title','help','summary','result','challenges','challengeResult'].includes(f.phase)) return
    f.paused = !f.paused
    if (f.phase === 'charge') this.cancelCharge()
    this.keys.clear()
    this.audio.ice(0,0)
  }

  aim(x,y) {
    const f = this.frame
    if (f.paused || f.phase !== 'aim') return
    f.angle = clamp(Math.atan2(y-SHEET.mid,Math.max(x-SHEET.hack,360)),-.31,.31)
  }

  nudgeAim(direction) {
    const f = this.frame
    if (!f.paused && ['aim','charge'].includes(f.phase)) {
      f.angle = clamp(f.angle+direction*.0016,-.31,.31)
    }
  }

  setTurn(dir) {
    const f = this.frame
    if (!f.paused && ['aim','charge'].includes(f.phase)) {
      f.curl = clamp(Math.round((f.curl+dir*.1)*10)/10,-1,1)
    }
  }

  charge(input) {
    const f = this.frame
    if (f.phase !== 'aim' || f.paused) return
    this.chargeInput = input
    f.phase = 'charge'
    f.power = .23
    this.chargeDirection = 1
    this.audio.click()
  }

  cancelCharge() {
    if (this.frame.phase !== 'charge') return
    this.chargeInput = null
    this.frame.phase = 'aim'
    this.frame.power = DRAW_POWER
  }

  release(input) {
    const f = this.frame
    if (f.phase === 'charge' && this.chargeInput === input && !f.paused) {
      this.chargeInput = null
      this.throwStone(f.angle,throwDistance(f.power),f.curl)
    }
  }

  throwStone(angle,distance,curl) {
    const f = this.frame
    f.trail = []
    f.active = deliverStone(f.match.team,angle,distance,curl)
    const power = (distance-throwDistance(0))/(throwDistance(1)-throwDistance(0))
    f.call = f.match.team === 'yellow' && f.plan?.kind ? f.plan.kind : weightCall(power)
    f.match.thrown++
    f.match.stones.push(f.active)
    f.phase = 'slide'
    this.audio.release()
  }

  brush(x,y,distance) {
    const {phase,match,active,paused} = this.frame
    if (paused || phase !== 'slide' || match.team !== 'red') return
    const near = x > active.x-105 && x < active.x+260 && Math.abs(y-active.y)<125
    if (near || this.keys.has('Space')) this.energy = Math.min(1,this.energy+distance*.011)
  }

  slide() {
    const f = this.frame
    const m = f.match
    const rock = f.active
    const player = m.team === 'red'
    const brushing = this.keys.has('Space') ? .62 : 0
    this.energy = Math.max(0,this.energy-STEP*1.9)
    f.sweep = rock.hit || rock.out ? 0 : player ? Math.min(1,this.energy+brushing) : f.plan.sweep
    if (!rock.hit && !rock.out) brushTrailPoint(f.trail,rock,f.sweep,f.time)
    if (!physicsStep(m.stones,rock,f.sweep,this.clack)) {
      const remaining = removeShortAndOut(m.stones,rock)
      const takeouts = countTakeouts(m.stones,rock,remaining)
      f.notice = describeShot(rock,remaining,takeouts)
      f.lastShot = {team:rock.team,call:f.call,result:f.notice}
      if (f.challenge) {
        f.outcome = f.challenge.grade(remaining,rock)
        recordChallengeGrade(this.progress,f.challenge.id,f.outcome.grade)
        saveChallengeProgress(this.progress)
      } else {
        m.stats[rock.team] = teamStatsAfterShot(m.stats[rock.team],rock,remaining,takeouts)
      }
      f.settledAt = f.time
      m.stones = remaining
      f.phase = 'settle'
      f.active = null
      this.delay = 1.1
    }
  }

  completeThrow() {
    const f = this.frame
    const m = f.match
    if (f.challenge) {
      f.phase = 'challengeResult'
      if (f.outcome.grade === 'Gold') this.audio.cheer(1)
      return
    }
    if (m.thrown === ROCKS*2) {
      const summary = recordEnd(m)
      f.phase = m.end === ENDS ? 'result' : 'summary'
      this.audio.cheer(summary.points)
    } else {
      m.team = opponent(m.team)
      this.prepareThrow()
    }
  }

  tick() {
    const f = this.frame
    if (f.paused) return
    if (['title','help'].includes(f.phase)) {
      f.time += STEP
      f.trail.at(-1).time = f.time
      return
    }
    f.time += STEP
    if (f.phase === 'think' || f.phase === 'settle') {
      this.delay -= STEP
      if (this.delay <= 0) {
        if (f.phase === 'think') this.throwStone(f.plan.angle,f.plan.distance,f.plan.curl)
        else this.completeThrow()
      }
    } else if (f.phase === 'slide') {
      this.slide()
    } else if (['charge','aim'].includes(f.phase)) {
      const step = Number(this.keys.has('ArrowDown'))-Number(this.keys.has('ArrowUp'))
      f.angle = clamp(f.angle+step*.095*STEP,-.31,.31)
      if (f.phase === 'charge') {
        f.power = clamp(f.power+this.chargeDirection*.42*STEP,.23,1)
        if (f.power >= 1 || f.power <= .23) this.chargeDirection *= -1
      }
    }
  }

  updateRumble() {
    const f = this.frame
    const pace = !f.paused && f.phase === 'slide' ? Math.max(0,...f.match.stones.map(speed)) : 0
    this.audio.ice(pace,pace ? f.sweep:0)
  }
}
