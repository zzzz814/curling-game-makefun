import { box, label, MINT, INK, GOLD, RED, teamColor, line, gradient } from './canvas-art.js'
import { panel, hammerIcon, medalIcon, gradeColors } from './hud-scoreboard.js'
import { auroraWordmark } from './aurora-mark.js'
import { stoneIcon } from './granite-stones.js'
import { CHALLENGE_SHOTS, MEDALS } from './challenge-shots.js'

const caps = {spacing:1.8,weight:800}
const title = {italic:true,weight:900}
const quiet = '#b7d8f1'

function button(c,ui,id,text,x,y,w,h,primary=false) {
  ui.buttons.push({id,x,y,w,h})
  const hover = ui.hover===id
  const fill = primary ? (hover ? '#b6fff2':gradient(c,x,y,x+w,y+h,'#72ffd7','#37e8ef')) :
    hover ? '#244b6c' : '#112c4e'
  box(c,x,y,w,h,10,fill,hover||primary ? MINT : '#416184',1.5)
  label(c,text,x+w/2,y+h/2,h>48 ? 23:17,primary?INK:'white',{weight:900,italic:h>48})
}

function titleScreen(c,ui,m) {
  panel(c,137,177,536,355,'#63dbc9')
  auroraWordmark(c,189,245,1.26)
  line(c,[176,300,634,300],'#335377',1.5)
  label(c,'CHOOSE YOUR OPPONENT',405,329,15,quiet,caps)
  button(c,ui,'Club','Club',178,351,219,44,m.difficulty==='Club')
  button(c,ui,'Championship','Championship',412,351,220,44,m.difficulty==='Championship')
  button(c,ui,'play','PLAY',178,416,454,54,true)
  button(c,ui,'challengeList','Challenge Shots',178,479,274,39)
  medalIcon(c,205,497,'Gold',.67)
  box(c,413,488,24,21,5,'#143251','#577b9e')
  label(c,'C',425,498,14,MINT)
  button(c,ui,'help','How to play',466,479,166,39)
}

function howToPlay(c,ui) {
  panel(c,84,167,624,376,'#63dbc9')
  label(c,'HOW TO PLAY',396,203,29,MINT,title)
  const rows = [
    ['Aim','Move the mouse. Fine-tune with ↑ and ↓.'],
    ['Curl','A / D or ← / → bend the path up or down.'],
    ['Throw','Hold click or Space. Release in the Draw zone.'],
    ['Sweep','Brush near the rock or hold Space and wiggle.'],
    ['Weight','Sweep to go farther and straighten the line.'],
    ['Scoring','Count stones in the house closer than their best.'],
    ['Hammer','Last throw. The non-scoring team gets it next.'],
    ['Challenges','C at title. Esc goes back. Enter retries. N plays next.']
  ]
  rows.forEach(([name,desc],i)=>{
    label(c,name,116,240+i*29,17,MINT,{align:'left'})
    label(c,desc,225,240+i*29,16,'white',{align:'left',weight:600,width:453})
  })
  button(c,ui,'back','Back',115,475,151,46)
  button(c,ui,'play','Play',279,475,394,46,true)
}

function challengeList(c,ui,frame) {
  panel(c,48,165,648,380,'#63dbc9')
  label(c,'CHOOSE A SHOT',74,193,22,MINT,{...title,align:'left'})
  button(c,ui,'menu','Back',568,177,108,32)
  CHALLENGE_SHOTS.forEach((challenge,i)=>{
    const y = 217+53*i
    const selected = i===frame.challengeIndex
    const grade = frame.progress.best[challenge.id]
    const id = 'shot-'+i
    ui.buttons.push({id,x:66,y,w:612,h:49})
    box(c,66,y,612,49,9,selected?'#124861':'#132e4e',selected?MINT:'#315373',1.4)
    box(c,76,y+8,33,33,7,selected?MINT:'#203e61')
    label(c,i+1,92,y+25,18,selected?INK:quiet,title)
    label(c,challenge.name,123,y+15,18,'white',{...title,align:'left'})
    label(c,challenge.brief,123,y+35,14,selected?'#c5fff6':quiet,{align:'left',weight:600,width:438})
    if (MEDALS.includes(grade)) medalIcon(c,587,y+23,grade,.78)
    label(c,grade ?? '–',633,y+25,16,gradeColors[grade] ?? '#7da2c3')
  })
}

