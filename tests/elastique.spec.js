const { test, expect } = require("@playwright/test");

function wdth(loc){
  return loc.evaluate(e => {
    const m = getComputedStyle(e).fontVariationSettings.match(/"wdth"\s+([\d.]+)/);
    return m ? parseFloat(m[1]) : 75;
  });
}
async function premiereLettre(page){
  const t = page.locator("#t-contact");
  await t.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);              /* fin de la révélation .cut */
  return t.locator(".el-lettre").first();
}

test("une lettre s'élargit sous la souris puis revient", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "souris");
  await page.goto("/");
  const l = await premiereLettre(page);
  const b = await l.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => wdth(l), { timeout: 1000 }).toBeGreaterThan(100);
  await page.mouse.move(b.x + b.width / 2, b.y + 600);
  await expect.poll(() => wdth(l), { timeout: 1500 }).toBeLessThan(80);
});

test("le doigt déforme aussi le titre", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "toucher");
  await page.goto("/");
  const l = await premiereLettre(page);
  const b = await l.boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => wdth(l), { timeout: 1000 }).toBeGreaterThan(100);
});

test("le titre garde son nom accessible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Fin du drop", exact: true })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: "Justin Walme", exact: true })).toHaveCount(1);
});

test("mouvement réduit : aucune déformation", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "souris");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const t = page.locator("#t-contact");
  await t.scrollIntoViewIfNeeded();
  const b = await t.boundingBox();
  const avant = await t.evaluate(e => e.innerHTML);
  await page.mouse.move(b.x + 20, b.y + b.height / 2);
  await page.waitForTimeout(400);
  expect(await t.evaluate(e => e.innerHTML)).toBe(avant);
});

test("la révélation des titres fonctionne toujours", async ({ page }) => {
  await page.goto("/");
  await page.locator("#t-saison").scrollIntoViewIfNeeded();
  await expect(page.locator("#t-saison")).toHaveClass(/is-in/);
});

test("le titre de la page projet est élastique", async ({ page }) => {
  await page.goto("/projet.html?id=deep");
  await expect(page.locator("#titre .el-lettre").first()).toBeAttached();
});
