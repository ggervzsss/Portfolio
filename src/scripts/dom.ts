export const root = document.documentElement
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

/** These selectors are part of the page markup, so a missing element indicates a template error. */
export function $<T extends Element = HTMLElement>(selector: string, parent: ParentNode = document): T {
  const element = parent.querySelector<T>(selector)
  if (!element) throw new Error('Missing portfolio element ' + selector)
  return element
}

export function list<T extends Element = HTMLElement>(selector: string) {
  return Array.from(document.querySelectorAll<T>(selector))
}

// Read layout coordinates without the scroll transforms applied to the desk.
export function position(el: HTMLElement) {
  let x = 0,
    y = 0
  for (let n: Element | null = el; n instanceof HTMLElement; n = n.offsetParent) {
    x += n.offsetLeft
    y += n.offsetTop
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

export function jump(top: number, animate = true) {
  window.scrollTo({ top, behavior: animate && !reduced.matches ? 'smooth' : 'instant' })
}
