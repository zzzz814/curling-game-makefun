import { INK, RED, GOLD, MINT, label, line, path, disc, box, gradient, teamColor, sparkle } from './canvas-art.js'
import { ENDS, ROCKS, stonesLeft, provisionalScore } from './match-rules-scoring.js'
import { stoneIcon } from './granite-stones.js'
import { weightCall, DRAW_POWER } from './stone-physics.js'
import { auroraWordmark } from './aurora-mark.js'
import { CHALLENGE_SHOTS, MEDALS } from './challenge-shots.js'

const PALE = '#b0cfea'
const caps = {weight:800,spacing:1.7}
const italic = {italic:true,weight:900}
const left = {align:'left'}
export const gradeColors = {Gold:GOLD,Silver:'#c9e4ff',Bronze:'#f4a56a',Miss:'#ffa6ae'}

export function panel(c,x,y,w,h,accent='#35587c') {
  c.save()
  c.shadowBlur = 12
  c.shadowColor = '#010817aa'
  c.shadowOffsetY = 4
  box(c,x,y,w,h,16,gradient(c,x,y,x+w*.23,y+h,'#122d50','#081a35','#08142b'),accent,1.5)
  c.restore()
  line(c,[x+18,y+1,x+w-18,y+1],'#b5f3ff26',1.4)
}

export function hammerIcon(c, x, y, color, size=1) {
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  c.rotate(.69)
  box(c,-3,-9,6,24,1.5,color)
  box(c,-12,-14,24,10,2,color)
  line(c,[-7,-13,-7,-5],INK,2)
  c.restore()
}

export function medalIcon(c,x,y,grade,size=1) {
  const ink = gradeColors[grade]
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  for (const sign of [-1,1]) {
    path(c,[0,4,10*sign,3,15*sign,20,8*sign,17,4*sign,23],ink,INK,1.2)
  }
  disc(c,0,0,15,gradient(c,0,-15,0,15,'#ffffff',ink,ink),'#06132c',1.5)
  disc(c,0,0,11,null,'#08193166',1.5)
  sparkle(c,0,0,9,INK)
  c.restore()
}

function challengeHud(c,frame,reducedMotion) {
  const {challenge,challengeIndex,progress,phase} = frame
  const choosing = phase === 'challenges'
  const total = CHALLENGE_SHOTS.length
  auroraWordmark(c,22,60,.95)
  panel(c,365,15,550,91,'#63dbc9')
  const heading = choosing ? 'CHALLENGE SHOTS' : (challengeIndex+1)+' / '+total+'    '+challenge.name.toUpperCase()
  label(c,heading,640,45,28,MINT,italic)
  label(c,choosing ? 'One red stone per challenge' : challenge.brief,640,80,17,'white',{width:512,weight:600})

  panel(c,20,594,334,107)
  panel(c,926,594,334,107)
  if (choosing) {
    const best = Object.values(progress.best)
    const won = best.filter(grade => MEDALS.includes(grade)).length
    label(c,'MEDALS   '+won+' / '+total,187,620,16,PALE,caps)
    MEDALS.forEach((grade,i)=>{
      medalIcon(c,68+97*i,662,grade)
      label(c,best.filter(g => g===grade).length,102+97*i,664,23,gradeColors[grade])
    })
    panel(c,370,594,540,107,'#407897')
    label(c,challenge.name.toUpperCase(),640,630,26,MINT,italic)
    label(c,'↑ ↓  Choose     •     Enter  Play     •     Esc  Back',640,672,16,PALE)
  } else {
    const best = progress.best[challenge.id]
    line(c,[221,610,221,685],'#315274',1.5)
    label(c,'PERSONAL BEST',120,621,14,PALE,caps)
    label(c,'TRIES',288,621,14,PALE,caps)
    const medal = MEDALS.includes(best)
    if (medal) medalIcon(c,68,660,best)
    label(c,best ?? '–',medal?138:120,663,25,gradeColors[best] ?? PALE,italic)
    label(c,progress.attempts[challenge.id] ?? 0,288,663,27,'white')
    liveThrowStatus(c,frame,reducedMotion)
  }
  MEDALS.forEach((grade,i)=>{
    const y = 619+29*i
    label(c,grade,947,y,16,gradeColors[grade],{...italic,...left})
    label(c,challenge.rules[i],1021,y,16,'white',{...left,width:218,weight:600})
  })
}

