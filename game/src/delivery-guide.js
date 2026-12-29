import { SHEET, RADIUS, traceDelivery, throwDistance, isOutOfPlay } from './stone-physics.js'
import { line, path, disc, label, box, teamColor, MINT, TAU } from './canvas-art.js'
import { buttonDistance } from './match-rules-scoring.js'
import { guardLineY, guardLimits } from './challenge-shots.js'

export function paintGuardZone(c,challenge) {
  const [,x,y] = challenge.layout[0]
  const left = SHEET.farHog+RADIUS, right = SHEET.tee-SHEET.house-RADIUS
  const start = guardLineY({x,y},left), end = guardLineY({x,y},right)
  c.save()
  c.setLineDash([5,5])
  line(c,[left,start,x,y],'#063265a6',2)
  c.setLineDash([])
  for (const [i,d] of guardLimits.entries()) {
    path(c,[left,start-d,right,end-d,right,end+d,left,start+d],
      i===0?'#24f1cb99':'#2187be26','#054a73ac',1.5)
  }
  c.restore()
}

export function drawCurlPreview(c,frame) {
  const { angle, power, curl, match } = frame
  const { dots, contact, stone } = traceDelivery(angle,throwDistance(power),curl,match.stones)
  const points = dots.flatMap(p=>[p.x,p.y])
  c.save()
  c.lineCap = 'round'
  c.setLineDash([16,12])
  line(c,points,'#fff',9)
  line(c,points,'#00316c',5.5)
  c.setLineDash([])
  const {x,y} = stone
  const out = isOutOfPlay(stone)
  const short = !out && x-RADIUS <= SHEET.farHog && !contact
  const ink = short || out ? '#c50e33':'#023974'
  disc(c,x,y,RADIUS,'#ffffff8f','white',6)
  disc(c,x,y,RADIUS,null,ink,3)
  disc(c,x,y,5,ink,'white',2)
  for(let i=0; i<4; i++) {
    const dx = Math.cos(i*TAU/4), dy=Math.sin(i*TAU/4)
    line(c,[x+dx*16,y+dy*16,x+dx*30,y+dy*30],ink,3)
  }
  if (short || out) {
    const py = y > 460 ? y-54 : y+54
    box(c,x-41,py-14,82,28,7,ink)
    label(c,short?'SHORT':'OUT',x,py,15)
  }
  c.restore()
}

export function indicateSlidingStone(c,active,effort) {
  const {x,y,team} = active
  const ink=teamColor(team)
  c.save()
  c.shadowColor = '#007ffe'
  c.shadowBlur = 8
  disc(c,x,y,30,null,'white',3)
  c.restore()
  for (const sign of [-1,1]) {
    path(c,[x-7,y+sign*45,x+7,y+sign*45,x,y+sign*35],ink,'white',2)
  }
  if (effort > .45) disc(c,x,y,34,null,'#25dcffe6',2)
}

export function measuringRings(c,summary) {
  const {tee:x,mid:y} = SHEET
  c.save()
  for (const stone of summary.counting) {
    const r = buttonDistance(stone)
    c.setLineDash([8,5])
    disc(c,x,y,r,null,'#0c1843',5)
    disc(c,x,y,r,null,'#fff9b5',2.5)
    c.setLineDash([])
    line(c,[x,y,stone.x,stone.y],'#102849',3)
    line(c,[x,y,stone.x,stone.y],MINT,1.5)
    c.shadowColor = '#00ffd9'
    c.shadowBlur = 16
    disc(c,stone.x,stone.y,30,'#4cffe575','#09204d',7)
    disc(c,stone.x,stone.y,30,null,MINT,4)
    c.shadowBlur = 0
  }
  c.restore()
}
