import { disc, seededRandom, sparkle } from './canvas-art.js'

const wave = x => 48 + 29 * Math.sin((x - 761) / 63) + 11 * Math.sin((x - 810) / 29)
const windowLight = x => .2 + .69 * Math.exp(-(((x - 1002) / 165) ** 2))
  + .44 * Math.exp(-(((x - 387) / 116) ** 2)) + .35 * Math.exp(-((x / 69) ** 2))

// The mountains, sky and stands share one seeded light field, cached with the rink.
export function paintPolarArena(ctx, random) {
  ctx.save()
  const sky = ctx.createLinearGradient(0, 0, 0, 160)
  sky.addColorStop(0, '#030c24')
  sky.addColorStop(.45, '#102557')
  sky.addColorStop(.79, '#277a98')
  sky.addColorStop(1, '#07162e')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1280, 160)
  ctx.fillStyle = '#040f23'
  ctx.fillRect(0, 160, 1280, 560)

  ctx.globalCompositeOperation = 'lighter'
  const glow = (x, y, w, h, color) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w, h)
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    halo.addColorStop(0, color)
    halo.addColorStop(1, '#00000000')
    ctx.fillStyle = halo
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  glow(850, 94, 390, 116, '#50298691')
  glow(1060, 57, 204, 106, '#036352ac')
  glow(425, 63, 205, 116, '#144e676d')
  glow(130, 120, 200, 150, '#632e864c')
  for (let i = 0; i < 395; i++) {
    const x = random() * 1280, y = random() * 118
    const r = .25 + random() ** 3 * .9
    ctx.fillStyle = 'rgba(197,242,255,' + (.14 + random() * .64) + ')'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
    if (r > 1.07) {
      glow(x, y, 6, 6, '#5293f666')
      ctx.fillRect(x - 2.4, y - .24, 4.8, .48)
      ctx.fillRect(x - .24, y - 3.6, .48, 7.2)
    }
  }

  // Follow the hanging edge of each veil. Varying the heights and intensities of
  // adjacent rays gives a pleated surface and a diffuse violet upper fringe.
  function northernLights(edge, strength, violet) {
    for (let x = -20; x < 1310; x++) {
      const y = edge(x)
      const fold = Math.sin(x * .051 + 1.7 * Math.cos(x * .027))
      const h = 83 + 14 * fold + 28 * Math.sin(x * .039) + 22 * random()
      const ray = ctx.createLinearGradient(0, y - h, 0, y + 12)
      ray.addColorStop(0, '#5429c900')
      ray.addColorStop(.27, violet ? '#592eb746' : '#2a5bd032')
      ray.addColorStop(.6, violet ? '#884de683' : '#0abac86a')
      ray.addColorStop(.83, violet ? '#a166e8a0' : '#15ffbba5')
      ray.addColorStop(.89, violet ? '#7274fe72' : '#49ffb185')
      ray.addColorStop(.94, violet ? '#4042ae20' : '#10c6ba1f')
      ray.addColorStop(1, '#00134200')
      ctx.globalAlpha = strength(x) * (.62 + .16 * fold + .21 * random())
      ctx.fillStyle = ray
      ctx.beginPath()
      ctx.moveTo(x, y + 12)
      ctx.lineTo(x + 1.6, y + 12)
      ctx.lineTo(x - .19 * h + 1.6, y - h)
      ctx.lineTo(x - .19 * h, y - h)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  northernLights(x => 66 + 31 * Math.sin((x - 839) / 89) - 12 * Math.cos(x / 32),
    x => .53 * windowLight(x), true)
  northernLights(x => wave(x + 42) - 17, x => .48 * windowLight(x), false)
  northernLights(x => wave(x) + 7 * Math.cos(x / 16), windowLight, false)
  ctx.globalCompositeOperation = 'source-over'
  const shade = ctx.createLinearGradient(0, 0, 1280, 0)
  for (const [stop, opacity] of [[0,.07],[.07,.61],[.2,.59],[.3,.06],[.48,.4],[.65,.14],[.73,0],[.87,0],[.95,.36],[1,.12]]) {
    shade.addColorStop(stop, 'rgba(2,10,36,' + opacity + ')')
  }
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 1280, 145)

  function polygon(color, ...points) {
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
    ctx.closePath()
    ctx.fill()
  }
  for (let x = -50; x < 1360; x += 22 + random() * 38) {
    const y = 90 + 26 * random()
    polygon('#4189ad', x - 68, 132, x - 12, y + 6, x, y, x + 60, 132)
    polygon('#30527e', x - 21, 132, x, y, x + 81, 132)
  }
  // Separate the snow faces into shards on the illuminated side of the ridge.
  function summit(x, y, w, tint) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w / 100, (157 - y) / 65)
    polygon('#123259', -115,65, -64,34, -49,31, -41,20, -29,18, 0,0, 18,10,
      23,18, 37,20, 55,34, 92,48, 119,65)
    polygon('#1d4c70', -115,65, -64,34, -49,31, -41,20, -29,18, 0,0, -16,28, -10,37, -51,65)
    polygon(tint, -75,41, -49,26, -41,20, -29,18, 0,0, -13,15, -10,15, -36,35,
      -29,23, -52,37, -43,26)
    polygon('#4c95ad', 0,0, 18,10, 23,18, 37,20, 55,34, 30,23, 15,18, 10,10)
    polygon('#31829a', -5,10, -9,25, -31,47, -16,23)
    polygon('#215979', 2,4, 13,22, 10,21, 24,45, 6,28)
    ctx.restore()
  }
  for (const peak of [[19,74,123],[140,98,108],[266,91,127],[345,69,110],[442,101,87],
    [553,93,99],[701,94,143],[823,105,98],[940,78,135],[1010,91,102],[1093,65,124],
    [1153,89,100],[1269,75,132]]) {
    summit(...peak, peak[0] < 900 ? '#78b7ce' : '#91dedf')
  }
  for (let layer = 0; layer < 2; layer++) {
    const fir = layer ? '#061630' : '#0b2743'
    for (let x = -10; x < 1295; x += 2 + random() * 6) {
      const h = 9 + 20 * random()
      const y = 143 + layer * 8 + Math.sin(x / 46) * 5 - h - Math.cos(x / 144) * 8
      const r = .23 * h
      polygon(fir, x,y, x + .64*r,y + .5*h, x + .36*r,y + .45*h, x+r,y + .76*h,
        x + .62*r,y + .7*h, x + 1.45*r,y + h, x + 1.45*r,164, x - 1.45*r,164,
        x - 1.45*r,y + h, x - .62*r,y + .7*h, x-r,y + .76*h, x - .36*r,y + .45*h,
        x - .64*r,y + .5*h)
    }
  }

  // Ringside spectators, with occasional reflected flashes on the upper tiers.
  for (let row = 0; row < 6; row++) {
    const y = 577 + row * 25
    ctx.fillStyle = '#142943'
    ctx.fillRect(0, y - 9, 1280, 2)
    for (let x = -8; x < 1290; x += 14 + random() * 9) {
      const head = y + random() * 7
      ctx.fillStyle = ['#10243f','#123252','#252451','#1b3254','#14425a'][Math.floor(random() * 5)]
      ctx.beginPath()
      ctx.arc(x, head, 4.6, 0, Math.PI * 2)
      ctx.ellipse(x, head + 13, 9, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#06132f88'
      ctx.fillRect(x - 5, head + 3, 10, 16)
      if (random() < .16) {
        glow(x, head, 9, 9, '#1fa2e3aa')
        ctx.fillStyle = random() < .4 ? '#ffcd86' : '#87eafa'
        ctx.fillRect(x - 1, head, 2, 2)
      }
    }
  }
  const fade = ctx.createLinearGradient(0, 556, 0, 720)
  fade.addColorStop(0, '#08183128')
  fade.addColorStop(.35, '#06142baf')
  fade.addColorStop(1, '#020a1afb')
  ctx.fillStyle = fade
  ctx.fillRect(0, 556, 1280, 164)
  ctx.restore()
}