function paintScoreHeader(c,m,betweenEnds) {
  auroraWordmark(c,22,60,.95)
  c.save()
  c.shadowBlur = 15
  c.shadowColor = '#01081b99'
  c.shadowOffsetY = 6
  c.lineJoin = 'round'
  path(c,[365,15,915,15,915,88,897,106,383,106,365,88],
    gradient(c,0,15,0,106,'#173653','#091a35','#071328'),'#6397b9',2)
  c.restore()
  line(c,[380,16,900,16],'#b1f7ffb0',2)
  line(c,[480,30,480,91],'#386186',1.4)
  line(c,[788,30,788,91],'#386186',1.4)
  label(c,'END',424,39,16,PALE,caps)
  label(c,m.end,411,73,42,'white',italic)
  label(c,'/ '+ENDS,444,77,22,PALE,italic)
  label(c,'SCORE',634,37,14,PALE,caps)
  label(c,'–',634,70,31,'#82a2c5')
  for (const [team,dir] of [['red',-1],['yellow',1]]) {
    const color = teamColor(team)
    const x = 634+dir*57
    line(c,[x+dir*7,105,x+dir*78,105],color,4)
    stoneIcon(c,team,634+dir*110,63,51)
    label(c,m.scores[team],x,68,55,color,{weight:900})
  }
  const hammer = betweenEnds ? m.summary.next : m.hammer
  const color = teamColor(hammer)
  if (betweenEnds) label(c,'NEXT HAMMER',849,39,14,PALE,{spacing:.6,width:108})
  else label(c,'HAMMER',849,39,15,PALE,caps)
  hammerIcon(c,819,73,color,.92)
  label(c,hammer === 'red' ? 'YOU' : 'SKIP',863,73,25,color,italic)
}

function pauseAndSound(c,ui,frame,muted) {
  const action = frame.phase==='title'?'help':frame.phase==='help'?'back':
    frame.phase==='challenges'?'menu':frame.phase==='challengeResult'?'challengeList':'pause'
  for (const [x,id] of [[1147,'mute'],[1206,action]]) {
    if (id==='pause' && frame.match.summary) continue
    const y = 32, hot = ui.hover === id
    box(c,x,y,47,47,13,hot?'#1e4b6d':'#071936e8',hot?MINT:'#7eabc9',1.5)
    if (id === 'mute') {
      path(c,[x+10,51,x+15,51,x+22,45,x+22,66,x+15,60,x+10,60],'white')
      if (muted) {
        line(c,[x+27,51,x+36,60],RED,2.6)
        line(c,[x+36,51,x+27,60],RED,2.6)
      } else {
        for (const r of [7,12]) {
          c.beginPath()
          c.arc(x+22,55.5,r,-.77,.77)
          c.strokeStyle = 'white'
          c.lineWidth = 2.5
          c.stroke()
        }
      }
    } else if (id!=='pause') label(c,id==='help'?'?':'×',x+23,55,27)
    else if (frame.paused) path(c,[x+17,44,x+34,55.5,x+17,67],'white')
    else for (const offset of [16,26]) box(c,x+offset,45,6,21,1.5,'white')
    ui.buttons.push({id,x,y,w:47,h:47})
  }
}

