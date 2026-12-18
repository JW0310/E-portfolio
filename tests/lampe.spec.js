const { test, expect } = require("@playwright/test");

async function montrer(page, id){
  await page.evaluate(id => {
    const pn = document.querySelector(`.panneau.produit[aria-labelledby="p-${id}"]`);
    const s = document.querySelector("#collection"), track = document.querySelector("#track");
    if (document.documentElement.classList.contains("horizontal")) {
      const k = Array.prototype.indexOf.call(track.children, pn), total = s.offsetHeight - innerHeight;
      scrollTo({ top: s.offsetTop + (k / (track.children.length - 1)) * total, behavior: "instant" });
    } else pn.scrollIntoView({ block: "center", behavior: "instant" });
  }, id);
  await page.waitForTimeout(1200);
  return page.locator(`.panneau.produit[aria-labelledby="p-${id}"] .relief`);
}
const opacite = l => l.evaluate(e => parseFloat(getComputedStyle(e).opacity));

test("la lampe existe seulement pour les projets qui ont des captures", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[aria-labelledby="p-villes"] img.lampe[src$="villes-comparaison.jpg"]')).toHaveCount(1);
  await expect(page.locator('[aria-labelledby="p-dashboards"] img.lampe')).toHaveCount(1);
  await expect(page.locator('[aria-labelledby="p-clubs"] img.lampe')).toHaveCount(0);
  await expect(page.locator("img.lampe").first()).toHaveAttribute("alt", "");
});

test("la lampe suit la souris et s'éteint en sortant", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "souris");
  await page.goto("/");
  const relief = await montrer(page, "villes");
  const lampe = relief.locator("img.lampe");
  const cadre = await relief.locator(".relief-cadre").boundingBox();
  await page.mouse.move(cadre.x + cadre.width * 0.3, cadre.y + cadre.height * 0.5);
  await expect.poll(() => opacite(lampe), { timeout: 1500 }).toBeGreaterThan(0.9);
  const lx1 = await lampe.evaluate(e => e.style.getPropertyValue("--lx"));
  await page.mouse.move(cadre.x + cadre.width * 0.7, cadre.y + cadre.height * 0.5);
  await expect.poll(() => lampe.evaluate(e => e.style.getPropertyValue("--lx"))).not.toBe(lx1);
  await page.mouse.move(5, 5);
  await expect.poll(() => opacite(lampe), { timeout: 1500 }).toBeLessThan(0.05);
});

test("mobile : la lampe suit le doigt", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "toucher");
  await page.goto("/");
  const relief = await montrer(page, "villes");
  const cadre = await relief.locator(".relief-cadre").boundingBox();
  await page.touchscreen.tap(cadre.x + cadre.width / 2, cadre.y + cadre.height / 2);
  await expect.poll(() => opacite(relief.locator("img.lampe")), { timeout: 1500 }).toBeGreaterThan(0.9);
});

test("projet.html : la lampe est sur la paire du projet", async ({ page }) => {
  await page.goto("/projet.html?id=dashboards");
  await expect(page.locator(".relief img.lampe[src$='bitcoin-1.jpg']")).toHaveCount(1);
});

test("mouvement réduit : pas de lampe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("img.lampe")).toHaveCount(0);
});
