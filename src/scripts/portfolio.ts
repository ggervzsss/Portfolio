import { enableGallery } from './gallery'
import { $, list, root, jump, position } from './dom'
import { createDesk } from './desk'
import { setupContact } from './contact'

const desk = createDesk()
const finishLetter = setupContact(desk)
enableGallery()

// Each example remains a native disclosure even when scripting is disabled.
const examples = $('#toggle-examples')
const groups = list<HTMLDetailsElement>('.skill')
const allOpen = () => groups.every((group) => group.open)
function syncExamples() {
  $('span', examples).textContent = allOpen() ? 'Hide examples' : 'Show examples'
}
examples.onclick = () => {
  const expand = !allOpen()
  for (const group of groups) group.open = expand
}
for (const group of groups) group.addEventListener('toggle', syncExamples)
syncExamples()
examples.hidden = false

const toolbar = $('.tools')
const launch = $('#launch'),
  mode = $('#mode'),
  cover = $('#lid'),
  cue = $('.cue'),
  back = $('.prev')
const menu = $('.hamburger'),
  nav = $('#links'),
  toast = $('.toast')
const index = $('#index'),
  indexKey = $('#index-key')
const sections = ['work', 'career', 'skills', 'education', 'contact']
function menuState(expanded: boolean) {
  menu.setAttribute('aria-expanded', String(expanded))
  nav.classList.toggle('expanded', expanded)
}
function indexState(expanded: boolean) {
  indexKey.setAttribute('aria-expanded', String(expanded))
  $<SVGUseElement>('#index-key use').setAttribute('href', expanded ? '#x' : '#menu')
  index.hidden = !expanded
  if (expanded) {
    const section = locationPart().id
    const current = section === 'about' ? 'background' : section
    for (const item of list<HTMLAnchorElement>('#index a')) {
      if (item.hash === '#' + current) item.setAttribute('aria-current', 'location')
      else item.removeAttribute('aria-current')
    }
  }
}

function setMode(folder: boolean) {
  indexState(false)
  menuState(false)
  toast.hidden = true
  desk.setMode(folder)
}

interface ReadingPosition {
  id: string
  bottom?: boolean
  part?: number
}
function locationPart(): ReadingPosition {
  const y = scrollY,
    h = innerHeight
  if (y < 1) return { id: 'cover' }
  if (y + h >= root.scrollHeight - 2) return { id: 'contact', bottom: true }
  let nearest = desk.active && y > desk.openAt * 0.55 ? 'about' : 'cover'
  for (const id of sections) {
    const el = $('#' + id)
    if (!el.offsetHeight) continue
    if (position(el).y <= y + 0.37 * h) nearest = id
  }
  const el = document.getElementById(nearest)
  const r = el && position(el)
  return { id: nearest, part: r ? (y - target(nearest)) / r.h : 0 }
}
function target(id: string) {
  if (!id || id === 'top' || id === 'cover') return 0
  if (id === 'about') return desk.active ? (desk.still ? 0 : desk.openAt) : 0
  if (id === 'background') return desk.active ? desk.aboutAt : 0
  if (id === 'work' && desk.active) return desk.workAt
  if (id === 'contact' && desk.active) {
    const top = position($('.letter')).y - toolbar.offsetTop - toolbar.offsetHeight - 32
    return Math.min(top, root.scrollHeight - innerHeight)
  }
  if (id === 'education' && desk.active) return desk.aboutAt
  const element = document.getElementById(id)
  return element ? position(element).y - (desk.active ? 98 : $('.site-head').offsetHeight + 16) : 0
}
function go(id: string, animate = true) {
  finishLetter()
  const el = document.getElementById(id)
  if (el && el.hasAttribute('tabindex')) el.focus({ preventScroll: true })
  else if (animate) (desk.active ? mode : launch).focus({ preventScroll: true })
  jump(target(id), animate)
}
function setAddress(on: boolean, id: string) {
  const suffix = id === 'work' ? ($('#work').classList.contains('screens-on') ? '/screens' : '/prints') : ''
  const fragment = (on ? 'folder' : 'reading') + (id && id !== 'cover' ? '/' + id : '') + suffix
  if (location.hash !== '#' + fragment) history.pushState(null, '', '#' + fragment)
}
function switchView() {
  finishLetter()
  const at = locationPart()
  const next = !desk.active
  if (at.id === 'education' && next) at.id = 'background'
  if (at.id === 'about' && !next) at.id = 'cover'
  setAddress(next, at.id)
  setMode(next)
  let to = target(at.id)
  const el = document.getElementById(at.id)
  if (at.bottom) to = desk.active ? target('contact') : root.scrollHeight
  else if (el && at.part !== undefined && at.part > 0 && at.part < 1 && at.id !== 'education') {
    const b = position(el)
    to += b.h * at.part
  }
  jump(to, false)
  if (desk.active) desk.draw()
  const button = desk.active ? mode : launch
  button.focus({ preventScroll: true })
}
function syncMode() {
  const [key, part] = location.hash.slice(1).split('/')
  const on = key !== 'reading'
  const id = part || (key === 'case' || key === 'folder' || key === 'reading' ? 'cover' : key)
  if (desk.active !== on) setMode(on)
  go(id, false)
  if (desk.active) desk.draw()
}
launch.onclick = mode.onclick = switchView
$('.home').onclick = () => {
  finishLetter()
  setAddress(true, 'cover')
  jump(0)
}
cover.onclick = () => jump(desk.openAt)
cue.onclick = () =>
  desk.step === 0 ? jump(desk.openAt) : desk.step === 1 ? jump(desk.aboutAt) : go('work')
back.onclick = () => jump(desk.step === 2 && desk.single ? desk.openAt : 0)
$('.skip-work').onclick = () => go('work')
for (const swatch of list('.swatch')) {
  swatch.onclick = () => {
    root.dataset.color = swatch.dataset.tone ?? 'navy'
    for (const s of list('.swatch')) s.setAttribute('aria-pressed', String(s === swatch))
  }
}
menu.onclick = (event) => {
  const expand = !nav.classList.contains('expanded')
  menuState(expand)
  if (expand && event.detail === 0) $('.links a').focus({ preventScroll: true })
}
indexKey.onclick = (event) => {
  const expand = Boolean(index.hidden)
  indexState(expand)
  if (expand && event.detail === 0) $('#index a').focus({ preventScroll: true })
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (!index.hidden) {
    indexState(false)
    indexKey.focus({ preventScroll: true })
  }
  if (nav.classList.contains('expanded')) {
    menuState(false)
    menu.focus({ preventScroll: true })
  }
})
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return
  if (!e.target.closest('.hamburger')) menuState(false)
  if (!e.target.closest('#index-key')) indexState(false)
  const link = e.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
  e.preventDefault()
  const id = link.hash === '#top' ? 'cover' : link.hash.slice(1)
  setAddress(desk.active, id)
  go(id, id !== 'contact')
})
document.addEventListener('focusin', (e) => {
  if (!(e.target instanceof Element)) return
  if (!e.target.closest('.site-head')) menuState(false)
  if (!e.target.closest('.tools')) indexState(false)
})
window.addEventListener('popstate', syncMode)
window.addEventListener('hashchange', syncMode)
root.classList.add('enhanced')
root.classList.remove('arriving')
$('#launch span').textContent = 'Folder view'
launch.hidden = menu.hidden = false
history.scrollRestoration = 'manual'
syncMode()
document.fonts.ready.then(() => {
  if (desk.active) desk.measure(true)
  if (location.hash && scrollY < 1) syncMode()
})
