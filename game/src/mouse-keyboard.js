import { SHEET } from './stone-physics.js'

export function bindControls(canvas,game,ui) {
  const audio = game.audio
  const position = e => {
    const rect = canvas.getBoundingClientRect()
    return {x:(e.clientX-rect.left)*1280/rect.width,y:(e.clientY-rect.top)*720/rect.height}
  }
  const buttonAt = (x,y) => ui.buttons.findLast(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h)?.id
  const overSheet = (x,y) => x>SHEET.left && x<SHEET.right && y>SHEET.top && y<SHEET.bottom
  function activate(id) {
    const f = game.frame
    if (id==='mute') audio.toggleMute()
    if (id==='pause') game.pause()
    if (id==='help') f.phase='help'
    if (id==='back') f.phase='title'
    if (id==='challengeList') game.showChallenges()
    if (id.startsWith('shot-')) game.startChallenge(Number(id.slice(5)))
    if (id==='retry') game.startChallenge()
    if (id==='nextChallenge') game.startChallenge(f.challengeIndex+1)
    if (id==='play') {
      if (f.phase==='help') f.phase='title'
      game.advance()
    }
    if (id==='restart') game.start()
    if (id==='menu') game.showTitle()
    if (id==='Club' || id==='Championship') f.match.difficulty=id
    audio.click()
  }

  let last = null
  canvas.addEventListener('pointermove',e=>{
    const {x,y}=position(e)
    ui.hover=buttonAt(x,y)
    if (game.frame.phase==='challenges' && ui.hover?.startsWith('shot-')) {
      const index = Number(ui.hover.slice(5))
      if (game.frame.challengeIndex !== index) game.showChallenges(index)
    }
    const ice = overSheet(x,y)
    canvas.style.cursor = ui.hover?'pointer':ice && !game.frame.paused && ['aim','charge','slide'].includes(game.frame.phase)?'crosshair':'default'
    if (ice) game.aim(x,y)
    if (last) game.brush(x,y,Math.hypot(x-last.x,y-last.y))
    last={x,y}
  })
  canvas.addEventListener('pointerdown',e=>{
    if (e.button!==0) return
    audio.unlock()
    const {x,y}=position(e)
    const button = buttonAt(x,y)
    if (button) return activate(button)
    if (overSheet(x,y)) {
      canvas.setPointerCapture(e.pointerId)
      game.charge('pointer')
    }
  })
  canvas.addEventListener('pointerup',e=>{if(e.button===0) game.release('pointer')})
  canvas.addEventListener('pointercancel',()=>game.cancelCharge())
  window.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return
    const key = e.code
    if (!['Space','KeyM','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown',
      'Escape','KeyP','KeyC','KeyN','Enter'].includes(key)) return
    e.preventDefault()
    const f = game.frame
    if (e.repeat && !['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(key)) return
    audio.unlock()
    if (key==='KeyM') return activate('mute')
    if (key==='KeyC' && f.phase==='title') return activate('challengeList')
    if (key==='KeyN' && f.phase==='challengeResult') return activate('nextChallenge')
    if (key==='Escape' && f.challenge && !f.paused) {
      return activate(f.phase==='challenges'?'menu':'challengeList')
    }
    if (key==='KeyP'||key==='Escape') return activate(f.phase==='help'?'back':'pause')
    if (key==='Enter') return activate(f.paused?'pause':'play')
    if (f.paused) return
    if (f.phase==='challenges' && key.startsWith('Arrow')) {
      const step = key==='ArrowUp' || key==='ArrowLeft' ? -1 : 1
      return game.showChallenges(f.challengeIndex+step)
    }
    if (f.phase==='title' && key.startsWith('Arrow')) {
      return activate(f.match.difficulty==='Club' ? 'Championship':'Club')
    }
    game.keys.add(key)
    if (key==='ArrowUp'||key==='ArrowDown') game.nudgeAim(key==='ArrowDown'?1:-1)
    if (key==='Space') game.charge('key')
    if (key==='KeyA'||key==='ArrowLeft') game.setTurn(-1)
    if (key==='KeyD'||key==='ArrowRight') game.setTurn(1)
  })
  window.addEventListener('keyup',e=>{
    game.keys.delete(e.code)
    if (e.code==='Space') game.release('key')
  })
  window.addEventListener('blur',()=>{
    game.keys.clear()
    if (!game.frame.paused) game.pause()
  })
}
