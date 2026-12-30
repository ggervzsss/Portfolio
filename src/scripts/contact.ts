import { $, list, reduced, root } from './dom'
import { clip } from './motion'
import { createEnvelope, foldEnd, liftOffEnd, slideEnd, type EnvelopeLayer } from './envelope'
import type { Desk } from './desk'

type Field = HTMLInputElement | HTMLTextAreaElement
type MessageAction = 'send' | 'done' | 'new'
interface Flight {
  cancel: () => void
  finish: (focus?: boolean) => void
}

export function setupContact(desk: Desk) {
  const toolbar = $('.tools'),
    toast = $('.toast')
  let toastID = 0
  const { repositionPen } = desk
  // Keep drafts in memory for this tab. Reloading clears the form.
  const composer = $('.composer'),
    form = $<HTMLFormElement>('#write'),
    result = $('.letter-result')
  const review = $('.review-note'),
    receipt = $('.letter-receipt')
  const sender = $<HTMLInputElement>('#sender-name'),
    reply = $<HTMLInputElement>('#sender-email'),
    note = $<HTMLTextAreaElement>('#message')
  const fields = [sender, reply, note]
  composer.hidden = false
  composer.addEventListener('focusin', repositionPen)
  composer.addEventListener('focusout', () => requestAnimationFrame(repositionPen))
  const fieldCeiling = () =>
    desk.active ? toolbar.offsetTop + toolbar.offsetHeight + 30 : $('.site-head').offsetHeight + 14
  const revealField = (el: Field) => {
    el.focus({ preventScroll: true })
    const rect = el.getBoundingClientRect()
    const ceiling = fieldCeiling()
    if (rect.top < ceiling || rect.bottom > innerHeight - 30)
      window.scrollBy({ top: rect.top - ceiling - 8, behavior: 'instant' })
  }
  function validateField(input: Field) {
    const value = input.value.trim()
    let reason = ''
    if (!value)
      reason =
        input === sender
          ? 'Enter your name.'
          : input === reply
            ? 'Add an email address for my reply.'
            : 'Write a message before continuing.'
    else if (input === reply && (!input.validity.valid || !/^\S+@[^\s@]+\.[^\s@]+$/.test(value)))
      reason = 'Enter a valid email address.'
    const field = input.closest('.field')
    if (!field) throw new Error('Field wrapper missing for ' + input.id)
    let error = field.querySelector<HTMLElement>('.field-error')
    if (reason) {
      if (!error) {
        error = document.createElement('div')
        error.className = 'field-error'
        error.id = input.id + '-error'
        field.append(error)
      }
      error.textContent = reason
      input.setAttribute('aria-invalid', 'true')
      input.setAttribute('aria-describedby', error.id)
      input.classList.add('invalid')
    } else {
      if (error) error.remove()
      input.removeAttribute('aria-invalid')
      input.removeAttribute('aria-describedby')
      input.classList.remove('invalid')
    }
    return !reason
  }
  for (const input of fields)
    input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid')) validateField(input)
      if (input === note)
        $('.letter-count').textContent =
          note.value.length >= 2700 ? 3000 - note.value.length + ' left' : ''
    })

  const contact = $('#contact'),
    letter = $('.letter', contact)
  const face = $('.receipt-copy', receipt)
  const { makeFold, makeDeparture, slidePaper, receiptScroll } = createEnvelope(
    contact,
    letter,
    receipt,
    face,
  )
  let flight: Flight | null = null

  function prepareEditor() {
    form.inert = false
    result.hidden = review.hidden = true
  }
  function restoreDesk(focus = false, field: Field = note) {
    flight?.cancel()
    receipt.hidden = true
    receipt.inert = false
    letter.inert = false
    contact.classList.remove('is-away')
    prepareEditor()
    if (desk.active) desk.record()
    if (focus) revealField(field)
    if (desk.active) desk.draw()
  }
  // Outbound progress is local to this prototype. No request or mail client
  // is involved. Connect the success state to the mail service before launch.
  function setSending(sending: boolean) {
    contact.classList.toggle('is-sending', sending)
    composer.setAttribute('aria-busy', String(sending))
    $('.send-status').textContent = sending ? 'Sending message…' : ''
    repositionPen()
  }
  function showReceipt(focus: boolean) {
    receipt.inert = false
    receipt.hidden = false
    if (!focus) return
    $('h3', face).focus({ preventScroll: true })
    const shift = receiptScroll(face.getBoundingClientRect())
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' })
  }
  function moveLetter(action: MessageAction) {
    if (flight) return
    const sending = action === 'send',
      writeAgain = action === 'new'
    const animate = !reduced.matches && CSS.supports('transform-style', 'preserve-3d')
    if (sending) {
      const firstName = sender.value.trim().split(/\s+/)[0]
      $('.recipient-name').textContent = firstName.length <= 24 ? ', ' + firstName : ''
      $('.reply-address').textContent = reply.value.trim()
      setSending(true)
    } else {
      receipt.inert = true
    }
    contact.focus({ preventScroll: true })
    letter.inert = true
    const delay = sending ? 450 : 0
    const duration = sending ? foldEnd : liftOffEnd + slideEnd
    const viewWidth = root.clientWidth
    let fromY = scrollY,
      raf = 0
    let start: number | undefined
    let rig: EnvelopeLayer | null = null
    let slide: ReturnType<typeof slidePaper> | undefined
    if (!sending && animate) rig = makeDeparture()

    function putDown() {
      if (!rig) return
      receipt.append(face)
      rig.layer.remove()
      rig = null
    }
    function resetPaper(position: boolean) {
      receipt.hidden = true
      form.reset()
      $('.recipient-name', face).textContent = ''
      $('.reply-address', face).textContent = ''
      note.style.removeProperty('height')
      startMessage('')
      prepareEditor()
      if (!position) return
      // Fit the fresh sheet below the toolbar before it starts sliding.
      const top = letter.getBoundingClientRect().top
      const field = sender.getBoundingClientRect()
      const ceiling = fieldCeiling()
      const shift = clip(
        Math.max(0, ceiling - top),
        ceiling - field.top,
        innerHeight - 32 - field.bottom,
      )
      if (Math.abs(shift) > 1) window.scrollBy({ top: -shift, behavior: 'instant' })
      fromY = scrollY
    }
    function remove() {
      cancelAnimationFrame(raf)
      putDown()
      slide?.remove()
      contact.classList.remove('is-folding', 'is-sliding')
      flight = null
      if (sending) setSending(false)
    }
    function finish(focus = document.activeElement === contact) {
      if (sending) contact.classList.add('is-away')
      remove()
      if (sending) {
        showReceipt(focus)
      } else {
        if (!slide) resetPaper(focus)
        restoreDesk(focus && writeAgain, sender)
      }
    }
    function advance(now: number) {
      if (Math.abs(scrollY - fromY) > 80 || Math.abs(root.clientWidth - viewWidth) > 8) {
        finish(false)
        return
      }
      start ??= now
      const elapsed = now - start - delay
      if (elapsed >= duration || (!animate && elapsed >= 0)) {
        finish()
        return
      }
      if (sending && elapsed >= 0) {
        if (!rig) {
          rig = makeFold()
          contact.classList.add('is-away', 'is-folding')
        }
        rig.frame(elapsed)
      } else if (!sending) {
        if (elapsed < liftOffEnd) {
          rig?.frame(elapsed)
        } else {
          if (!slide) {
            putDown()
            resetPaper(true)
            slide = slidePaper(desk.active)
            contact.classList.add('is-sliding')
          }
          slide.frame((elapsed - liftOffEnd) / slideEnd)
        }
      }
      raf = requestAnimationFrame(advance)
    }
    flight = { cancel: remove, finish }
    if (!sending && !animate) {
      finish()
      return
    }
    raf = requestAnimationFrame(advance)
  }
  // Clear the old preview when starting a new note or project inquiry.
  function startMessage(text: string) {
    note.value = text
    note.scrollTop = 0
    note.dispatchEvent(new Event('input'))
    $('.draft-body').textContent = ''
    $('.draft-from').textContent = ''
  }
  $('.new-note', receipt).onclick = () => moveLetter('new')
  $('.done-note', receipt).onclick = () => moveLetter('done')
  document.addEventListener('keydown', (e) => {
    if (flight && e.key === 'Escape') {
      e.preventDefault()
      flight.finish()
    }
  })
  reduced.addEventListener('change', () => flight?.finish())
  function showNote(mode: 'review' | 'edit' | 'send') {
    if (flight) return
    if (mode === 'edit') {
      restoreDesk(true)
      return
    }
    const invalid = fields.filter((input) => !validateField(input))
    if (invalid.length) {
      revealField(invalid[0])
      return
    }
    if (mode === 'send') {
      moveLetter('send')
      return
    }
    $('.draft-from').textContent = sender.value.trim() + ' · ' + reply.value.trim()
    $('.draft-body').textContent = note.value.trim()
    $('.draft-body').scrollTop = 0
    form.inert = true
    result.hidden = review.hidden = false
    if (desk.active) {
      desk.record()
      desk.draw()
    }
    $('h3', review).focus({ preventScroll: true })
    const rect = review.getBoundingClientRect()
    if (rect.top < 95 || rect.bottom > innerHeight - 18)
      window.scrollBy({
        top: rect.top - Math.max(98, (innerHeight - rect.height) / 2),
        behavior: 'instant',
      })
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    showNote('send')
  }
  $('.preview-note').onclick = () => showNote('review')
  $('.review-note .send').onclick = () => showNote('send')
  $('.edit-note', review).onclick = () => showNote('edit')
  // Project links never replace a draft the visitor has started.
  for (const link of list('.project-question')) {
    link.hidden = false
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      const project = link.closest('article')?.querySelector('h3')?.textContent
      if (!project) return
      if (contact.matches('.is-away,.is-sending') || !note.value.trim()) {
        startMessage(
          'Hi ' + contact.dataset.recipient + ', I’d love to learn more about ' + project + '.\n',
        )
      }
      restoreDesk()
    })
  }
  function feedback(label: string) {
    toast.textContent = label
    toast.hidden = false
    clearTimeout(toastID)
    toastID = window.setTimeout(() => {
      toast.hidden = true
    }, 2300)
  }
  async function copyText(text: string, label: string, source: HTMLElement) {
    try {
      await navigator.clipboard.writeText(text)
      feedback(label + ' copied')
    } catch {
      const selection = getSelection()
      if (!selection) return
      const range = document.createRange()
      range.selectNodeContents(source)
      selection.removeAllRanges()
      selection.addRange(range)
      feedback(label + ' selected. Use Copy to save it.')
    }
  }
  const addressRow = $('[data-public-address]'),
    address = addressRow.dataset.publicAddress?.trim() ?? ''
  if (address) {
    $('.mail').textContent = address
    $<HTMLAnchorElement>('.mail').href = 'mailto:' + address
    addressRow.hidden = $('.copy').hidden = false
  }
  $('.copy').onclick = () => copyText(address, 'Email', $('.mail'))

  return () => flight?.finish()
}