function challengeResult(c,ui,frame) {
  const {grade,detail} = frame.outcome
  const color = gradeColors[grade]
  panel(c,103,192,548,326,color)
  label(c,frame.challenge.name.toUpperCase(),377,229,18,quiet,caps)
  const medal = MEDALS.includes(grade)
  if (medal) medalIcon(c,260,283,grade,1.86)
  label(c,grade.toUpperCase(),medal?422:377,289,52,color,title)
  label(c,detail,377,346,21,'white',{width:483})
  button(c,ui,'retry','Retry',132,385,182,54)
  button(c,ui,'nextChallenge','Next Challenge',328,385,294,54,true)
  button(c,ui,'challengeList','All challenges',132,452,238,40)
  button(c,ui,'menu','Main menu',384,452,238,40)
}

function endSummary(c,ui,m) {
  const {next,points,team} = m.summary
  panel(c,123,189,523,331,'#70dfd7')
  label(c,'END '+m.end+' COMPLETE',385,229,19,MINT,caps)
  const who = team === 'red' ? 'YOU SCORE' : 'SKIP SCORES'
  if (points) stoneIcon(c,team,207,288,73)
  label(c,points ? who+'  +'+points : 'BLANK END',points?426:385,287,45,points?teamColor(team):'white',
    {...title,width:344})
  line(c,[165,339,605,339],'#2e5473',1.6)
  hammerIcon(c,203,385,teamColor(next),1.35)
  label(c,'NEXT HAMMER',334,384,19,'white',caps)
  label(c,next==='red'?'YOU':'SKIP',527,383,30,teamColor(next),title)
  button(c,ui,'play','START END '+(m.end+1),162,434,444,55,true)
}

function matchStatsTable(c,stats) {
  const teams = [['red',443,'YOU'],['yellow',563,'SKIP']]
  line(c,[143,292,619,292],'#335377',1.5)
  label(c,'MATCH STATS',150,312,14,quiet,{...caps,align:'left'})
  for (const [team,x,name] of teams) {
    stoneIcon(c,team,x-28,312,26)
    label(c,name,x+13,312,16,teamColor(team),title)
  }
  const rows = [
    ['Takeouts','takeouts'], ['Stones in the house','houseFinishes'],
    ['Closest to button','closest'], ['Ends won','endsWon']
  ]
  rows.forEach(([name,key],i)=>{
    const y = 342+i*28
    if (i%2===0) box(c,139,y-14,484,28,5,'#83cfff10')
    label(c,name,150,y,17,quiet,{align:'left',weight:600})
    for (const [team,x] of teams) {
      const value = stats[team][key]
      const display = key==='closest' && value!==null ? value.toFixed(1)+' px' : value ?? '–'
      label(c,display,x,y,18,'white')
    }
  })
}

function matchResult(c,ui,m) {
  const {red,yellow} = m.scores
  panel(c,107,164,548,382,'#63dbc9')
  label(c,'FINAL SCORE',381,190,16,quiet,caps)
  label(c,red,312,228,51,RED,title)
  label(c,'–',381,228,36,'white')
  label(c,yellow,450,228,51,GOLD,title)
  label(c,red===yellow?'MATCH TIED':red>yellow?'YOU WIN!':'SKIP WINS',381,270,27,MINT,title)
  matchStatsTable(c,m.stats)
  button(c,ui,'play','PLAY AGAIN',139,461,302,57,true)
  button(c,ui,'menu','Menu',456,461,167,57)
}

export function paintArenaPanels(c,ui,frame) {
  const m = frame.match
  if (frame.challenge && !['challenges','challengeResult'].includes(frame.phase)) {
    button(c,ui,'challengeList','All challenges',963,35,166,41)
  }
  if (frame.paused) {
    panel(c,137,207,491,298,'#63dbc9')
    label(c,'PAUSED',382,259,39,MINT,title)
    label(c,'Esc to resume     •     M for sound',382,308,17,quiet)
    button(c,ui,'pause','RESUME',171,343,423,54,true)
    if (frame.challenge) button(c,ui,'retry','Retry',171,413,204,50)
    else button(c,ui,'restart','Restart match',171,413,204,50)
    button(c,ui,'menu','Main menu',390,413,204,50)
  } else if (frame.phase === 'title') {
    c.save()
    c.translate(-88,0)
    const start = ui.buttons.length
    titleScreen(c,ui,m)
    for (const button of ui.buttons.slice(start)) button.x -= 88
    c.restore()
  }
  else if (frame.phase === 'challenges') challengeList(c,ui,frame)
  else if (frame.phase === 'challengeResult') challengeResult(c,ui,frame)
  else if (frame.phase === 'help') howToPlay(c,ui)
  else if (frame.phase === 'summary') endSummary(c,ui,m)
  else if (frame.phase === 'result') matchResult(c,ui,m)
}
