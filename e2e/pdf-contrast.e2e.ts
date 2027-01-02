import { expect, test } from '@playwright/test'
import { PDFDocument, rgb } from 'pdf-lib'
import { convert, inkFraction, openHarness, type Source } from './support'

/** A page of gray text on white paper, where the ink covers only a small part of the page. */
async function makeTextPdf(): Promise<Source> {
  const pdf = await PDFDocument.create()
  const page = pdf.addPage([400, 600])
  for (let y = 540; y > 60; y -= 20) page.drawText('Each page keeps its lines and its words.', { x: 40, y, size: 14, color: rgb(0.45, 0.45, 0.45) })
  return { name: 'text.pdf', type: 'pdf', bytes: await pdf.save() }
}

test('every contrast level makes the text of a clean page at least as dark as the one before', async ({ page }) => {
  await openHarness(page)
  const pdf = await makeTextPdf()
  const ink: number[] = []
  for (const contrast of [0, 2, 4, 6, 8]) {
    const { xtc } = await convert(page, pdf, { contrast, dithering: 'atkinson', splitMode: 'nosplit' }, 'worker')
    ink.push(inkFraction(xtc.pageData[0]))
  }
  expect(ink[1], 'Light against None').toBeGreaterThan(ink[0] * 1.2)
  for (let i = 2; i < ink.length; i++) expect(ink[i], `level ${i * 2}`).toBeGreaterThanOrEqual(ink[i - 1])
  expect(ink[4], 'Maximum leaves the paper white').toBeLessThan(ink[0] * 4)
})
