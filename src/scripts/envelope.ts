import { root } from './dom'
import { clip, ease, lerp, round, decimal } from './motion'

export interface EnvelopeLayer {
  layer: HTMLDivElement
  frame: (elapsedMs: number) => void
}

export const foldEnd = 3780
export const liftOffEnd = 930
export const slideEnd = 900
const px = (value: number) => round(value) + 'px'
function piece(parent: HTMLElement, css: string, styles: Partial<CSSStyleDeclaration> = {}) {
  const el = document.createElement('div')
  el.className = css
  Object.assign(el.style, styles)
  parent.append(el)
  return el
}

// Bind the animation to the existing form and confirmation. The real form
// stays mounted to retain its accessible draft and the document's height.
export function createEnvelope(
  contact: HTMLElement,
  letter: HTMLElement,
  receipt: HTMLElement,
  face: HTMLElement,
) {
  function paperLayer(distance: number) {
    const layer = piece(contact, 'air-layer', { perspective: px(distance) })
    layer.setAttribute('aria-hidden', 'true')
    layer.inert = true
    if (typeof layer.showPopover === 'function') {
      layer.setAttribute('popover', 'manual')
      layer.showPopover()
    }
    return layer
  }
  // Keep one live confirmation. It is the back of the rotating envelope,
  // the accessible controls at rest and the face that takes off on dismissal.
  function attachFace(parent: HTMLElement, box: DOMRect, x: number, y: number) {
    const panel = piece(parent, 'air-message', {
      width: px(box.width),
      height: px(box.height),
      left: px(x),
      top: px(y),
    })
    panel.append(face)
    return panel
  }
  function receiptScroll(box: DOMRect) {
    const ceiling = clip(innerHeight - box.height - 12, 60, 88)
    if (box.top >= ceiling - 3 && box.bottom <= innerHeight - 12) return 0
    const top = Math.max(ceiling, (innerHeight - box.height) / 2)
    return clip(box.top - top, -scrollY, Math.max(0, root.scrollHeight - innerHeight - scrollY))
  }
  function makeFold(): EnvelopeLayer {
    const rect = letter.getBoundingClientRect()
    const vw = root.clientWidth,
      vh = innerHeight
    const portrait = rect.height > rect.width
    // Work in paper coordinates. On phones the first two creases are horizontal.
    const length = Math.max(rect.width, rect.height),
      depth = Math.min(rect.width, rect.height)
    const width = clip((portrait ? 0.69 : 0.65) * depth, length * 0.34, length * 0.5)
    const side = (length - width) / 2
    const height = clip(width / 1.56, depth * 0.4, depth * 0.45)
    const upper = (depth - height) * 0.535,
      lower = depth - height - upper
    const layer = paperLayer(Math.max(1100, length * 2.4))
    const bounds = {
      width: px(length),
      height: px(depth),
      marginLeft: px(-length / 2),
      marginTop: px(-depth / 2),
    }
    const shadow = piece(layer, 'air-shadow', bounds),
      plane = piece(layer, 'air-sheet', bounds)
    const silhouette = piece(shadow, 'air-silhouette')
    const spread = piece(plane, 'air-packet')
    function printedFace(x: number, w: number, pivot: 'center' | 'left' | 'right') {
      const panel = piece(spread, 'air-side', {
        left: px(x),
        width: px(w),
        transformOrigin: pivot + ' center',
      })
      const window = piece(panel, 'air-print')
      // All three windows show the same layout, including live field values,
      // a resized textarea and its scroll position. No raster capture or upload.
      const copy = letter.cloneNode(true) as HTMLElement
      copy.removeAttribute('inert')
      const idMap = new Map<string, string>()
      for (const n of copy.querySelectorAll('[id]')) {
        const key = n.id
        n.id = 'air-' + pivot + '-' + key
        idMap.set(key, n.id)
      }
      for (const n of copy.querySelectorAll('[href^="#"],[mask],[fill^="url("]')) {
        for (const attr of ['href', 'mask', 'fill']) {
          const value = n.getAttribute(attr)
          if (value)
            n.setAttribute(
              attr,
              value.replace(/#([\w-]+)/g, (m: string, k: string) =>
                idMap.has(k) ? '#' + idMap.get(k) : m,
              ),
            )
        }
      }
      Object.assign(copy.style, {
        width: px(rect.width),
        height: px(rect.height),
        left: px((length - rect.width) / 2 - x),
        top: px((depth - rect.height) / 2),
        transform: portrait ? 'rotate(90deg)' : 'none',
      })
      window.append(copy)
      const sources = letter.querySelectorAll<HTMLElement>('input,textarea,.draft-body')
      copy.querySelectorAll<HTMLElement>('input,textarea,.draft-body').forEach((n, i) => {
        const src = sources[i]
        if (
          (n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement) &&
          (src instanceof HTMLInputElement || src instanceof HTMLTextAreaElement)
        )
          n.value = src.value
        n.style.height = px(src.getBoundingClientRect().height)
        n.scrollTop = src.scrollTop
        n.scrollLeft = src.scrollLeft
      })
      const shade = piece(window, 'air-shade')
      return { panel, shade }
    }
    function sidePanel(x: number, pivot: 'left' | 'right') {
      const { panel, shade } = printedFace(x, side, pivot)
      const stock = piece(panel, 'air-stock')
      return { panel, shade, reverse: piece(stock, 'air-shade') }
    }
    const middle = printedFace(side, width, 'center').panel
    const left = sidePanel(0, 'right'),
      right = sidePanel(length - side, 'left')
    const underLeft = piece(middle, 'air-shade', {
      background: 'linear-gradient(to right,#1a2b42a1,transparent 82%)',
    })
    const underRight = piece(middle, 'air-shade', {
      background: 'linear-gradient(to left,#1a2b42a1,transparent 82%)',
    })

    // Once both ends lie flat, the white reverse of the packet is split into
    // a middle panel and two flaps. Each outer corner turns about its diagonal.
    const packet = piece(plane, 'air-packet', { left: px(side), width: px(width) })
    const seamAt = width - side
    const body = piece(packet, 'air-base', { top: px(upper - 0.5), height: px(height + 1) })
    const seam = { left: px(seamAt) }
    const overlap = piece(body, 'air-seam', seam)
    const lowerShade = piece(body, 'air-shade', {
      background: 'linear-gradient(to top,#10223a91,transparent 70%)',
    })
    const upperShade = piece(body, 'air-shade', {
      background: 'linear-gradient(#10223a91,transparent 70%)',
    })
    function lid(top: boolean) {
      const size = top ? upper : lower
      const cut = Math.min(width * 0.477, size)
      const d = px(cut)
      const sy = top ? -1 : 1
      const face = piece(packet, top ? 'air-lid air-crown' : 'air-lid air-belly', {
        top: top ? '0' : px(depth - size),
        height: px(size),
        transformOrigin: top ? '50% 100%' : '50% 0%',
      })
      const clipTop =
        'polygon(0 ' + d + ',' + d + ' 0,calc(100% - ' + d + ') 0,100% ' + d + ',100% 100%,0 100%)'
      const clipBottom =
        'polygon(0 0,100% 0,100% calc(100% - ' +
        d +
        '),calc(100% - ' +
        d +
        ') 100%,' +
        d +
        ' 100%,0 calc(100% - ' +
        d +
        '))'
      const inner = piece(face, 'air-inner', { clipPath: top ? clipTop : clipBottom })
      piece(inner, 'air-seam', seam)
      const lining = piece(inner, 'air-shade')
      const back = piece(face, 'air-fold-back')
      const outer = piece(back, 'air-face', { clipPath: top ? clipBottom : clipTop })
      const reverse = piece(outer, 'air-shade')
      const corner = [-1, 1].map((sx) => {
        const x = sx < 0 ? '0' : '100%',
          y = top ? '0' : '100%'
        const across = sx < 0 ? '100%' : '0',
          end = top ? '100%' : '0'
        const triangle = (a: string, b: string) =>
          'polygon(' + a + ' ' + y + ',' + b + ' ' + y + ',' + a + ' ' + end + ')'
        const turn = piece(face, 'air-turn', {
          left: sx < 0 ? '0' : px(width - cut),
          top: top ? '0' : px(size - cut),
          width: d,
          height: d,
        })
        const front = piece(turn, 'air-tuck', { clipPath: triangle(x, across) })
        const underside = piece(turn, 'air-tuck air-tuck-back', { clipPath: triangle(across, x) })
        const shade = piece(front, 'air-shade')
        const behind = piece(underside, 'air-shade')
        return { turn, shade, behind, sx }
      })
      return { face, lining, reverse, corner, sy, cut }
    }
    const bottom = lid(false),
      top = lid(true)
    const wax = piece(packet, 'air-wax', {
      fontSize: px(width * 0.328),
      left: '50%',
      top: px(upper * 2 - 2),
    })
    const monogram = document.createElement('span')
    monogram.textContent = contact.dataset.initials ?? ''
    wax.append(monogram, document.createElement('i'))

    // The hinge sits halfway between the two horizontal folds. The two
    // faces share their width, pivot and projection as the edge passes us.
    receipt.inert = true
    receipt.hidden = false
    const box = face.getBoundingClientRect()
    receipt.hidden = true
    const goalX = box.left + (box.width - vw) / 2
    const goalY = box.top + (box.height - vh) / 2 - receiptScroll(box)
    const axis = upper + height / 2
    const reverse = attachFace(plane, box, (length - box.width) / 2, axis - box.height / 2)
    reverse.classList.add('air-reverse')
    const edge = piece(plane, 'air-edge')
    function turnOver(ms: number) {
      const turn = ease((ms - 2790) / 915)
      const land = ease((ms - 2760) / (foldEnd - 2760))
      const arch = Math.sin(Math.PI * turn)
      const pitch = 2 + 178 * turn
      const back = pitch >= 90
      const faceW = back ? box.width : width,
        faceH = back ? box.height : height
      const span = lerp(envelopeSize * width, box.width, land)
      const scale = span / faceW
      const x = goalX * land - arch * margin * 14
      const y =
        lerp(-9 + Math.sin(2760 * 0.0037) * 5 + (axis - depth / 2) * envelopeSize, goalY, land) -
        arch * Math.min(39, vh * 0.044)
      const roll = -3 * (1 - land) - arch * 5
      const yaw = land - 1 + arch * 8
      const rise = arch * Math.min(80, vw * 0.075)
      packet.hidden = back
      reverse.hidden = !back
      edge.hidden = false
      // Turn the whole folded sheet; never mirror the printed type.
      plane.style.transform =
        'translate3d(' +
        px(x) +
        ',' +
        px(y) +
        ',' +
        px(rise) +
        ') rotateZ(' +
        round(roll) +
        'deg) rotateY(' +
        round(yaw) +
        'deg) rotateX(' +
        round(pitch) +
        'deg) scale3d(' +
        [scale, scale, scale].map(round) +
        ') translateY(' +
        px(depth / 2 - axis) +
        ')'
      edge.style.transform =
        'translate3d(' +
        px((length - faceW) / 2) +
        ',' +
        px(axis + faceH / 2 - 1) +
        ',0) rotateX(-90deg)'
      edge.style.width = px(faceW)
      edge.style.opacity = decimal(arch)
      if (back) {
        reverse.style.setProperty('--shade', decimal(arch * 0.26))
        const stamp = ease((ms - 3410) / 310)
        reverse.style.setProperty('--stamp-opacity', decimal(ease((ms - 3410) / 160)))
        reverse.style.setProperty(
          '--stamp-pose',
          'rotate(' +
            round(8 + (1 - stamp) * 10) +
            'deg) scale(' +
            round(1 + 0.38 * (1 - stamp) - 0.095 * Math.sin(Math.PI * stamp)) +
            ')',
        )
      }
      const projected = Math.max(0.095, Math.abs(Math.cos((pitch * Math.PI) / 180)))
      shadow.style.transform =
        'translate3d(' +
        px(x + 10 + arch * 14) +
        ',' +
        px(y + 23 + arch * 42) +
        ',0) rotate(' +
        round(roll) +
        'deg) scale(' +
        round(span / length) +
        ',' +
        round((projected * scale * faceH) / depth) +
        ')'
      shadow.style.opacity = decimal((0.36 - arch * 0.095) * (1 - ease((ms - 3350) / 390)))
      silhouette.style.clipPath = 'none'
    }
    edge.hidden = reverse.hidden = true

    function wing(part: ReturnType<typeof sidePanel>, p: number, sign: 1 | -1, occlusion: HTMLElement) {
      const rise = Math.sin(p * Math.PI)
      part.panel.style.transform =
        'translateZ(' + px(p * (sign === 1 ? 1 : 2)) + ') rotateY(' + round(sign * 180 * p) + 'deg)'
      part.shade.style.opacity = decimal(0.35 * rise)
      part.reverse.style.opacity = decimal(0.29 * rise)
      occlusion.style.opacity = decimal(0.62 * rise)
    }
    function crease(part: ReturnType<typeof lid>, p: number, c: number) {
      const rise = Math.sin(p * Math.PI),
        sign = part.sy
      part.face.style.transform =
        'translateZ(' + px(p * (sign === 1 ? 1.5 : 3.4)) + ') rotateX(' + round(sign * p * 180) + 'deg)'
      part.lining.style.opacity = decimal(rise * 0.35)
      part.reverse.style.opacity = decimal(rise * (sign === 1 ? 0.21 : 0.36))
      for (const { turn, shade, behind, sx } of part.corner) {
        // The diagonal bisects a right angle. A half turn reflects the
        // corner into the paper and leaves a clean trapezoid for the lid.
        turn.style.transform =
          'translateZ(' +
          px(c * 0.55) +
          ') rotate3d(' +
          sign +
          ',' +
          -sx +
          ',0,' +
          round(c * 180) +
          'deg)'
        shade.style.opacity = decimal(0.38 * Math.sin(c * Math.PI))
        behind.style.opacity = decimal(0.28 * Math.sin(c * Math.PI) + 0.08 * rise)
      }
    }

    const fit = portrait
      ? Math.min(1, (vw * 0.75) / depth, (vh * 0.8) / length)
      : Math.min(1, (vw * 0.82) / length, (vh * 0.76) / depth)
    const midSize = Math.min(1.09, (vw * 0.805) / Math.hypot(width, depth), (vh * 0.77) / depth)
    const envelopeSize =
      Math.min(525, vw * (portrait ? 0.716 : 0.42), (vh * 0.48 * width) / height) / width
    const x0 = rect.left + rect.width / 2 - vw / 2,
      y0 = rect.top + rect.height / 2 - vh / 2
    const hand = portrait ? -90 : 0
    const margin = Math.min(1, vw / 850)
    let sealed = false
    function frame(ms: number) {
      if (sealed) {
        turnOver(ms)
        return
      }
      const step = (from: number, to: number) => ease((ms - from) / (to - from))
      const lift = step(0, 360),
        rotate = step(920, 1870),
        zoom = step(1540, 2440)
      const l = step(245, 882),
        r = step(576, 1140),
        folded = r === 1
      const lowCut = step(1150, 1635),
        highCut = step(1210, 1695)
      const low = step(1570, 2080),
        high = step(1870, 2410)
      const sealing = step(2405, 2610)
      const press = Math.sin(Math.PI * step(2570, 2760))
      const pitch = lift * (6 - 10 * rotate + 6 * zoom)
      const yaw = (r - l) * 8 + 6 * rotate - 7 * zoom
      const angle = hand - lift * 3 + rotate * (7 - hand) - zoom * 10
      const scale =
        (lerp(1, fit, lift) + (midSize - fit) * rotate + (envelopeSize - midSize) * zoom) *
        (1 - 0.037 * press)
      const x = (1 - lift) * x0 + margin * (-12 * lift + 20 * rotate - 8 * zoom)
      const y = (1 - lift) * y0 + lift * (-9 + Math.sin(ms * 0.0037) * 5) + press * 4
      plane.style.transform =
        'translate3d(' +
        px(x) +
        ',' +
        px(y) +
        ',0) rotateZ(' +
        round(angle) +
        'deg) rotateX(' +
        round(pitch) +
        'deg) rotateY(' +
        round(yaw) +
        'deg) scale3d(' +
        [scale, scale, scale].map(round) +
        ')'
      spread.hidden = folded
      packet.hidden = !folded
      if (!folded) {
        wing(left, l, 1, underLeft)
        wing(right, r, -1, underRight)
      } else {
        crease(bottom, low, lowCut)
        crease(top, high, highCut)
        overlap.style.opacity = decimal(1 - 0.97 * low)
        lowerShade.style.opacity = decimal(Math.sin(low * Math.PI) * 0.63)
        upperShade.style.opacity = decimal(Math.sin(high * Math.PI) * 0.74)
        wax.style.opacity = decimal(step(2405, 2505))
        wax.style.transform =
          'translate3d(-50%,-50%,' +
          px(5 + (1 - sealing) * 90) +
          ') rotate(' +
          round(19 * (1 - sealing) - 3) +
          'deg) scale(' +
          round(0.5 + (1 - sealing) * 0.36 - press * 0.05) +
          ')'
      }
      if (ms >= 2760) {
        sealed = true
        turnOver(ms)
        return
      }
      // Cast onto the table from the footprint that remains as each edge turns.
      const eaten = (p: number) => 1 - Math.max(0, Math.cos(p * Math.PI))
      const leftLoss = side * eaten(l),
        rightLoss = side * eaten(r)
      const topLoss = upper * eaten(high),
        bottomLoss = lower * eaten(low)
      const sx = (scale * (length - leftLoss - rightLoss)) / length
      const sy = (scale * (depth - topLoss - bottomLoss)) / depth
      // Cut away the diagonal corners until the flap hinges pass vertical.
      if (folded) {
        const projected = depth - topLoss - bottomLoss
        const pct = (n: number) => round(100 * n) + '%'
        const t = top.cut * eaten(highCut),
          b = bottom.cut * eaten(lowCut)
        const ty = pct((t * (1 - eaten(high))) / projected)
        const by = pct(1 - (b * (1 - eaten(low))) / projected)
        const points = [
          pct(t / width) + ' 0',
          pct(1 - t / width) + ' 0',
          '100% ' + ty,
          '100% ' + by,
          pct(1 - b / width) + ' 100%',
          pct(b / width) + ' 100%',
          '0 ' + by,
          '0 ' + ty,
        ]
        silhouette.style.clipPath = 'polygon(' + points.join(',') + ')'
      }
      shadow.style.opacity = decimal(0.16 + 0.2 * lift)
      shadow.style.transform =
        'translate3d(' +
        px(x + lift * 10) +
        ',' +
        px(y + lift * 23) +
        ',0) rotate(' +
        round(angle) +
        'deg) translate(' +
        px((leftLoss - rightLoss) * scale * 0.5) +
        ',' +
        px((topLoss - bottomLoss) * scale * 0.5) +
        ') scale(' +
        round(sx) +
        ',' +
        round(sy) +
        ')'
    }
    return { layer, frame }
  }

  // This motion is only started by one of the two confirmation buttons.
  function makeDeparture(): EnvelopeLayer {
    const box = face.getBoundingClientRect()
    const vw = root.clientWidth,
      vh = innerHeight
    const layer = paperLayer(Math.max(1100, box.width * 2.85))
    const shadow = piece(layer, 'air-cast', {
      left: px(box.left),
      top: px(box.top),
      width: px(box.width),
      height: px(box.height),
    })
    const outgoing = attachFace(layer, box, box.left, box.top)
    receipt.hidden = true
    function frame(ms: number) {
      const windup = ease(ms / 290)
      const t = clip((ms - 230) / (liftOffEnd - 230))
      const travel = t * t,
        bank = Math.sin(t * Math.PI)
      const dx =
        -Math.min(38, vw * 0.05) * windup + travel * (vw - box.left + box.width * 0.7) - bank * vw * 0.03
      const dy = 22 * windup - travel * (box.bottom + box.height * 0.49) - bank * vh * 0.09
      const angle = windup * 5 - bank * 20 + travel * 3
      const scale = 1 - 0.035 * windup + 0.07 * bank - 0.19 * travel
      outgoing.style.transform =
        'translate3d(' +
        px(dx) +
        ',' +
        px(dy) +
        ',' +
        px(bank * 74) +
        ') rotateZ(' +
        round(angle) +
        'deg) rotateX(' +
        round(-5 * windup + bank * 29) +
        'deg) rotateY(' +
        round(bank * 21) +
        'deg) scale(' +
        round(scale) +
        ')'
      shadow.style.opacity = decimal((0.28 - 0.09 * bank) * windup * (1 - ease((t - 0.18) / 0.68)))
      shadow.style.transform =
        'translate3d(' +
        px(dx + windup * 10 - t * vw * 0.135) +
        ',' +
        px(dy + windup * 22 + bank * 52 + t * vh * 0.12) +
        ',0) rotate(' +
        round(angle) +
        'deg) scale(' +
        round(scale) +
        ')'
    }
    frame(0)
    return { layer, frame }
  }

  function slidePaper(folderView: boolean) {
    const sheet = letter.getBoundingClientRect()
    const travel = sheet.right + sheet.height * 0.06 + 44
    const drift = Math.min(sheet.width * 0.056, 49)
    const nudge = Math.min(sheet.width * 0.014, 11)
    return {
      frame(progress: number) {
        // A brief pause after takeoff, a glide, then a gentle stop.
        const glide = clip((progress - 0.085) / 0.69)
        const remaining = (1 - glide) ** 2 * (1 + 0.78 * glide)
        const settle = 1 - ease((progress - 0.775) / 0.225)
        const over = (1 - remaining) * settle
        const lag = Math.sin(glide * Math.PI) * nudge
        if (!folderView) contact.style.setProperty('--page-shadow', decimal(settle))
        contact.style.setProperty('--page-x', round(-travel * remaining + nudge * over) + 'px')
        contact.style.setProperty('--page-y', round(drift * remaining - 3 * over) + 'px')
        contact.style.setProperty('--page-turn', round(-5.2 * remaining + 0.48 * over) + 'deg')
        contact.style.setProperty('--page-lag', round(lag) + 'px')
      },
      remove() {
        for (const key of ['--page-x', '--page-y', '--page-turn', '--page-lag', '--page-shadow'])
          contact.style.removeProperty(key)
      },
    }
  }

  return { makeFold, makeDeparture, slidePaper, receiptScroll }
}
