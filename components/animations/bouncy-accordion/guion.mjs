/** Abre el tercer módulo, después el primero, y cierra: se ve el rebote y cómo se separan los bloques. */
export default async function guion(page) {
  const filas = page.getByRole('button')
  await page.waitForTimeout(400)
  await filas.nth(2).click()
  await page.waitForTimeout(900)
  await filas.nth(0).click()
  await page.waitForTimeout(900)
  await filas.nth(0).click()
  await page.waitForTimeout(700)
}
