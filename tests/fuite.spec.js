const { test, expect } = require("@playwright/test");

function translate(loc){
  return loc.evaluate(e => {
    const t = getComputedStyle(e).translate;
    if (!t || t === "none") return { x: 0, y: 0 };
    const [x, y] = t.split(" ").map(parseFloat); return { x: x || 0, y: y || 0 };
  });
}
const bureau = info => test.skip(info.project.name === "mobile", "souris");

test("le sticker de l'accueil fuit la souris", async ({ page }, info) => {
  bureau(info);
  await page.goto("/");
  const st = page.locator("#st-hero");
  await expect(st).toHaveClass(/is-in/);
  await page.waitForTimeout(700);
  const b = await st.boundingBox();
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  await page.mouse.move(cx - 40, cy);                 /* souris à gauche du centre */
  await expect.poll(async () => (await translate(st)).x, { timeout: 1000 }).toBeGreaterThan(5);   /* il part vers la droite */
});

test("aucun lien, bouton ou champ ne bouge", async ({ page }, info) => {
  bureau(info);
  await page.goto("/");
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 700) {
    await page.evaluate(v => window.scrollTo(0, v), y);
    for (let x = 40; x < 1440; x += 120) await page.mouse.move(x, 450);
  }
  const bouges = await page.$$eval("a, button, input, textarea", l => l.filter(e => {
    const t = getComputedStyle(e).translate; return t && t !== "none" && !/^0px( 0px)?$/.test(t);
  }).map(e => e.outerHTML.slice(0, 60)));
  expect(bouges).toEqual([]);
});

test("le bouton d'envoi attire le curseur, de 10 px au plus", async ({ page }, info) => {
  bureau(info);
  await page.goto("/");
  const btn = page.locator(".formulaire button[type=submit]");
  await btn.scrollIntoViewIfNeeded();
  const b = await btn.boundingBox();
  await page.mouse.move(b.x + b.width / 2 + 50, b.y + b.height / 2);   /* 50 px à droite du centre */
  await expect.poll(async () => (await translate(btn)).x, { timeout: 1000 }).toBeGreaterThan(2);
  const t = await translate(btn);
  expect(Math.hypot(t.x, t.y)).toBeLessThanOrEqual(10.01);
});

test("traînée : sur ordinateur seulement", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.locator("canvas.trainee")).toHaveCount(info.project.name === "mobile" ? 0 : 1);
});

test("mobile : glisser depuis un sticker fait défiler la page", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "toucher");
  await page.goto("/");
  const st = page.locator("#st-hero");
  await page.waitForTimeout(1200);
  const b = await st.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.synthesizeScrollGesture", { x: Math.round(x), y: Math.round(y), yDistance: -400, speed: 800, gestureSourceType: "touch" });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(150);
});

test("mobile : toucher près d'un sticker le fait sauter", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "toucher");
  await page.goto("/");
  const st = page.locator("#st-hero");
  await page.waitForTimeout(1200);
  const b = await st.boundingBox();
  await page.touchscreen.tap(b.x - 10, b.y + b.height / 2);
  await expect.poll(async () => Math.abs((await translate(st)).x), { timeout: 1000 }).toBeGreaterThan(5);
});

test("mouvement réduit : rien ne fuit, pas de traînée", async ({ page }, info) => {
  bureau(info);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const st = page.locator("#st-hero");
  const b = await st.boundingBox();
  await page.mouse.move(b.x + 10, b.y + b.height / 2);
  await page.waitForTimeout(400);
  expect(await translate(st)).toEqual({ x: 0, y: 0 });
  await expect(page.locator("canvas.trainee")).toHaveCount(0);
});

test("projet.html : les stickers de chiffres fuient", async ({ page }, info) => {
  bureau(info);
  await page.goto("/projet.html?id=clubs");
  const st = page.locator(".chiffres .sticker").first();
  await st.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const b = await st.boundingBox();
  await page.mouse.move(b.x + b.width / 2 - 30, b.y + b.height / 2);
  await expect.poll(async () => (await translate(st)).x, { timeout: 1000 }).toBeGreaterThan(5);
});