function perEndScoreboard(c,m) {
  panel(c,20,594,334,107)
  const columns = [143,188,233,278,326]
  box(c,columns[m.end-1]-19,603,38,89,8,'#53eddd19','#64e9e77a')
  line(c,[303,606,303,691],'#40658a',1)
  label(c,'TEAM',42,617,13,PALE,{...caps,...left})
  columns.forEach((x,i)=>label(c,i<4?i+1:'Σ',x,617,16,i===m.end-1?MINT:PALE))
  for (const [team,y,name] of [['red',647,'YOU'],['yellow',677,'SKIP']]) {
    const color = teamColor(team)
    disc(c,48,y,7,color)
    label(c,name,64,y,19,color,{...left,...italic})
    columns.forEach((x,i)=>{
      const score = i === 4 ? m.scores[team] : m.history[i]?.[team]
      label(c,score ?? '–',x,y,20,i===4?color:score===undefined?'#567495':'white')
    })
  }
}

function remainingRocks(c,m) {
  panel(c,926,594,334,107)
  label(c,'STONES LEFT',1093,617,14,PALE,caps)
  for (const [team,y,name] of [['red',647,'YOU'],['yellow',679,'SKIP']]) {
    const remaining = stonesLeft(m,team)
    label(c,name,945,y,17,teamColor(team),{...left,...italic})
    for (let i=0;i<ROCKS;i++) stoneIcon(c,team,1014+35*i,y,29,i>=remaining)
    label(c,remaining,1229,y,21,teamColor(team))
  }
}

function powerMeter(c,frame) {
  const {power,curl,phase} = frame
  const charging = phase==='charge'
  label(c,charging ? 'RELEASE TO THROW' : 'YOUR THROW',394,618,19,MINT,{...left,...italic})
  label(c,charging ? weightCall(power).toUpperCase()+'   '+Math.round(power*100)+'%' : 'Aim with mouse   •   Hold to charge',
    744,618,charging ? 18:14,'white',{align:'right',weight:700})
  const x=395, y=642, w=350
  for (const [start,stop,ink,name] of [[0,.49,'#49b9ff','Guard'],[.49,.73,MINT,'Draw'],[.73,1,'#ff805c','Takeout']]) {
    const x0=x+w*start
    box(c,x0,y,w*(stop-start)-3,16,4,ink+'54')
    if (power>start) box(c,x0,y,Math.max(0,w*(Math.min(stop,power)-start)-3),16,4,ink)
    label(c,name,x+w*(start+stop)/2,678,15,ink,{weight:700})
  }
  line(c,[x+w*DRAW_POWER,642,x+w*DRAW_POWER,658],INK,2)
  const mark = x+w*power
  box(c,mark-2.5,y-5,5,25,2,'white','#061734',1)
  path(c,[mark-6,y-10,mark+6,y-10,mark,y-3],'white')
  line(c,[762,607,762,689],'#315274',1.4)
  label(c,'CURL',833,618,14,PALE,caps)
  label(c,curl>0?'IN  +'+Math.round(curl*10):curl<0?'OUT  '+Math.round(curl*10):'STRAIGHT',833,647,21,MINT,italic)
  for (const x of [790,876]) {
    box(c,x-12,666,24,21,5,'#143251','#577b9e')
    label(c,x<800?'A':'D',x,676,14)
  }
  line(c,[810,677,856,677],'#7098b2',3)
  disc(c,833+curl*23,677,4.5,MINT)
}

function crossedBrushes(c,x,y) {
  c.save()
  c.translate(x,y)
  disc(c,0,0,34,'#0a3348','#3f938f',1.5)
  for (const dir of [-1,1]) {
    c.save()
    c.rotate(.63*dir)
    box(c,-2,-25,4,44,1,'white',INK,1)
    box(c,-10,10,20,10,2,MINT,INK,1.5)
    for (let i=-6;i<=6;i+=4) line(c,[i,16,i,20],INK,1.5)
    c.restore()
  }
  c.restore()
}

