const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => console.log(e.message.slice(0, 500)));
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
    const click = (t) => p.getByText(t, { exact: true }).first().click();
    async function check(key) {
      await p.waitForTimeout(200);
      await p.waitForFunction(
        () => document.querySelector(".status").textContent !== "Checking…",
      );
      require("node:assert/strict").equal(
        await p.locator(".status").innerText(),
        "Scannable",
        key,
      );
    }
    await p.waitForSelector(".ok");
    await p.evaluate(() => scrollTo(0, 700));
    await p.waitForTimeout(400);

    await p.setViewportSize({ width: 1366, height: 930 });
    await click("Text");
    await p.locator("textarea").fill("नमस्ते! 💜");
    await check("unicode");
    await click("Website");
    await p.locator(".row .heading").nth(2).click();
    for (const t of ["Square", "Diamond", "Fluid", "Dots", "Rounded"]) {
      await p.locator(".options").first().getByText(t, { exact: true }).click();
      await check(t);
    }
    for (const t of [
      "Midnight",
      "Matcha",
      "Cyber Pop",
      "Bubblegum",
      "Ocean Drive",
      "Espresso",
      "Monochrome",
      "Sunset Club",
    ]) {
      await click("Templates");
      await click(t);
      await check(t);
    }
    await p.getByTitle("Reset design").click();
    await click("Reset");
    await p.locator(".row .heading").nth(3).click();
    await p.locator("input[type=file]").setInputFiles({
      name: "logo.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="16" fill="red"/></svg>',
      ),
    });
    await check("logo");
    await p.locator(".row .heading").nth(4).click();
    await p
      .locator(".row")
      .nth(4)
      .getByText("Rounded", { exact: true })
      .click();
    await check("frame");
    for (const ext of ["PNG", "SVG", "PDF"]) {
      await p.locator(".preview select").first().selectOption(ext);
      const dl = p.waitForEvent("download");
      await click("Download QR");
      const file = await dl;
      require("node:assert/strict").equal(await file.failure(), null);
      console.log(file.suggestedFilename());
    }
    await p.getByTitle("Save design").click();
    await click("Save");
    await p.reload();
    await p.waitForSelector(".ok");
    await click("My QR Codes");
    await click("Website QR");
    await check("restored");
  } finally {
    await browser.close();
  }
})();
