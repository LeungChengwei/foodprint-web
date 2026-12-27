import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(9000);
  await page.goto("./");
});
test("search, product, grade, recent, back and refresh", async ({
  page: p,
}) => {
  await p.getByText("Search by name", { exact: true }).click();
  const input = p.getByRole("searchbox");
  await input.fill("nonexistent food");
  await expect(p.getByText("No matching products")).toBeVisible();
  await p.getByText("Clear search").click();
  await p.getByRole("button", { name: "Pasta", exact: true }).click();
  await expect(p.locator(".tile")).toHaveCount(4);
  await p.getByRole("button", { name: "All", exact: true }).click();
  await input.fill("oat mlk");
  await p.locator(".tile").first().click();
  await expect(p.locator("h1")).toHaveText("Oat Milk");
  await p.getByText("About this grade").click();
  await p.locator("summary").click();
  await expect(p.locator(".range")).toHaveCount(5);
  await p.getByText("Back to product").click();
  await p.reload();
  await expect(p.locator(".selected")).toHaveText("A");
  await p.getByRole("link", { name: "Recent", exact: true }).click();
  await expect(p.locator(".tile")).toHaveCount(1);
  await p.getByText("Clear", { exact: true }).click();
  await expect(p.getByText("No recent products")).toBeVisible();
});
test("same grade, different scales, replacement, missing grade, reset", async ({
  page: p,
}) => {
  await p.goto("./#item/8");
  await p.getByText("Compare with another").click();
  await p.getByText("Browse", { exact: true }).click();
  await p.getByText("Rye Crackers", { exact: true }).click();
  await expect(p.getByText("Same grade, different estimates")).toBeVisible();
  await p.locator("summary").click();
  await expect(p.getByText("0.03 kg CO₂e")).toBeVisible();
  await p.reload();
  await p.getByText("Replace", { exact: true }).first().click();
  await p.getByText("Oat Milk", { exact: true }).click();
  await expect(p.getByText("These grades can’t be compared")).toBeVisible();
  await p.getByText("Replace", { exact: true }).last().click();
  await p.getByText("Whole Milk", { exact: true }).click();
  await expect(p.getByText("Oat Milk has the lower estimate")).toBeVisible();
  await p.getByText("Details").last().click();
  await p.getByText("Back to product").click();
  await p.getByText("Comparison", { exact: true }).click();
  await p.getByText("Start over").click();
  await expect(p.locator(".add")).toHaveCount(2);
  await p.goto("./#item/31");
  await expect(p.getByText("Grade unavailable")).toBeVisible();
});
test("denied camera, wrong file, retry and search", async ({ page: p }) => {
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: () =>
          Promise.reject(new DOMException("No permission", "NotAllowedError")),
      },
    });
  });
  await p.reload();
  await p.getByText("Scan a product", { exact: true }).first().click();
  await expect(p.getByRole("alert")).toContainText("Camera permission");
  await p.getByText("Try scanning again").click();
  await p
    .getByTestId("file")
    .setInputFiles({
      name: "bad.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("not an image"),
    });
  await expect(p.getByRole("alert")).toContainText("Unable to open");
  await p.getByText("Search by name").click();
  await expect(p.locator(".tile")).toHaveCount(32);
});
test("sample barcode, two photo preview and deletion", async ({ page: p }) => {
  await p.goto("./#samples");
  const img = await p.locator(".samples article").first().screenshot();
  await p.goto("./#upload");
  const f = { name: "scan.png", mimeType: "image/png", buffer: img };
  await p.getByTestId("file").setInputFiles(f);
  await p.getByTestId("file").setInputFiles(f);
  await expect(p.locator(".previews img")).toHaveCount(2);
  await p.getByLabel("Remove photo 2").click();
  await p.getByText("Start again").click();
  await p.getByRole("button", { name: "Barcode" }).click();
  await p.getByTestId("file").setInputFiles(f);
  await p.getByText("Check product").click();
  await expect(p.getByText("Check your match")).toBeVisible();
  await p.getByText("Yes, view result").click();
  await expect(p.locator("h1")).toHaveText("Oat Milk");
});
test("real on-device OCR and unknown text", async ({ page: p }) => {
  await p.goto("./#upload");
  for (const name of ["UNKNOWN BRAND", "OAT MILK"]) {
    const url = await p.evaluate((text) => {
      const c = document.createElement("canvas");
      c.width = 800;
      c.height = 220;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 800, 220);
      ctx.fillStyle = "black";
      ctx.font = "bold 70px Arial";
      ctx.fillText(text, 30, 130);
      return c.toDataURL();
    }, name);
    await p
      .getByTestId("file")
      .setInputFiles({
        name: "pack.png",
        mimeType: "image/png",
        buffer: Buffer.from(url.split(",")[1], "base64"),
      });
    await p.getByText("Check product").click();
    if (name.startsWith("UNKNOWN")) {
      await expect(p.getByRole("alert")).toContainText("Product not found", {
        timeout: 27000,
      });
      await p.getByText("Start again").click();
    } else
      await expect(p.getByText("Check your match")).toBeVisible({
        timeout: 27000,
      });
  }
});
test("simulated camera capture and stream cleanup", async ({
  page: p,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Uses the Chromium canvas stream fixture",
  );
  await p.addInitScript(() => {
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 480;
    const ctx = c.getContext("2d")!;
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: async () => {
          const stream = c.captureStream(15);
          setInterval(() => {
            ctx.fillStyle = "green";
            ctx.fillRect(0, 0, 480, 480);
            document.body.dataset.videoState = stream.getTracks()[0].readyState;
          }, 100);
          return stream;
        },
      },
    });
  });
  await p.reload();
  await p.getByText("Scan a product", { exact: true }).first().click();
  await p.getByText("Take photo").click();
  await expect(p.locator("body")).toHaveAttribute("data-video-state", "ended");
  await expect(p.locator(".previews img")).toHaveCount(1);
});