function shotResultToast(c,frame,reducedMotion) {
  const {match:m,notice,time,settledAt} = frame
  const color = teamColor(m.team)
  c.save()
  const rise = reducedMotion ? 1 : Math.min(1,(time-settledAt)/.13)
  c.translate(0,7*(1-rise)**2)
  c.globalAlpha = .6+.4*rise
  stoneIcon(c,m.team,419,647,48)
  line(c,[461,618,461,677],color,3)
  label(c,notice,484,632,28,'white',{...left,...italic,width:406})
  if (frame.challenge) {
    label(c,'LAST SHOT    •    RED    /    '+frame.lastShot.call.toUpperCase(),485,671,15,color,{...left,...caps})
  } else {
    label(c,m.team==='red'?'YOU':'SKIP',485,671,16,color,{...left,...caps})
    label(c,provisionalScore(m.stones),556,671,17,PALE,left)
  }
  c.restore()
}

function lastShotLine(c,last) {
  label(c,'LAST SHOT',395,591,13,PALE,{...left,...caps})
  const team = last.team==='red' ? 'Red' : 'Yellow'
  label(c,team+'  /  '+last.call,500,591,15,teamColor(last.team),left)
  label(c,last.result,887,591,15,'white',{align:'right',width:231})
  line(c,[394,604,886,604],'#315274',1.3)
}

function liveThrowStatus(c,frame,reducedMotion) {
  const recap = frame.lastShot && !frame.challenge && frame.phase!=='settle'
  if (recap) {
    panel(c,370,578,540,132,'#407897')
    lastShotLine(c,frame.lastShot)
    c.save()
    c.translate(0,9)
  } else panel(c,370,594,540,107,'#407897')
  if (frame.phase==='settle' || frame.phase==='challengeResult') shotResultToast(c,frame,reducedMotion)
  else throwControls(c,frame)
  if (recap) c.restore()
}

function throwControls(c,frame) {
  const { phase,match:m,sweep,active } = frame
  if (phase==='aim' || phase==='charge') return powerMeter(c,frame)
  const player = m.team === 'red'
  if (phase==='slide' && active && !active.out && !active.hit) {
    crossedBrushes(c,424,648)
    const msg = player ? (sweep>.97?'MAX SWEEP':sweep>.15?'SWEEP!':'SWEEP') : 'SKIP THROW'
    label(c,msg,477,631,player?35:26,player?MINT:GOLD,{...italic,...left})
    label(c,player?'Brush the path or hold Space':'Yellow is delivering',478,672,15,'#d8ecff',{...left,weight:600})
    label(c,'SWEEP',727,626,14,PALE,{...caps,...left})
    label(c,Math.round(sweep*100)+'%',886,626,20,MINT,{align:'right'})
    for (let i=0;i<12;i++) {
      const x=723+i*13.7
      path(c,[x,670,x+5,646,x+15,646,x+10,670], i<Math.round(sweep*12)?MINT:'#244463')
    }
  } else {
    const summary = m.summary
    const winner = summary?.team === 'red' ? 'YOU SCORE' : 'SKIP SCORES'
    const msg = summary ? (summary.points ? winner+'  +'+summary.points:'BLANK END') :
      phase==='think' ? 'SKIP IS LINING UP A '+frame.plan.kind.toUpperCase() :
      'STONES IN PLAY'
    const team = summary?.team ?? m.team
    label(c,msg,640,633,25,summary||phase==='think'?teamColor(team):MINT,italic)
    label(c,summary ? 'End '+m.end+' complete' : phase==='think' ? 'Yellow to throw' :
      'Waiting for the stones to settle',640,671,17,PALE)
  }
}

export function paintMatchHud(c,frame,ui,muted,reducedMotion=false) {
  // The title card already carries the wordmark. Its exhibition sheet has no live score.
  if (frame.phase==='title' || frame.phase==='help') {
    if (frame.phase==='help') auroraWordmark(c,22,60,.95)
    pauseAndSound(c,ui,frame,muted)
    return
  }
  if (frame.challenge) {
    challengeHud(c,frame,reducedMotion)
    pauseAndSound(c,ui,frame,muted)
    return
  }
  paintScoreHeader(c,frame.match,frame.phase==='summary')
  pauseAndSound(c,ui,frame,muted)
  perEndScoreboard(c,frame.match)
  remainingRocks(c,frame.match)
  liveThrowStatus(c,frame,reducedMotion)
}
