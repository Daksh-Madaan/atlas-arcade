import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "../scripts/server.js";
import { once } from "node:events";
const server = await createServer(true);
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/";
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  for (const [width, height] of [
    [1280, 820],
    [390, 844],
    [1024, 600],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(url);
    const fontsLoaded = await page.evaluate(async () => {
      const fonts = [
        '400 32px "Instrument Serif"',
        'italic 400 32px "Instrument Serif"',
        "500 16px Inter",
        '400 12px "JetBrains Mono"',
      ];
      const loaded = await Promise.all(
        fonts.map((font) => document.fonts.load(font)),
      );
      return loaded.every(
        (faces) =>
          faces.length && faces.every((face) => face.status === "loaded"),
      );
    });
    assert.ok(fontsLoaded, "Shelf fonts loaded");
    assert.equal(await page.locator(".shelf .hero").count(), 4);
    assert.equal(await page.evaluate(() => typeof countries), "undefined");
    const visit = async (hash, selector) => {
      await page.goto(url + "#" + hash);
      await page.waitForSelector(selector);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
        hash + " overflow",
      );
    };
    await visit("flags", "[data-pass]");
    for (let i = 1; i <= 4; i++) {
      await page.click("[data-pass]");
      assert.equal(
        await page.locator(".strike.filled").count(),
        Math.min(i, 3),
      );
      await page.click("[data-next]");
    }
    await page.waitForSelector(".final-scene");
    await visit("words", "#hear-word");
    await page.click("#hear-word");
    await page.waitForFunction(() => wordClip && wordClip.readyState >= 2);
    await page.fill(
      ".entry input",
      await page.evaluate(() => wordRun.place.name.slice(0, -1)),
    );
    await page.press(".entry input", "Enter");
    await page.waitForSelector(".word-next");
    assert.equal(await page.innerText("#word-score"), "1");
    for (let i = 0; i < 3; i++) {
      await page.click(".word-next");
      await page.click(".word-pass");
    }
    await page.click(".word-next");
    await page.waitForSelector(".final-scene");
    await visit("play", "#answer");
    await page.fill("#answer", "zzzzzzz");
    await page.press("#answer", "Enter");
    await page.waitForSelector(".strike.filled");
    await page.fill(
      "#answer",
      await page.evaluate(() => session.rounds[session.index].name),
    );
    await page.press("#answer", "Enter");
    await page.waitForFunction(() => session.score === 0.5);
    await visit("numbers", ".count-note");
    await page.evaluate(() => {
      countRun.q = { value: 10, margin: 0, kind: "test", text: "test" };
      openNumbers();
    });
    for (const n of [2, 20, 11]) {
      await page.fill(".entry input", String(n));
      await page.press(".entry input", "Enter");
    }
    assert.equal(await page.innerText("#count-score"), "1");
    await page.waitForFunction(() => countRun.round === 2);
    assert.equal(await page.locator(".strike.filled").count(), 0);
    await page.evaluate(() => {
      location.hash = "words";
      location.hash = "play";
      location.hash = "flags";
    });
    await page.waitForSelector(".flag-cloth");
    assert.deepEqual(errors, []);
    console.log("Passed " + width + "x" + height);
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
}
