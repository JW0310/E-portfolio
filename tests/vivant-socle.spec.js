const { test, expect } = require("@playwright/test");

test("chaqueImage appelle la fonction à chaque image", async ({ page }) => {
  await page.goto("/");
  const n = await page.evaluate(() => new Promise(r => {
    let c = 0; const stop = VIVANT.chaqueImage(() => c++);
    setTimeout(() => { stop(); r(c); }, 300);
  }));
  expect(n).toBeGreaterThanOrEqual(10);
});

test("la boucle s'arrête onglet caché et reprend sans saut", async ({ page }) => {
  await page.addInitScript(() => {
    window.__cache = false;
    Object.defineProperty(document, "hidden", { configurable: true, get: () => window.__cache });
  });
  await page.goto("/");
  const res = await page.evaluate(() => new Promise(r => {
    const dts = []; let pendant = 0, cache = false;
    VIVANT.chaqueImage(dt => { if (cache) pendant++; else dts.push(dt); });
    setTimeout(() => {
      cache = true; window.__cache = true; document.dispatchEvent(new Event("visibilitychange"));
      setTimeout(() => {
        cache = false; dts.length = 0; window.__cache = false; document.dispatchEvent(new Event("visibilitychange"));
        setTimeout(() => r({ pendant, premier: dts[0] }), 100);
      }, 250);
    }, 100);
  }));
  expect(res.pendant).toBe(0);
  expect(res.premier).toBeLessThanOrEqual(50);
});

test("VIVANT.calme suit le mouvement réduit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(() => VIVANT.calme)).toBe(true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => page.evaluate(() => VIVANT.calme)).toBe(false);
});

test("VIVANT.pointeur suit la souris", async ({ page }, info) => {
  test.skip(info.project.name === "mobile", "souris");
  await page.goto("/");
  await page.mouse.move(300, 200);
  const p = await page.evaluate(() => ({ ...VIVANT.pointeur }));
  expect(p).toMatchObject({ x: 300, y: 200, actif: true, type: "mouse" });
});

test("les bandeaux défilent toujours", async ({ page }) => {
  await page.goto("/");
  const a = await page.locator("#rail-1").evaluate(e => e.style.transform);
  await page.waitForTimeout(500);
  const b = await page.locator("#rail-1").evaluate(e => e.style.transform);
  expect(b).not.toBe(a);
});

test("projet.html charge aussi VIVANT", async ({ page }) => {
  await page.goto("/projet.html?id=deep");
  expect(await page.evaluate(() => typeof VIVANT.chaqueImage)).toBe("function");
});
