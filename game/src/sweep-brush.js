import { box, disc, oval, line, path, sparkle, gradient, glow, seededRandom, MINT, label } from './canvas-art.js'
import { clamp, SHEET } from './stone-physics.js'

export function brushTrailPoint(trail, rock, pressure, time) {
  const last = trail.at(-1)
  if (!last || Math.hypot(last.x-rock.x,last.y-rock.y) >= 5) {
    trail.push({x:rock.x, y:rock.y, pressure, time})
  }
  if (trail.length > 160) trail.shift()
}

export function paintPolishedTrail(c, trail, now, reducedMotion = false) {
  if (trail.length < 3 || now-trail.at(-1).time >= 4) return
  c.save()
  c.beginPath()
  c.rect(SHEET.left, SHEET.top, SHEET.right-SHEET.left, SHEET.bottom-SHEET.top)
  c.clip()
  const random = seededRandom(767)
  const end = trail.at(-1)
  c.globalAlpha = clamp(1-(now-end.time)/4,0,1)
  const ribbon = trail.map((p,i) => {
    const a = trail[Math.max(0,i-1)], b = trail[Math.min(i+1,trail.length-1)]
    const theta = Math.atan2(b.y-a.y,b.x-a.x)
    const tail = Math.min(1,(i+1)/22)
    const width = (7 + p.pressure*29) * (.45 + .55*tail)
    return {...p, width, dx:-Math.sin(theta)*width, dy:Math.cos(theta)*width}
  })
  const first = ribbon[0]
  const paint = (start, stop, amount, jitter = 0) => {
    const pts = []
    for (let i=start; i<=stop; i++) {
      const p = ribbon[i]
      const offset = amount+(random()-.5)*jitter
      pts.push(p.x+p.dx*offset, p.y+p.dy*offset)
    }
    return pts
  }
  const last = ribbon.length-1
  const track = gradient(c, first.x,first.y,end.x,end.y,'#1a8ee400','#079ce2cf','#0186e6f2','#09b9ee')
  const reverse = []
  for (const p of ribbon.toReversed()) reverse.push(p.x-p.dx,p.y-p.dy)
  const pressure = ribbon.reduce((sum,p) => sum+p.pressure,0)/ribbon.length
  c.globalAlpha *= .28+.72*pressure
  path(c, [...paint(0,last,1),...reverse], track)
  // Keep the pressure trace without the flickering scratches and ice spray.
  if (reducedMotion) {
    c.restore()
    return
  }
  const buff = gradient(c,first.x,first.y,end.x,end.y,'#eeffff00','#b0ffffb5','#d4ffffcc','#eefffff7')
  const edge = gradient(c,first.x,first.y,end.x,end.y,'#058ceb00','#168ce2cb','#30edff','#fff')
  for (const sign of [-1,1]) {
    line(c,paint(0,last,sign*1.05,.01),edge,4)
    line(c,paint(0,last,sign,.04),buff,3.5)
    line(c,paint(0,last,.76*sign,.04),buff,1.5)
    line(c,paint(0,last,.39*sign,.04),buff,7)
  }
  for (let i=1; i<last; i++) {
    const p = ribbon[i]
    if (p.pressure < .15) continue
    const d = (i%14 < 7 ? 1 : -1)*8
    line(c,[p.x-p.dx*.88-d,p.y-p.dy*.88,p.x+p.dx*.88+d,p.y+p.dy*.88],'#d9ffff77',1.8)
    for (let j=0;j<3;j++) {
      const side = random() > .5 ? 1 : -1
      const dist = side * (.75 + random()**2*1.3)
      const x=p.x+p.dx*dist, y=p.y+p.dy*dist
      if (random()<.1) sparkle(c,x,y,3+random()*6,'white')
      else disc(c,x,y,.5+random()*2,random()<.73?'#ffffffdc':'#0083d69c')
    }
  }
  for (let i=0;i<100;i++) {
    const start = Math.floor(random()*last)
    const stop = Math.min(last,start+2+Math.floor(random()*18))
    line(c,paint(start,stop,(random()-.5)*2.44),random()<.76?'#ffffffad':'#087adc77',.5+random()*2)
  }
  c.restore()
}

export function fullSweepCall(c,x,y) {
  c.save()
  c.translate(x,y)
  c.rotate(-.075)
  c.shadowColor = '#09285d55'
  c.shadowBlur = 8
  c.shadowOffsetY = 5
  path(c,[-82,-30,102,-30,82,30,-102,30],MINT)
  c.shadowBlur = c.shadowOffsetY = 0
  path(c,[-89,-33,95,-33,77,25,-109,25],gradient(c,0,-28,0,25,'#14365b','#081738'))
  for (let i=0;i<3;i++) {
    const u = -116-i*11
    path(c,[u,-33,u+6,-33,u-13,24,u-19,24],'#0f3c68')
  }
  label(c,'SWEEP!',-4,-5,39,'white',{weight:900,italic:true})
  sparkle(c,91,16,12,'#fff')
  c.restore()
}

function drawBootAndLeg(c, kneeX, kneeY, x, y, twist, stripe) {
  line(c,[-13,-6,kneeX,kneeY,x,y],'#081935',19)
  line(c,[-12,-9,kneeX-2,kneeY-2,x,y-2],'#20395d',12)
  line(c,[-15,-11,kneeX-3,kneeY-5,x+1,y-6],stripe,2.5)
  c.save()
  c.translate(x,y)
  c.rotate(twist)
  box(c,-12,-6,31,16,7,'#091222','#0b233c',2)
  box(c,-11,-6,30,12,6,'#243551')
  line(c,[-10,6,13,6,17,4],'#dcf6ff',2.2)
  line(c,[3,-3,3,2,7,-3,7,2],'#8badc4',1.6)
  c.restore()
}

