import { RADIUS } from './stone-physics.js'
import { box, disc, oval, gradient, glow, line, seededRandom } from './canvas-art.js'

const sprites = new Map()

// The same high-contrast marks identify teams on the ice and in the inventory.
function handleMark(c,red,x,y) {
  if (red) box(c,x-8,y-2,16,4,1.6,'white','#851333',.8)
  else disc(c,x,y,3.4,'#101b34','#fff3a0',.7)
}

// The granite rim and handle rotate together while their cast shadow stays on the ice.
function grindGranite(team) {
  const random = seededRandom(239)
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 192
  const c = sprite.getContext('2d')
  c.translate(96,96)
  c.scale(3,3)
  disc(c,0,0,23,gradient(c,-10,-25,12,23,'#effcff','#71849d','#d4e3ec','#59728d'),'#10243a',1.5)
  disc(c,0,0,20.5,gradient(c,0,-21,0,21,'#35465d','#778598','#26374e'),'#ffffffa8')
  for (let i=0;i<660;i++) {
    const a = random()*Math.PI*2, r = 16 + random()*6.7
    disc(c,Math.cos(a)*r,Math.sin(a)*r,.18+random()*.65,i%2?'#06193281':'#ffffff84')
  }
  const red = team === 'red'
  const deep = red ? '#840729' : '#a35800'
  const bright = red ? '#ff2847' : '#ffdb00'
  const light = red ? '#ff9098' : '#fff89a'
  disc(c,0,0,17.8,deep,'#13283b',1)
  disc(c,0,-.7,16.6,glow(c,-5,-6,24,bright,deep),light,1.1)
  disc(c,0,-1.4,14.5,gradient(c,0,-17,5,15,light,bright,bright,deep))
  oval(c,0,2,13,5,'#33122161')
  box(c,-12,-6,11,13,4,deep)
  box(c,-12,-6.2,10,10,4,light)
  box(c,-11,-5,25,9,4,deep,'#3314249c',.7)
  box(c,-11,-6,24,7,3.5,gradient(c,0,-6,0,1,light,bright,bright))
  handleMark(c,red,1,-2.5)
  c.beginPath()
  c.arc(0,-1,13,3.9,5.4)
  c.lineWidth = 1.4
  c.strokeStyle = '#ffffffab'
  c.stroke()
  sprites.set(team,sprite)
  return sprite
}

export function paintStone(c, stone) {
  const {x,y,angle,team} = stone
  c.save()
  c.translate(x,y)
  oval(c,3,8,33,29,glow(c,3,9,31,'#031337b8','#03133700'))
  disc(c,1,4,RADIUS,'#08182c','#152442',1)
  disc(c,0,2,RADIUS,'#455574')
  c.rotate(angle)
  c.drawImage(sprites.get(team) || grindGranite(team),-32,-32,64,64)
  c.restore()
  oval(c,x-7,y-11,4,1.5,'#ffffffe6')
}

// Side-on silhouette for the score display and the unthrown rocks.
export function stoneIcon(c, team, x, y, size, spent = false) {
  c.save()
  c.translate(x,y)
  c.scale(size/40,size/40)
  const red = team === 'red'
  const ink = red ? '#ff2a46' : '#ffcf00'
  if (spent) c.globalAlpha *= .24
  const dark = red ? '#a90928' : '#bd6c04'
  const rim = spent ? '#728aa9' : ink
  box(c,-20,-5,40,19,9,spent ? '#6d87ab' : gradient(c,0,-6,0,15,'#fafcff','#a2afc5','#48536f','#8997ae','#3e526c'),'#061127',1.5)
  line(c,[-19,6,19,6],'#11233d',1.7)
  oval(c,0,-4,16,5,spent ? rim : dark)
  oval(c,0,-6,14,4,rim)
  box(c,-11,-15,7,10,2,rim)
  box(c,-11,-16,23,6,3,rim)
  handleMark(c,red,1,-13)
  c.restore()
}