// A soft pulse travels along the same pleats as the cached green veil.
const rays = Array.from({length: 218}, (_,i) => {
  const x = i*6
  return {x, edge:wave(x)+7*Math.cos(x/16), light:windowLight(x)}
})

export function paintLiveSky(ctx, time) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const tint = ctx.createLinearGradient(0,-56,0,4)
  tint.addColorStop(0,'#754eff00')
  tint.addColorStop(.5,'#5779ff38')
  tint.addColorStop(.8,'#24ffc58c')
  tint.addColorStop(1,'#12fabd00')
  ctx.fillStyle = tint
  for (const {x,edge,light} of rays) {
    const ripple = Math.sin(x*.048-time*1.6)
    const pulse = .5+.5*Math.sin(x*.016+time*.95+ripple*.6)
    const y = edge+4*ripple
    ctx.globalAlpha = light*(.04+.45*pulse**2)*Math.max(0,Math.min(1,(85-y)/22))
    ctx.save()
    ctx.transform(1,0,.19,1,x,y)
    ctx.fillRect(-3,-56,6,60)
    ctx.restore()
  }

  // A separate seed keeps every flake on a continuous path without advancing game RNG.
  const random = seededRandom(891)
  for (let i=0; i<76; i++) {
    const phase = random()*Math.PI*2
    const x = (random()*1300 + time*(5+random()*8) + 8*Math.sin(phase+time*.7))%1300-10
    const y = (random()*134 + time*(8+random()*11))%134
    const glint = (.5+.5*Math.cos(phase+time*2.2))**4
    ctx.globalAlpha = (.34+.58*glint)*Math.min(1,y/12,(134-y)/18)
    disc(ctx,x,y,.6+random()*.7,'#c1ebff')
    if (glint>.15) sparkle(ctx,x,y,1+glint*3.8,'#edffff')
  }
  ctx.restore()
}
