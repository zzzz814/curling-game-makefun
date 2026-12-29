import { SHEET } from './stone-physics.js'
import { box, disc, gradient, line, path, sparkle, label } from './canvas-art.js'
import { mountainMark } from './aurora-mark.js'

function paintHouse(c) {
  const { tee: x, mid: y, house: r } = SHEET
  const blue = gradient(c, x-70, y-r, x+70, y+r, '#206ee0', '#114ec1', '#277be1')
  const red = gradient(c, x, y-56, x, y+56, '#ff3851', '#df123d')
  disc(c, x, y, r+3, '#f6ffffaa', '#5284b777', 1.5)
  for (const [radius, ink] of [[r, blue], [111, '#f4fcff'], [59, red], [17, '#f4fcff']]) {
    disc(c, x, y, radius, ink, '#11488388', 1.5)
    disc(c, x, y, radius-3, null, '#ffffff4d', 1)
  }
}

function etchPebbledIce(c, random) {
  const { left, top, right, bottom } = SHEET
  const scale = c.getTransform().a
  const x = Math.round(left*scale), y = Math.round(top*scale)
  const image = c.getImageData(x, y, Math.round((right-left)*scale), Math.round((bottom-top)*scale))
  const pixels = image.data
  for (let i = 0; i < pixels.length; i += 4) {
    const d = (random()+random()-1)*10
    for (let j = 0; j < 3; j++) pixels[i+j] += d
  }
  c.putImageData(image, x, y)
  for (let i = 0; i < 14000; i++) {
    c.fillStyle = i%4 ? '#ffffff5c' : '#2269ad21'
    const r = 0.4 + random()*1.6
    c.fillRect(left+random()*1232, top+random()*402, r, r*0.7)
  }
  for (let i = 0; i < 1800; i++) {
    const x = random()*1300
    const y = 146 + random()*430
    const len = 6 + random()**3 * 224
    const slope = (random()-.5)*(i%3 ? 0.34 : 2.7)
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x+len*.4, y+slope*len*.6+random()*6, x+len, y+slope*len)
    c.lineWidth = random()*1.2+.2
    c.strokeStyle = i%5 ? '#ffffff4c' : '#2c6fb11a'
    c.stroke()
  }
}

function paintDeliveryHack(c) {
  const y = SHEET.mid
  line(c, [71,y-54,71,y+54], '#295686', 2)
  for (const yy of [y-39, y+6]) {
    box(c, 58, yy, 22, 34, 5, '#426278', '#fbffff', 2)
    box(c, 60, yy, 16, 32, 4, '#142337')
    for (let j = 0; j < 6; j++) line(c, [63,yy+4+j*4.5,73,yy+4+j*4.5], '#688199', 1.4)
  }
}

function paintIceInlays(c) {
  c.save()
  c.globalAlpha = .23
  for (const y of [246,464]) {
    mountainMark(c,147,y-9,80)
    label(c,'AURORA',147,y+29,15,'#145084',{italic:true,weight:900,spacing:2})
    for (const dir of [-1,1]) {
      line(c,[147+dir*41,y,147+dir*61,y],'#225881',1.5)
      sparkle(c,147+dir*66,y,4,'#225881')
    }
  }
  c.restore()
  for (const x of [SHEET.nearHog,SHEET.farHog]) {
    for (const y of [SHEET.top+42,SHEET.bottom-42]) {
      c.save()
      c.translate(x-18,y)
      c.rotate(-Math.PI/2)
      label(c,'HOG LINE',0,0,10,'#244d798c',{spacing:1})
      c.restore()
    }
  }
  for (const dir of [-1,1]) {
    const y = dir === 1 ? SHEET.top : SHEET.bottom
    for (let i=0; i<41; i++) {
      const x = 40+i*30
      line(c,[x,y,x,y+dir*(i%5?6:12)],'#123a704f',1.5)
    }
  }
}

function paintRinkBoards(c) {
  box(c, 8, 136, 1264, 439, 21, '#061934', '#4c81aa', 2)
  box(c, 13, 141, 1254, 428, 17, gradient(c, 0,141,0,569,'#45719b','#c5edff','#74bde0','#254c7e'), '#94cdf9', 1)
  box(c, 17, 146, 1246, 418, 14, '#172e53', '#10223d', 2)
  box(c, 21, 150, 1238, 410, 11, '#76a6ce')
  for (const y of [143, 568]) {
    for (let i = 0; i < 8; i++) {
      const x = 37 + i*152
      line(c, [x-5,y-4,x-5,y+6], '#031e3f', 2)
      c.save()
      c.shadowBlur = 13
      c.shadowColor = i%3 === 1 ? '#949cff' : '#04ffed'
      line(c, [x,y,x+140,y], i%3 === 1 ? '#d7daff' : '#acffff', 3)
      c.restore()
    }
  }
  for (const x of [14,1266]) {
    for (const y of [174,310,446]) line(c, [x,y,x,y+92], '#94fff5', 3)
  }
}

export function paintIceSheet(ctx, random) {
  const { left, top, right, bottom, mid, nearHog, farHog, back, tee } = SHEET
  paintRinkBoards(ctx)
  ctx.save()
  box(ctx, left, top, right-left, bottom-top, 9, '#cdf0ff')
  ctx.clip()
  ctx.fillStyle = gradient(ctx,0,top,0,bottom,'#88bde6','#cff0ff','#e6faff','#cceafe','#91bbe2')
  ctx.fillRect(left, top, right - left, bottom - top)
  paintHouse(ctx)
  line(ctx,[left,mid,right,mid],'#1735679c',1.8)
  for (const x of [tee, back]) line(ctx,[x,top,x,bottom],'#173567a3',1.8)
  for (const x of [nearHog, farHog]) {
    line(ctx,[x,top,x,bottom],'#fcffffb0',13)
    line(ctx,[x,top,x,bottom],'#dc2446e6',9)
  }
  for (const x of [nearHog,farHog,back,tee]) {
    for (const [y,dir] of [[top,1],[bottom,-1]]) {
      path(ctx,[x-10,y,x+10,y,x,y+dir*11],'#163667b0')
    }
  }
  disc(ctx, tee, mid, 3, '#1c3c75')
  paintDeliveryHack(ctx)
  paintIceInlays(ctx)
  etchPebbledIce(ctx,random)
  ctx.fillStyle = gradient(ctx,0,top,0,top+22,'#0c346776','#0d357200')
  ctx.fillRect(left,top,right-left,22)
  ctx.fillStyle = gradient(ctx,0,bottom,0,bottom-18,'#0d346744','#0d357200')
  ctx.fillRect(left,bottom-18,right-left,18)
  for (let i=0;i<44;i++) sparkle(ctx,40+random()*1200,160+random()*390,2+random()*4,'#ffffffb0')
  ctx.restore()
}
