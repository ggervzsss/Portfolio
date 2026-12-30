import { $, list } from './dom'

/** All project summaries, sources and notes remain in the page without JavaScript. */
export function enableGallery() {
  const file = $<HTMLDialogElement>('#portfolio-file')
  const viewer = $<HTMLDialogElement>('#photo-viewer')
  if (!file.showModal || !viewer.showModal) return

  const section = $('#work')
  const art = $('#switch-art')
  const contents = $('.file-contents', file)
  const index = $('.file-index', file)
  const files = list<HTMLElement>('.case-file')
  const close = $('[data-dismiss]', file)
  const pan = $('.photo-pan', viewer)
  const full = $<HTMLImageElement>('img', pan)
  let project = 0
  let shot = 0
  let fromIndex = false
  let fromMore = false
  let indexScroll = 0

  function loadImage(img: HTMLImageElement) {
    if (!img.hasAttribute('src') && img.dataset.src) img.src = img.dataset.src
  }
  function showScreens(on: boolean) {
    // The browser fetches lazy covers as they approach the viewport.
    // Leave the full-resolution case studies and closed index unloaded.
    if (on) list<HTMLImageElement>('#work .screen-print img, #career .screen-print img').forEach(loadImage)
    art.setAttribute('aria-pressed', String(on))
    section.classList.toggle('screens-on', on)
    $('#career').classList.toggle('screens-on', on)
  }
  art.onclick = () => {
    const on = art.getAttribute('aria-pressed') !== 'true'
    showScreens(on)
    const view = document.documentElement.classList.contains('cinematic') ? 'folder' : 'reading'
    history.replaceState(null, '', '#' + view + '/work' + (on ? '/screens' : '/prints'))
  }
  showScreens(!location.hash.endsWith('/work/prints'))
  $('.work-controls').hidden = false
  list('.case-link, .browse-project').forEach((button) => {
    button.hidden = false
  })
  section.classList.add('with-gallery')
  $('#career').classList.add('with-gallery')

  const wrap = (i: number, n: number) => (i + n) % n
  const pad = (n: number) => String(n).padStart(2, '0')
  const projectTitle = () => $('h3', files[project]).textContent
  function setScale(zoom: boolean) {
    pan.classList.toggle('zoom-in', zoom)
    $('[data-scale]', viewer).textContent = zoom ? 'Fit screen' : 'Actual size'
    pan.scrollTo(0, 0)
  }
  function selectShot(n: number) {
    const item = files[project]
    const photos = [...item.querySelectorAll<HTMLElement>('[data-shot-image]')]
    if (!photos.length) return
    shot = wrap(n, photos.length)
    photos.forEach((photo, i) => {
      photo.hidden = shot !== i
    })
    item.querySelectorAll('[data-shot]').forEach((choice, i) => {
      choice.setAttribute('aria-pressed', String(i === shot))
    })
    const current = $<HTMLImageElement>('img', photos[shot])
    loadImage(current)
    $('.shot-note', item).textContent = current.alt
    if (viewer.open) {
      setScale(false)
      full.src = current.src
      full.alt = current.alt
      const title = $('[data-shot="' + shot + '"]', item).textContent
      $('.photo-bar span', viewer).textContent = projectTitle() + ' · ' + title
    }
  }
  function navigate(n: number | null, backToIndex = false) {
    const listing = n === null
    fromIndex = backToIndex
    if (!listing) project = wrap(n, files.length)
    files.forEach((item, i) => {
      item.hidden = listing || i !== project
    })
    index.hidden = !listing
    if (listing) {
      const screens = section.classList.contains('screens-on')
      index.classList.toggle('screens-on', screens)
      if (screens) index.querySelectorAll<HTMLImageElement>('.screen-print img').forEach(loadImage)
    }
    $('.file-travel', file).hidden = listing
    $('span', close).textContent = backToIndex
      ? 'All projects'
      : fromMore
        ? 'More projects'
        : 'Selected work'
    const title = listing ? $('#index-title') : $('h3', files[project])
    file.setAttribute('aria-labelledby', title.id)
    if (!listing) {
      $('.file-number', file).textContent = pad(project + 1) + ' / ' + pad(files.length)
      selectShot(0)
    }
    if (!file.open) file.showModal()
    contents.scrollTo(0, 0)
    title.focus({ preventScroll: true })
  }
  list('[data-study]').forEach((button) => {
    button.onclick = () => {
      if (index.contains(button)) indexScroll = contents.scrollTop
      else fromMore = Boolean(button.closest('#career'))
      navigate(
        files.findIndex((article) => article.dataset.project === button.dataset.study),
        index.contains(button),
      )
    }
  })
  list('[data-index]').forEach((button) => {
    button.onclick = () => {
      if (!file.open) fromMore = false
      navigate(null)
    }
  })
  list('[data-turn]').forEach((button) => {
    button.onclick = () => navigate(project + Number(button.dataset.turn), fromIndex)
  })
  list('[data-shot]').forEach((button) => {
    button.onclick = () => selectShot(Number(button.dataset.shot))
  })
  list('[data-expand]').forEach((button) => {
    button.onclick = () => {
      viewer.showModal()
      selectShot(shot)
    }
  })
  list('[data-step]').forEach((button) => {
    button.onclick = () => selectShot(shot + Number(button.dataset.step))
  })
  // Keep the spot that was tapped in view when switching to full resolution.
  function zoom(event: MouseEvent) {
    const target = full.getBoundingClientRect()
    const clicked = event.target === full && event.detail !== 0
    const x = clicked ? (event.clientX - target.left) / target.width : 0.5
    const y = clicked ? (event.clientY - target.top) / target.height : 0.5
    const enlarging = !pan.classList.contains('zoom-in')
    setScale(enlarging)
    if (enlarging) {
      pan.scrollTo(full.clientWidth * x - pan.clientWidth / 2, full.clientHeight * y - pan.clientHeight / 2)
    }
  }
  $('[data-scale]', viewer).onclick = zoom
  full.onclick = zoom
  close.onclick = () => {
    if (!fromIndex) {
      file.close()
      return
    }
    navigate(null)
    contents.scrollTop = indexScroll
    $('[data-study="' + files[project].dataset.project + '"]', index).focus()
  }
  for (const dialog of [viewer, file]) {
    $('[data-close]', dialog).onclick = () => dialog.close()
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close()
    })
    dialog.addEventListener('keydown', (e) => {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        !index.hidden ||
        !['ArrowLeft', 'ArrowRight'].includes(e.key)
      )
        return
      if (!files[project].querySelector('[data-shot]')) return
      e.preventDefault()
      e.stopPropagation()
      selectShot(shot + (e.key === 'ArrowLeft' ? -1 : 1))
      if (e.target instanceof Element && e.target.closest('[data-shot]')) {
        $('[data-shot="' + shot + '"]', files[project]).focus({ preventScroll: true })
      }
    })
  }
  file.addEventListener(
    'click',
    (event) => {
      if (event.target instanceof Element && event.target.closest('.project-question')) file.close()
    },
    true,
  )
  const openIndexLink = () => {
    if (location.hash.endsWith('/work/all')) {
      fromMore = false
      navigate(null)
    }
  }
  file.addEventListener('close', () => {
    if (!file.open && location.hash.endsWith('/work/all')) {
      history.replaceState(null, '', location.hash.replace(/all$/, 'screens'))
    }
  })
  window.addEventListener('popstate', () => {
    if (viewer.open) viewer.close()
    if (file.open) file.close()
    if (location.hash.includes('/work')) showScreens(!location.hash.endsWith('/work/prints'))
    openIndexLink()
  })
  openIndexLink()
}
