import { $, list, position, jump, root, reduced } from './dom'
import { clip, ease, round, decimal, lerp } from './motion'

type LayoutBox = ReturnType<typeof position>
interface DeskMetrics {
  sig: LayoutBox
  end: number
  room: number
  gutter: number
  papers: LayoutBox[]
}

const rad = (degrees: number) => (degrees * Math.PI) / 180
type PenPose = [x: number, y: number, length: number, angle: number]
const mix = (a: PenPose, b: PenPose, t: number): PenPose => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
  lerp(a[3], b[3], t),
]

export type Desk = ReturnType<typeof createDesk>

export function createDesk() {
  const theme = $<HTMLMetaElement>('meta[name="theme-color"]')
  const cue = $('.cue'),
    back = $('.prev'),
    cover = $('#lid')
  const contact = $('#contact'),
    composer = $('.composer')
  const cinema = $('#cinema'),
    site = $('#site'),
    stage = $('.stage')
  const rig = $('.rig'),
    lid = $('.lid'),
    shade = $('.coverShade')
  const toolbar = $('.tools'),
    controls = $('#controller'),
    desk = $('.desk')
  const pen = $('.pen'),
    ceiling = desk.cloneNode(true) as HTMLElement
  const signoff = $('.signoff'),
    name = $('.pen-name')
  ceiling.classList.add('shade-top')
  desk.after(ceiling)
  const cards = list('.work-item'),
    sheet = $('.jobs'),
    strips = list('.skills > .skill')
  const props = [...cards, sheet, ...strips]
  const meter = $('.daylight'),
    light = $('.daylight', ceiling)

  let active = false,
    still = false,
    single = false,
    phone = false
  let w = 0,
    h = 0,
    scale = 1,
    size = 0,
    closed = 0
  let openAt = 0,
    aboutAt = 0,
    leaveAt = 0,
    workAt = 0
  let step = -1,
    pending = 0,
    lastY = -1
  let metrics: DeskMetrics | null = null
  function updateControls(current: 0 | 1 | 2) {
    if (step === current) return
    step = current
    const closed = step === 0
    $('.finishes').hidden = !closed
    $('.skip-work').hidden = step === 2
    $('.inside-resume').hidden = step !== 2 || still
    back.hidden = closed || still
    $('.prev span').textContent = step === 2 && single ? 'Portrait' : 'Close'
    const label = closed
      ? 'Scroll to open'
      : single && step === 1
        ? 'About & education'
        : 'Continue to work'
    $('.cue span').textContent = label
    cue.setAttribute('aria-label', closed ? 'Open the candidate folder' : label)
    cover.inert = !closed
  }

  // The fold stays on the left edge of the folder. The rest of the desk never moves with it.
  function pose(y: number) {
    const pos = y / openAt,
      a = ease((pos - 0.015) / 0.862)
    const pan = single ? ease((y - openAt - 0.14 * h) / (0.58 * h)) : 0
    const travel = clip((y - leaveAt) / h),
      out = ease(travel)
    const z = Math.sin(a * Math.PI)
    const width = (1 + (scale - 1) * (1 - ease(pos / 0.93))) * (1 - 0.18 * z) * (1 - 0.22 * out)
    const x = single ? -0.525 + 1.025 * a - 1.02 * pan : -0.531 + 0.505 * a - 0.093 * z
    const tilt = (1 - a) * (21 - 5.15 * z) + 12 * out,
      angle = -8.3 * (1 - a) - 10 * out
    // Wait for the free space below the folder to pass before easing it up the desk.
    const freeSpace = (h - size * 1.28) * 0.5
    const slide = (v: number) => (v + Math.hypot(v, h * 0.064)) / 2
    const lift =
      ((-1.9 * (1 - a) + 2.6 * a + 11 * z * (1 - a)) * size) / 100 -
      slide(travel * h - freeSpace) +
      slide(-freeSpace)
    stage.style.perspective = a === 1 && out === 0 ? 'none' : 'var(--p)'
    rig.style.transformStyle = out > 0 ? 'flat' : 'preserve-3d'
    rig.style.transform =
      'translate3d(' +
      round(-0.095 * w * out) +
      'px,' +
      round(lift) +
      'px,0) rotateX(' +
      round(tilt) +
      'deg) rotateZ(' +
      round(angle) +
      'deg) scale3d(' +
      [width, width, width].map(round).join(',') +
      ') translate3d(' +
      round(x * 100) +
      'em,-64em,0)'
    lid.style.transform =
      'translateZ(' + round(1.04 - 1.49 * a) + 'em) rotateY(' + round(-180 * a + 31 * out) + 'deg)'
    rig.style.setProperty('--fan', decimal(ease((a - 0.41) / 0.57) * (1 - 0.6 * out)))
    const swing = Math.PI * (a - (out * 31) / 180)
    const air = Math.sin(swing),
      spread = Math.cos(swing) + 0.34 * air
    shade.style.transform =
      'translate3d(0,' +
      round((1 - a) * 0.5) +
      'em,-1.03em) skewY(' +
      round(4 * air * (spread >= 0 ? 1 : -1)) +
      'deg) scaleX(' +
      round(spread) +
      ')'
    shade.style.opacity = decimal(0.93 - 0.61 * air)
    shade.style.filter = air > 0.01 ? 'blur(' + round(3.75 * air) + 'em)' : 'none'
    $('.sheen').style.opacity = decimal(0.025 + 0.15 * z)
    $('.joint').style.opacity = decimal(1 - 0.2 * z)
    $('.top').style.filter = 'brightness(' + round(1 - 0.22 * z) + ')'
    $('.leftSide .veil').style.opacity = decimal(0.41 * air)
    $('.rightSide .veil').style.opacity = decimal(0.46 * Math.pow(1 - a, 1.6) + 0.12 * out)
    const fade = round(1 - ease((y - leaveAt + 0.12 * h) / (0.115 * h)))
    controls.style.opacity = String(fade)
    controls.inert = fade === 0
    updateControls(a < 0.59 ? 0 : single && pan < 0.6 ? 1 : 2)
    return a
  }

  // Cache the untransformed positions so scrolling only writes composited transforms.
  function record() {
    const sig = position(signoff),
      paper = position($('.letter'))
    const work = position($('#work'))
    const end = Math.max(0, root.scrollHeight - h)
    const room = clip(h - (sig.y + sig.h - end) - 8, Math.min(114, h * 0.3), h * 0.48)
    metrics = {
      sig,
      end,
      room,
      gutter: work.x,
      papers: props.map(position),
    }
    $('#contact').style.setProperty('--letter-h', paper.h + 3 + 'px')
    lastY = -1
  }
  function measure(preserve: boolean) {
    const old = workAt,
      y = scrollY
    w = root.clientWidth
    h = innerHeight
    single = w < 760 || w / h < 0.87
    phone = w <= 760
    still = reduced.matches
    root.classList.toggle('still', still)
    const margins = h <= 600 ? 104 : clip(h * 0.19, 144, 212)
    size = Math.max(50, Math.floor(Math.min((h - margins) / 1.36, w * (single ? 0.844 : 0.409), 610)))
    closed = Math.min(h * 0.55, w * (single ? 0.712 : 0.545), 640, Math.max(100, (h - 108) / 1.45))
    scale = closed / size
    openAt = still ? 0 : Math.round(h * (single ? 0.74 : 0.86))
    aboutAt = openAt + (single && !still ? Math.round(h * 0.72) : 0)
    leaveAt = aboutAt + (still ? 0 : Math.round(h * 0.46))
    workAt = leaveAt + h
    root.style.setProperty('--view', h + 'px')
    root.style.setProperty('--story-length', workAt + h + 'px')
    root.style.setProperty('--u', size / 100 + 'px')
    root.style.setProperty('--p', Math.max(1100, Math.max(closed, size) * 4.15) + 'px')
    const edge = toolbar.offsetTop + toolbar.offsetHeight
    ceiling.style.setProperty('--glass-top', edge + 'px')
    ceiling.style.setProperty('--glass-end', edge + 49 + 'px')
    step = -1
    if (still) {
      for (const el of [...props, rig, lid, shade]) el.style.transform = ''
      controls.style.opacity = '1'
      controls.inert = false
      name.style.clipPath = 'none'
      rig.style.setProperty('--fan', '1')
      updateControls(2)
      workAt = position(site).y
      aboutAt = single ? position($('.profile-sheet')).y - 92 : 0
    }
    record()
    if (preserve && old) jump(y >= old ? y - old + workAt : (y / old) * workAt, false)
    draw()
  }

  function paperMotion(y: number, papers: LayoutBox[]) {
    props.forEach((item, i) => {
      const b = papers[i],
        top = b.y - y
      const u = 1 - ease((h - top) / Math.min(h * 0.59, 520))
      const tail = ease((-top - b.h * 0.45) / (h * 0.8))
      // The capstone spans both columns. The next pair slides in from opposite edges.
      const direction = i > 0 && i % 2 === 0 ? 1 : -1
      let dx = 0,
        dy = 0,
        tilt = 0
      if (i < cards.length) {
        dx = direction * u * Math.min(w * 0.06, 77)
        dy = u * (i === 0 ? 47 : 88) - tail * (i === 0 ? 21 : 44)
        tilt = direction * ((i === 0 ? 0.38 : 0.72) + u * 4 - tail * 1.4)
      } else if (item === sheet) {
        dx = u * 38
        dy = u * 42 - tail * 20
        tilt = 0.45 + u * 3.6 - tail * 0.9
      } else {
        // Full-width skill sheets need only a small tilt to clear each other and the pen.
        const margin = Math.max(0, Math.min(b.x, w - b.x - b.w))
        dx = u * direction * Math.min(47, margin * 0.26)
        dy = u * 16 - tail * 4
        tilt = direction * (0.24 + u * 0.74)
      }
      item.style.transform =
        'translate3d(' + round(dx) + 'px,' + round(dy) + 'px,0) rotate(' + round(tilt) + 'deg)'
    })
  }

  // Trace the typeset name once at load. No handwriting or user-supplied signature is stored.
  // The ink's vertical midpoint guides the nib as the text is revealed from left to right.
  let baseline: number[] = []
  function traceName() {
    const pad = document.createElement('canvas')
    const ctx = pad.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    const face = '550 84px "Dancing Script"'
    ctx.font = face
    pad.width = Math.ceil(ctx.measureText(name.textContent ?? '').width) + 14
    pad.height = 113
    ctx.font = face
    ctx.fillText(name.textContent ?? '', 7, 80)
    const pixels = ctx.getImageData(0, 0, pad.width, pad.height).data
    const values: number[] = []
    for (let x = 0; x < pad.width; x++) {
      let sum = 0,
        mass = 0
      for (let row = 0; row < pad.height; row++) {
        const a = pixels[(row * pad.width + x) * 4 + 3]
        sum += row * a
        mass += a
      }
      values.push(mass ? sum / mass / pad.height : 0.61)
    }
    baseline = values.map((_, i) =>
      values.slice(Math.max(0, i - 3), i + 4).reduce((a, b, _, all) => a + b / all.length, 0),
    )
    lastY = -1
    if (active) draw()
  }
  document.fonts.load('550 84px "Dancing Script"').then(traceName)

  function atCenter(x: number, y: number, len: number, angle: number): PenPose {
    return [x - (Math.sin(rad(angle)) * len) / 2, y + (Math.cos(rad(angle)) * len) / 2, len, angle]
  }
  function writingInstrument(y: number, opening: number, metrics: DeskMetrics) {
    const { sig, end, room, gutter } = metrics
    const free = (w - 2 * size) / 2
    const restY = (h + size * 1.28) / 2
    const wideSpace = h - restY > 150
    let onCover, open
    if (single && wideSpace) {
      const l = Math.min(w * 0.49, h * 0.3)
      onCover = atCenter(0.6 * w, h * 0.82, l, 75)
      open = atCenter(0.54 * w, restY + (h - restY - 54) * 0.52, l, 82)
    } else if (single) {
      onCover = atCenter(w * 0.962, 0.55 * h, h * 0.25, 8)
      open = atCenter(w * 1.035, h * 0.57, h * 0.26, 4)
    } else {
      const l = closed * 0.765
      const x = Math.min(w / 2 + closed * 0.839, w - l * 0.184)
      onCover = atCenter(x, 0.5 * h + closed * 0.04, l, 14)
      const a = clip((free / size) * 36, 5, 24)
      const len = Math.min(size * 0.746, h * 0.48)
      const maxX = w - (Math.sin(rad(a)) * len) / 2 - len * 0.038 - 10
      const openX = Math.min(w / 2 + size + Math.min(free * 0.71, size * 0.305), maxX)
      open = atCenter(openX, h * 0.5 + size * 0.08, len, a)
    }
    let loc = mix(onCover, open, opening)
    const t = clip((y - leaveAt) / h)
    const journey = (y - workAt) / h
    const reach = clip(gutter * 1.99, 133, 359)
    const inkStart = room * 0.9,
      finishing = Math.min(65, room * 0.19)
    const approach = clip((inkStart + Math.min(246, h * 0.32) - (end - y)) / Math.min(246, h * 0.32))
    const ink = clip((inkStart - (end - y)) / Math.max(1, inkStart - finishing))
    const finish = ease((finishing - (end - y)) / finishing)
    const marginPose = atCenter(
      w - gutter * (phone ? 0.43 : 0.5),
      h * (0.51 + 0.127 * Math.sin(journey * 2.7 + 0.5)),
      reach,
      (phone ? 2 : 8) + (phone ? 4 : 12) * Math.cos(journey * 2.05),
    )
    loc = mix(loc, marginPose, ease(t * (single ? 1.85 : 1.32)))
    const idx = ink * Math.max(0, baseline.length - 1)
    const mark = lerp(baseline[Math.floor(idx)] ?? 0.56, baseline[Math.ceil(idx)] ?? 0.56, idx % 1)
    const startX = sig.x + sig.w * ink,
      startY = sig.y + sig.h * mark - y
    const lengthWriting = clip(w * 0.2, 124, 248)
    // Sweep down the right margin first so the barrel clears the email and résumé.
    const reachAcross = ease((approach - 0.38) / 0.62)
    loc = [
      lerp(loc[0], startX, reachAcross),
      lerp(loc[1], startY, ease(approach / 0.56)),
      lerp(loc[2], lengthWriting, ease(approach)),
      lerp(loc[3], 80 + Math.sin(ink * 6.28) * 2, ease((approach - 0.3) / 0.66)),
    ]
    const signed = atCenter(
      w - gutter * (phone ? 1.2 : 0.54),
      sig.y - y - (phone ? 4 : 74),
      lengthWriting,
      phone ? 13 : 17,
    )
    loc = mix(loc, signed, finish)
    loc[1] -= Math.sin(finish * Math.PI) * 10
    // Park the pen beside the card while someone is composing, even when a
    // mobile keyboard or validation message changes the remaining scroll.
    // Done returns focus to the section. Leave the pen where it rested during the flip.
    const resting = document.activeElement === contact && pen.classList.contains('parked')
    const composing =
      y > end - h * 0.69 &&
      (resting || composer.contains(document.activeElement) || contact.matches('.is-away,.is-sending'))
    pen.classList.toggle('parked', composing)
    if (composing)
      loc = atCenter(w - gutter * (phone ? 0.48 : 0.54), h * 0.63, lengthWriting, phone ? 4 : 17)
    const [px, py, len, angle] = loc
    name.style.clipPath =
      composing || ink === 1 ? 'none' : 'inset(0 ' + round((1 - ink) * 100) + '% 0 0)'
    const nib = composing ? 1 : ease(approach)
    pen.style.setProperty('--nib', decimal(nib))
    pen.style.transform =
      'translate3d(' +
      round(px) +
      'px,' +
      round(py) +
      'px,0) rotate(' +
      round(angle) +
      'deg) scale(' +
      round(len / 410) +
      ') translate(-2.25em,' +
      round(-82 - 4.1 * nib) +
      'em)'
  }

  function draw() {
    pending = 0
    if (!active || !metrics) return
    const y = Math.max(0, scrollY)
    if (y === lastY) return
    const old = lastY
    lastY = y
    const glass = still ? 1 : ease((y - leaveAt) / (0.16 * h))
    ceiling.style.opacity = decimal(glass)
    if (still) return
    let opening = 1
    if (y <= workAt || old <= workAt) opening = pose(Math.min(workAt, y))
    writingInstrument(y, opening, metrics)
    if (y >= leaveAt || old >= leaveAt || old < 0) paperMotion(y, metrics.papers)
    const lightAngle = round(
      (1 - Math.cos(clip((y - leaveAt) / (metrics.end - leaveAt)) * Math.PI)) * 2.5,
    )
    meter.style.transform = light.style.transform = 'translateY(' + lightAngle + '%)'
  }

  function setMode(on: boolean) {
    active = on
    root.classList.toggle('cinematic', active)
    root.classList.toggle('still', active && reduced.matches)
    cinema.hidden = !active
    theme.content = active ? '#d9d8d4' : '#faf8f3'
    if (on) {
      measure(false)
    } else {
      for (const item of props) item.style.transform = ''
      metrics = null
    }
  }
  function repositionPen() {
    if (active && !still) {
      lastY = -1
      draw()
    }
  }
  window.addEventListener(
    'scroll',
    () => {
      if (active && !pending) pending = requestAnimationFrame(draw)
    },
    { passive: true },
  )
  window.addEventListener('resize', () => {
    if (
      !active ||
      (root.clientWidth === w &&
        matchMedia('(pointer:coarse)').matches &&
        Math.abs(innerHeight - h) < 146)
    )
      return
    measure(true)
  })
  const watcher = new ResizeObserver(() => {
    if (active) {
      record()
      draw()
    }
  })
  watcher.observe(site)
  watcher.observe($('.letter'))
  reduced.addEventListener('change', () => {
    if (active) measure(true)
  })

  return {
    get active() {
      return active
    },
    get single() {
      return single
    },
    get still() {
      return still
    },
    get step() {
      return step
    },
    get openAt() {
      return openAt
    },
    get aboutAt() {
      return aboutAt
    },
    get workAt() {
      return workAt
    },
    setMode,
    measure,
    record,
    draw,
    repositionPen,
  }
}
