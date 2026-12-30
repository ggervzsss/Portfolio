import { expect, test, type Page } from '@playwright/test'
import { profile, projects, education } from '../src/data/portfolio'

async function writeMessage(page: Page) {
  await page.getByLabel('Your name').fill('Alex Rivera')
  await page.getByLabel('Your email').fill('alex@example.org')
  await page.locator('#message').fill('Can we talk about a project?')
}

test('opens the folder, changes ink and preserves the section when switching views', async ({
  page,
}) => {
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
    await receipt.getByRole('button', { name: action }).click()
    await expect(page.locator('.air-cast')).toBeAttached()
    await expect(page.locator('#contact.is-sliding')).toBeAttached()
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

test.describe('static HTML', () => {
  test.use({ javaScriptEnabled: false })
  test('keeps the profile and résumé available without scripts', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('main h1')).toContainText(profile.name)
    await expect(page.locator('#education')).toContainText(education.school)
    await expect(page.locator('.work-item h3')).toHaveText(projects.map((project) => project.name))
    await expect(page.locator('#skills')).toBeVisible()
    await expect(page.locator('#write')).toBeHidden()
    const pdf = await page.request.get(profile.resume)
    expect(pdf.ok()).toBeTruthy()
    expect(pdf.headers()['content-type']).toContain('application/pdf')
  })
})
