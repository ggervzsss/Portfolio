import { expect, test, type Page } from '@playwright/test'
import { profile, projects, moreProjects, skills, education } from '../src/data/portfolio'

async function writeMessage(page: Page) {
  await page.getByLabel('Your name').fill('Alex Rivera')
  await page.getByLabel('Your email').fill('alex@example.org')
  await page.locator('#message').fill('Can we talk about a project?')
}

test('opens the folder, changes ink and preserves the section when switching views', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#cinema')).toBeVisible()
  await page.getByRole('button', { name: 'Green ink' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-color', 'spruce')
  await page.locator('.cue').click()
  await expect(page.locator('#lid')).toHaveJSProperty('inert', true)
  await expect(page.locator('.id-sheet h1')).toHaveText(profile.name)
  await page.locator('.write-link').click()
  await expect(page.locator('#message')).toBeInViewport()
  await page.locator('#mode').click()
  await expect(page).toHaveURL(/#reading\/contact$/)
  await expect(page.locator('#cinema')).toBeHidden()
  await expect(page.locator('#message')).toBeInViewport()
  await page.locator('#launch').click()
  await expect(page).toHaveURL(/#folder\/contact$/)
  await expect(page.locator('#message')).toBeInViewport()
})

for (const action of ['Done', 'Write another']) {
  test('folds the letter, waits for ' + action + ' and brings in a fresh sheet', async ({ page }) => {
    await page.goto('/#folder/contact')
    const editor = page.locator('#write')
    await editor.getByRole('button', { name: 'Send message' }).click()
    await expect(page.locator('#sender-name')).toHaveAttribute('aria-invalid', 'true')
    await writeMessage(page)
    await editor.getByRole('button', { name: 'Preview' }).click()
    const review = page.locator('.review-note')
    await expect(review.locator('.draft-body')).toHaveText('Can we talk about a project?')
    await review.getByRole('button', { name: 'Send message' }).click()
    await expect(page.locator('.air-reverse .receipt-copy')).toBeAttached()
    const receipt = page.locator('.letter-receipt')
    await expect(receipt.getByRole('heading', { name: 'Message sent' })).toBeFocused({ timeout: 9000 })
    await expect(receipt).toContainText('alex@example.org')
    await expect(page.locator('.air-layer')).toHaveCount(0)
    // Each phase lasts under a second. Watch from the first frame so the
    // increasing delay between locator checks can't skip an entire phase.
    const waitForFrame = (selector: string) =>
      page.waitForFunction((css) => !!document.querySelector(css), selector, {
        polling: 'raf',
        timeout: 5000,
      })
    await Promise.all([
      waitForFrame('.air-cast'),
      waitForFrame('#contact.is-sliding'),
      receipt.getByRole('button', { name: action }).click(),
    ])
    await expect(page.locator('#contact')).not.toHaveClass(/is-away/)
    for (const id of ['sender-name', 'sender-email', 'message']) {
      await expect(page.locator('#' + id)).toHaveValue('')
    }
    await expect(page.locator(action === 'Done' ? '#contact' : '#sender-name')).toBeFocused()
  })
}

test('reduced motion keeps the form keyboard accessible and skips the flight', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#folder/contact')
  await expect(page.locator('html')).toHaveClass(/still/)
  await writeMessage(page)
  await page.locator('#write .send').press('Enter')
  await expect(page.locator('.letter-receipt h3')).toBeFocused()
  await expect(page.locator('.air-layer')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('#sender-name')).toBeFocused()
})

test('links project contributions to the correct source and contact form', async ({ page }) => {
  await page.goto('/#folder/work')
  await expect(page.locator('.project-notes')).toHaveCount(projects.length + moreProjects.length)
  await page.locator('#work [data-study="tanaw"]').click()
  await expect(page.locator('#portfolio-file .tanaw')).toContainText('SQLite')
  await page.keyboard.press('Escape')
  await expect(page.locator('#tanaw .source-link')).toHaveAttribute('href', profile.github + '/TANAW')
  await expect(page.locator('#tanaw .story')).toContainText('SQLite')
  await expect(page.locator('#dendy .source-link, #coffee-st .source-link')).toHaveCount(0)
  await page.locator('#lockd summary').click()
  await expect(page.locator('#lockd .story')).toContainText('all the Android code')
  await expect(page.locator('#lockd .story')).toContainText('My collaborator')
  await page.locator('#lockd .project-question').click()
  await expect(page.locator('#message')).toHaveValue(/LOCKD/)
  await expect(page.locator('#contact .invitation')).toHaveText(profile.availability)
  await expect(page.locator('#contact .invitation')).toBeInViewport()
  await page.locator('#mode').click()
  await expect(page.locator('#contact .invitation')).toBeInViewport()
  await expect(page.locator('#message')).toHaveValue(/LOCKD/)
})

test('skill examples preserve project context when switching views', async ({ page }) => {
  await page.goto('/#folder/skills')
  const mobile = page.locator('.skill').filter({ hasText: 'React Native' })
  await expect(mobile.locator('summary')).toContainText('React Native, Expo')
  await expect(mobile.locator('p')).toBeHidden()
  await mobile.locator('summary').click()
  await expect(mobile.locator('p')).toContainText('first version of Gasta')
  await page.locator('#mode').click()
  await expect(page).toHaveURL(/#reading\/skills$/)
  await expect(mobile.locator('p')).toBeVisible()
  await mobile.locator('summary').press('Enter')
  await expect(mobile.locator('p')).toBeHidden()
  await expect(page.locator('.work-item:has(#gasta) .stackline li')).toHaveText([
    'Kotlin',
    'Jetpack Compose',
    'Room',
  ])
})

test('renders each skill with a local symbol and opens examples together or individually', async ({ page }) => {
  await page.goto('/#folder/skills')
  const section = page.getByRole('region', { name: 'Skills & tools' })
  const toggle = section.getByRole('button', { name: /examples/ })
  const items = skills.flatMap((group) => group.items)
  await expect(section.locator('.skill-item > span:last-child')).toHaveText(items)
  const icons = section.locator('.skill-mark[aria-hidden="true"]')
  await expect(icons).toHaveCount(items.length)
  const rendered = await icons.evaluateAll((icons: SVGSVGElement[]) =>
    icons.map((icon) => {
      const box = icon.getBBox()
      const href = icon.querySelector('use')?.getAttribute('href')
      return href?.startsWith('#tech-') && box.width > 0 && box.height > 0 ? href : null
    }),
  )
  expect(rendered).not.toContain(null)
  expect(new Set(rendered).size).toBe(items.length)

  const examples = section.locator('details[open] p')
  await toggle.press('Enter')
  await expect(examples).toHaveText(skills.map((group) => group.example))
  await expect(toggle).toHaveText('Hide examples')
  await section.locator('summary').first().press('Space')
  await expect(examples).toHaveCount(skills.length - 1)
  await expect(toggle).toHaveText('Show examples')
  await toggle.click()
  await page.locator('#mode').click()
  await expect(page).toHaveURL(/#reading\/skills$/)
  await expect(examples).toHaveCount(skills.length)
  await toggle.click()
  await expect(examples).toHaveCount(0)
})

test.describe('static HTML', () => {
  test.use({ javaScriptEnabled: false })
  test('keeps the profile and résumé available without scripts', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('main h1')).toContainText(profile.name)
    await expect(page.locator('#education')).toContainText(education.school)
    await expect(page.locator('.work-item h3')).toHaveText(projects.map((project) => project.name))
    await expect(page.locator('.jobs h3')).toHaveText(moreProjects.map((project) => project.name))
    await expect(page.locator('.skill-label')).toHaveText(skills.map((group) => group.label))
    await expect(page.locator('.skill-list')).toHaveText(skills.map((group) => group.items.join(', ')))
    await expect(page.locator('#toggle-examples')).toBeHidden()
    await expect(page.locator('#skills')).toBeVisible()
    for (const [index, group] of skills.entries()) {
      const card = page.locator('.skill').nth(index)
      await card.locator('summary').click()
      await expect(card.locator('p')).toHaveText(group.example)
      await expect(card.locator('p')).toBeVisible()
    }
    await page.locator('#tanaw summary').click()
    await expect(page.locator('#tanaw .story')).toBeVisible()
    await expect(page.locator('#write')).toBeHidden()
    const pdf = await page.request.get(profile.resume)
    expect(pdf.ok()).toBeTruthy()
    expect(pdf.headers()['content-type']).toContain('application/pdf')
  })
})

for (const project of projects) {
  test(
    'browses and enlarges ' + project.name + ' screenshots and returns to its card',
    async ({ page }) => {
      await page.goto('/#folder/work/prints')
      const screens = page.locator('#switch-art')
      const work = page.locator('#work')
      const dialog = page.locator('#portfolio-file')
      const viewer = page.locator('#photo-viewer')
      await expect(work.locator('.screen-print img[src]')).toHaveCount(0)
      await screens.click()
      await expect(screens).toHaveAttribute('aria-pressed', 'true')
      const card = work.locator('[data-study="' + project.id + '"]')
      await card.scrollIntoViewIfNeeded()
      await expect(card).toBeVisible()
      const before = await page.evaluate(() => scrollY)
      await card.click()
      const file = dialog.locator('[data-project="' + project.id + '"]')
      await expect(file.locator('h3')).toHaveText(project.name)
      await expect(file.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute(
        'href',
        profile.github + '/' + project.repository,
      )
      const choices = file.locator('[data-shot]')
      expect(await choices.count()).toBeGreaterThanOrEqual(3)
      for (const choice of await choices.all()) {
        await choice.click()
        await expect(choice).toHaveAttribute('aria-pressed', 'true')
        const image = file.locator('.screen-photo:visible img')
        await expect
          .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalHeight))
          .toBeGreaterThan(800)
        const distortion = await image.evaluate((img: HTMLImageElement) => {
          const frame = img.parentElement!.getBoundingClientRect()
          return Math.abs(frame.width / frame.height - img.naturalWidth / img.naturalHeight)
        })
        expect(distortion).toBeLessThan(0.01)
      }
      await file.locator('.screen-photo:visible').click()
      await expect(viewer).toBeVisible()
      await viewer.locator('[data-scale]').click()
      await expect(viewer.locator('.photo-pan')).toHaveClass(/zoom-in/)
      await viewer.getByLabel('Next screenshot').click()
      await expect(choices.first()).toHaveAttribute('aria-pressed', 'true')
      await expect(viewer.locator('.photo-pan')).not.toHaveClass(/zoom-in/)
      await page.keyboard.press('Escape')
      await expect(viewer).toBeHidden()
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(card).toBeFocused()
      expect(Math.abs(before - (await page.evaluate(() => scrollY)))).toBeLessThan(4)
    },
  )
}

test('opens a project with the keyboard, changes projects, and returns to the card', async ({ page }) => {
  await page.goto('/#reading/work')
  const card = page.locator('#work [data-study="gasta"]')
  const dialog = page.locator('#portfolio-file')
  await card.focus()
  await page.keyboard.press('Enter')
  await expect(dialog.locator('.gasta')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('.gasta [data-shot="1"]')).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByLabel('Next project', { exact: true }).click()
  await expect(dialog.locator('.brownford')).toBeVisible()
  await dialog.getByLabel('Previous project', { exact: true }).click()
  await expect(dialog.locator('.gasta')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card).toBeFocused()
})

test('opens the project index and asks about the selected project', async ({ page }) => {
  await page.goto('/#reading/work')
  const dialog = page.locator('#portfolio-file')
  await page.locator('#work [data-index]').click()
  await expect(dialog.locator('.file-index li')).toHaveCount(projects.length + moreProjects.length)
  await dialog.locator('[data-study="lockd"]').click()
  await expect(dialog.locator('.case-file:visible')).toContainText('My collaborator')
  await dialog.locator('[data-dismiss]').click()
  await expect(dialog.locator('[data-study="lockd"]')).toBeFocused()
  await dialog.locator('[data-study="brownford"]').click()
  await dialog.locator('.case-file:visible .project-question').click()
  await expect(dialog).toBeHidden()
  await expect(page.locator('#message')).toHaveValue(/Brownford University Portal/)
  await expect(page.locator('#message')).toBeInViewport()
})

const covers = [
  ['tanaw', 'tanaw-login', 'tanaw-mobile'],
  ['gasta', 'gasta-home', 'gasta-accounts', 'gasta-report'],
  ['brownford', 'brownford-student', 'brownford-mobile'],
  ['teamy', 'teamy-home', 'teamy-mobile'],
  ['lockd', 'lockd-home', 'lockd-dark'],
  ['dendy', 'dendy-home', 'dendy-mobile'],
  ['coffee-st', 'coffee-home', 'coffee-mobile'],
  ['navi', 'navi-menu', 'navi-home'],
  ['priva', 'priva-home', 'priva-dark'],
]

test('uses the same screen covers on the desk and in the project index', async ({ page }) => {
  await page.goto('/#folder/work/all')
  const dialog = page.locator('#portfolio-file')
  await expect(dialog.locator('.file-index')).toBeVisible()
  for (const [project, ...files] of covers) {
    const prints = page.locator('[data-cover="' + project + '"] .screen-print')
    await expect(prints).toHaveCount(2)
    for (const cover of await prints.all()) {
      expect(
        await cover
          .locator('img')
          .evaluateAll((images) => images.map((image) => image.getAttribute('src'))),
      ).toEqual(files.map((name) => '/assets/projects/' + name + '.webp'))
    }
  }
  await dialog.getByRole('button', { name: /Navi.*One-handed/ }).click()
  await expect(dialog.locator('.navi [aria-pressed=true]')).toHaveText('Menu open')
  await dialog.locator('[data-dismiss]').click()
  await expect(dialog.locator('[data-study=navi]')).toBeFocused()
  await expect(dialog.locator('[data-study=navi]')).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#folder\/work\/screens$/)
  await page.locator('#switch-art').click()
  await expect(page.locator('#career')).not.toHaveClass(/screens-on/)
  await page.locator('#work [data-index]').click()
  await expect(dialog.locator('.file-index')).not.toHaveClass(/screens-on/)
})

for (const [id, first] of covers.slice(3)) {
  test('opens ' + id + ' from More projects with the right first screen', async ({ page }) => {
    await page.goto('/#reading/career')
    const trigger = page.locator('#career [data-study="' + id + '"]')
    await trigger.click()
    const file = page.locator('.case-file:visible')
    await expect(file).toHaveAttribute('data-project', id)
    await expect(file.locator('.screen-photo:visible img')).toHaveAttribute(
      'src',
      '/assets/projects/' + first + '.webp',
    )
    await expect(file.locator('.source-link')).toHaveCount(['dendy', 'coffee-st'].includes(id) ? 0 : 1)
    for (const tab of await file.locator('[data-shot]').all()) {
      await tab.click()
      const photo = file.locator('.screen-photo:visible img')
      await photo.evaluate((img: HTMLImageElement) => img.decode())
      expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(1000)
    }
    await page.locator('#portfolio-file [data-dismiss]').click()
    await expect(trigger).toBeFocused()
  })
}
