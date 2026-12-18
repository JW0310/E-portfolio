const { test, expect } = require("@playwright/test");
const SITE = "https://e-portfolio-justin-walme.netlify.app";

async function meta(page, sel){ return page.locator(sel).first().getAttribute("content"); }

for (const url of ["/", "/projet.html?id=clubs"]) {
  test(`aperçu de partage présent sur ${url}`, async ({ page }) => {
    await page.goto(url);
    expect(await meta(page, 'meta[property="og:image"]')).toBe(SITE + "/Image/partage.jpg");
    expect(await meta(page, 'meta[property="og:type"]')).toBe("website");
    expect(await meta(page, 'meta[name="twitter:card"]')).toBe("summary_large_image");
    expect((await meta(page, 'meta[property="og:description"]')).length).toBeGreaterThan(40);
    const titre = await meta(page, 'meta[property="og:title"]');
    if (url === "/") expect(titre).toBe("Justin Walme, le drop");
    else expect(titre).toBe("Ce qui fait performer un club sur les réseaux, Justin Walme");
  });
}

test("image de partage servie au bon format", async ({ request }) => {
  const r = await request.get("/Image/partage.jpg");
  expect(r.status()).toBe(200);
  expect((await r.body()).length).toBeLessThan(200 * 1024);
});

test("page 404 dans le style du site", async ({ page }) => {
  const r = await page.goto("/404.html");
  expect(r.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Paire épuisée");
  await expect(page.locator('a[href="/index.html#collection"]')).toBeVisible();
});

test("robots.txt et sitemap.xml", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: " + SITE + "/sitemap.xml");
  const plan = await (await request.get("/sitemap.xml")).text();
  expect(plan).toContain("<loc>" + SITE + "/</loc>");
  for (const id of ["clubs","superstore","villes","steam","dashboards","deep"])
    expect(plan).toContain("<loc>" + SITE + "/projet.html?id=" + id + "</loc>");
});

test("lien « Aller au contenu » en premier focus", async ({ page, browserName }, info) => {
  test.skip(info.project.name === "mobile", "clavier : ordinateur seulement");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const actif = page.locator(":focus");
  await expect(actif).toHaveText("Aller au contenu");
  await expect(actif).toHaveAttribute("href", "#contenu");
  await expect(actif).toBeVisible();
  await expect(page.locator("main#contenu")).toHaveCount(1);
});

test("le nom n'est lu qu'une fois", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Justin Walme", exact: true })).toHaveCount(1);
});

for (const url of ["/", "/projet.html?id=villes"]) {
  test(`images avec dimensions sur ${url}`, async ({ page }) => {
    await page.goto(url);
    await page.waitForTimeout(300);
    const sans = await page.$$eval("img", l => l.filter(i => !i.closest(".relief") && !i.classList.contains("lampe") && !(i.getAttribute("width") && i.getAttribute("height"))).map(i => i.src));
    expect(sans).toEqual([]);
  });
}
