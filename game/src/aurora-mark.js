import { label, path, sparkle, gradient, MINT } from './canvas-art.js'

// Northern star rising above two folded ridges.
export function mountainMark(c,x,y,size) {
  c.save()
  c.translate(x,y)
  c.scale(size/76,size/76)
  path(c,[-39,24,-6,-20,4,-5,14,-16,38,24],gradient(c,0,-20,2,25,'#fcffff','#76f8fe','#239bde'))
  path(c,[-25,19,-6,-11,-9,2,-2,-2,4,9,14,-9,20,12,13,7,10,19],'#0c2345')
  path(c,[-40,26,-8,12,14,16,40,9,17,25,-7,22],MINT)
  sparkle(c, 9,-27,11,'#fff')
  sparkle(c,-19,-12,5,MINT)
  c.restore()
}

export function auroraWordmark(c,x,y,scale=1) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  c.shadowColor = '#020919'
  c.shadowBlur = 6
  c.shadowOffsetY = 2
  mountainMark(c,34,0,68)
  const type = {weight:900,italic:true,align:'left',squash:.87}
  label(c,'AURORA',79,-10,37,'white',{...type,width:140})
  label(c,'CURLING',207,-10,37,MINT,{...type,width:150})
  label(c,'STONES OF THE LONG NIGHT',81,19,13.5,'#d1f4ff',{weight:800,align:'left',spacing:2,width:252})
  c.restore()
}
