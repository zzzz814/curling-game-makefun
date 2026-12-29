import { paintIceSheet } from './ice-sheet-render.js'
import { paintStone } from './granite-stones.js'
import { seededRandom } from './canvas-art.js'
import { paintPolarArena, paintLiveSky } from './polar-arena.js'
import { frozenShot } from './shot-scenes.js'
import { paintPolishedTrail, paintSweepers, fullSweepCall } from './sweep-brush.js'
import { STEP, createStone } from './stone-physics.js'
import { MatchController } from './match-controller.js'
import { ArenaSound } from './audio-synth.js'
import { paintMatchHud } from './hud-scoreboard.js'
import { paintArenaPanels } from './arena-panels.js'
import { drawCurlPreview, indicateSlidingStone, measuringRings, paintGuardZone } from './delivery-guide.js'
import { bindControls } from './mouse-keyboard.js'

const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d', {alpha:false})
const params = new URLSearchParams(location.search)
const seed = Number(params.get('seed')) || 1
const shot = ['cover','play','sweep','score'].find(name => name === params.get('shot'))
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
const audio = new ArenaSound()
const ui = {buttons:[], hover:null}
const game = shot ? {frame:frozenShot(shot,seed)} : new MatchController(audio,seed)
const density = Math.min(2,window.devicePixelRatio || 1)
canvas.width = 1280*density
canvas.height = 720*density
ctx.scale(density,density)
const background = document.createElement('canvas')
background.width = canvas.width
background.height = canvas.height
const scenery = background.getContext('2d')
scenery.scale(density,density)
paintPolarArena(scenery,seededRandom(seed))
paintIceSheet(scenery,seededRandom(seed+1))

function render() {
  const frame = game.frame
  const {active,phase,match} = frame
  // Read the current preference on each live render. Leave the simulation clock alone.
  const reducedMotion = !shot && motionPreference.matches
  ui.buttons.length = 0
  ctx.drawImage(background,0,0,1280,720)
  if (!shot && !reducedMotion) paintLiveSky(ctx,frame.time)
  if (frame.challenge?.id === 'guard') paintGuardZone(ctx,frame.challenge)
  paintPolishedTrail(ctx,frame.trail,frame.time,reducedMotion)
  if (phase==='aim' || phase==='charge') {
    drawCurlPreview(ctx,frame)
    paintStone(ctx,createStone('red',undefined,undefined,frame.curl*1.2))
  }
  if (phase==='think') paintStone(ctx,createStone('yellow'))
  if (active && !active.hit && !active.out) {
    paintSweepers(ctx,active,reducedMotion ? 0 : frame.time,frame.sweep,frame.name === 'sweep' ? 1.22 : 1)
    indicateSlidingStone(ctx,active,frame.sweep)
    if (!reducedMotion && phase==='slide' && frame.sweep>.97 && active.x>425) {
      fullSweepCall(ctx,Math.min(active.x-188,485),active.y<355?452:248)
    }
  }
  if (match.summary) measuringRings(ctx,match.summary)
  for (const s of frame.match.stones) if (!s.out) paintStone(ctx,s)
  paintMatchHud(ctx,frame,ui,audio.muted,reducedMotion)
  paintArenaPanels(ctx,ui,frame)
}

let last = performance.now(), remaining = 0
function animate(now) {
  remaining += Math.min(.1,(now-last)/1000)
  last = now
  while (remaining >= STEP) {
    game.tick()
    remaining -= STEP
  }
  game.updateRumble()
  render()
  requestAnimationFrame(animate)
}

if (shot) render()
else {
  bindControls(canvas,game,ui)
  requestAnimationFrame(animate)
}