function broomHead(c,x,y,tilt,ink) {
  c.save()
  c.translate(x,y)
  c.rotate(tilt)
  box(c,-7,-18,16,37,4,'#102746')
  box(c,-7,-17,13,33,3,ink,'#101d3d',1.8)
  box(c,-6,-11,11,22,2,'#ffe352')
  box(c,-7,-5,12,10,3,'#143e67')
  line(c,[-4,-15,-4,15],'#ffffffa6',1.6)
  c.restore()
}

// Keep hips and skates along the line of travel. Reach in with the broom.
function leaningSweeper(c,team,t,effort,side) {
  const red = team === 'red'
  const bright = red ? '#ff2945' : '#ffcf00'
  const shadow = red ? '#980a32' : '#b26700'
  const highlight = red ? '#ff7782' : '#fff46c'
  const stroke = Math.sin(t*24+side) * effort
  const stride = Math.cos(t*8+side)*9
  const headX = 65+stroke*12+(side<0 ? 13:0)
  const headY = (side>0 ? 97 : 83) + stroke*10 - (1-effort)*21
  const ax = -25, ay = -24
  const shaft = q => [ax+(headX-ax)*q, ay+(headY-ay)*q]
  c.lineJoin = c.lineCap = 'round'
  oval(c,-9,9,68,42,glow(c,-11,9,61,'#14306a70','#14306a00'))
  drawBootAndLeg(c,-31,-13,-58+stride,-17,.04,bright)
  drawBootAndLeg(c,-27,13,-43-stride,19,-.14,'#d0ebff')
  const jersey = gradient(c,-24,-20,15,18,shadow,bright,bright,shadow)
  c.save()
  c.rotate(.1)
  box(c,-29,-20,50,42,14,jersey,'#11243b',2)
  line(c,[-21,-17,-21,18],'#fff6ee',5)
  line(c,[-15,-17,-15,18],shadow,2.5)
  c.restore()
  const sleeve = (elbow,hand,shoulder) => {
    const points = [...shoulder,...elbow,...hand]
    line(c, points, '#0e203c',18)
    line(c, points, shadow,15)
    line(c, points, bright,12)
    line(c, [...shoulder,...elbow],highlight,3)
    line(c, [elbow[0]+(hand[0]-elbow[0])*.48, elbow[1]+(hand[1]-elbow[1])*.48,
      elbow[0]+(hand[0]-elbow[0])*.59,elbow[1]+(hand[1]-elbow[1])*.59],'#fffff7',14)
  }
  const lower = shaft(.61)
  const upper = shaft(.26)
  sleeve([39,1],lower,[11,-14])
  sleeve([-8,25],upper,[0,14])
  line(c,[ax+3,ay+4,headX+3,headY+4],'#14336d4f',7)
  line(c,[ax,ay,headX,headY],'#081b32',7)
  line(c,[ax,ay,headX,headY],'#b5d9e2',3.6)
  line(c,[...shaft(.7),...shaft(.89)],bright,4)
  for (const [x,y] of [upper,lower]) {
    disc(c,x,y,8,'#0d1e39')
    line(c,[x-3,y-3,x+3,y-1],'#59738a',3.5)
  }
  broomHead(c,headX,headY,-.24+stroke*.16,bright)
  c.save()
  c.translate(18+stroke*2,2+stroke*2)
  c.rotate(.16)
  disc(c,-3,0,21,'#13253c')
  oval(c,7,0,14,14,'#ffc195','#702c29',1)
  oval(c,14,1,9,5,'#f49b70')
  oval(c,0,0,17,18,gradient(c,0,-18,0,17,highlight,bright,shadow),'#13243a',1.5)
  c.beginPath()
  c.moveTo(3,-16)
  c.quadraticCurveTo(15,0,3,16)
  c.strokeStyle = '#fcf9ed'
  c.lineWidth = 6
  c.stroke()
  disc(c,-9,-4,7,glow(c,-11,-7,10,'#ffffff','#96bddb'))
  c.restore()
}

export function paintSweepers(c, stone, time, effort, scale = 1) {
  c.save()
  c.translate(stone.x,stone.y)
  c.rotate(clamp(Math.atan2(stone.vy,stone.vx),-.28,.28))
  c.scale(scale,scale)
  const random = seededRandom(17)
  if (effort > .1) {
    for (let i=0;i<28;i++) {
      const x=34+random()*64, y=(random()-.5)*65
      line(c,[x,y,x-6-random()*22,y+random()*9-4], i%3?'#ffffff':'#0daddac9',1+random()*2)
    }
    for (let i=0;i<7;i++) {
      const y = (i-3)*5
      line(c,[-21,y,-35-random()*46,y*1.6],i%2?'#fff':'#fff9',2.6)
    }
  }
  for (const side of [1,-1]) {
    c.save()
    c.translate(side>0?2:26,-side*(side>0?103:89))
    c.scale(1,side)
    if (effort > 0) {
      for (let i=0;i<6;i++) {
        const y = i*12-37, x = random()*-50-40
        line(c,[x,y,x-random()*65,y],i%2?'#ffffffed':'#729bd5aa',1+random()*2)
      }
    }
    leaningSweeper(c,stone.team,time,effort,side)
    c.restore()
  }
  c.restore()
}
