import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
const png = (file: string) => ({
  name: "label.png",
  mimeType: "image/png",
  buffer: execFileSync("unzip", [
    "-p",
    "public/FoodPrint-labels.zip",
    file + ".png",
  ]),
});
async function scan(p: Page, ...files: string[]) {
  await p.getByTestId("file").setInputFiles(files.map(png));
  await p.getByRole("button", { name: "Read label", exact: true }).click();
  await expect(p.locator("textarea")).toBeVisible({ timeout: 30000 });
}
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});
test("browse by name, filter, follow grade details and clear history", async ({
  page: p,
}) => {
  await expect(p.locator(".tile .badge")).toHaveText(["A", "B", "C", "D"]);
  await p.getByText("Search by name").click();
  await p.getByRole("searchbox").fill("unknownfood");
  await p.getByText("Clear search").click();
  await expect(p.locator(".tile")).toHaveCount(32);
  await p.getByRole("button", { name: "Pasta", exact: true }).click();
  await expect(p.locator(".tile")).toHaveCount(4);
  await p.getByRole("button", { name: "All", exact: true }).click();
  await p.getByRole("searchbox").fill("oat mlk");
  await p.locator(".tile").first().click();
  await expect(p.locator("h1")).toHaveText("Oat Milk");
  await p.locator(".ingredients summary").click();
  await expect(p.locator(".ingredients .row")).toHaveCount(7);
  await p.getByText("About this grade").click();
  await expect(p.locator(".metric")).toHaveCount(4);
  await p.locator("summary").click();
  await expect(p.locator(".method .badge")).toHaveCount(5);
  await p.getByText("Back to product").click();
  await p.reload();
  await expect(p.locator(".selected")).toHaveText("A");
  await p.getByRole("link", { name: "Recent", exact: true }).click();
  await expect(p.locator(".tile")).toHaveCount(1);
  await p.getByText("Clear", { exact: true }).click();
  await expect(p.getByText("No recent products")).toBeVisible();
});
test("only suggests similar products after viewing milk chocolate", async ({
  page: p,
}) => {
  await p.goto("./#item/17");
  await expect(p.locator("h1")).toHaveText("Milk Chocolate");
  await p.goto("./#item/0");
  await expect(p.locator("h1")).toHaveText("Oat Milk");
  await expect(p.locator(".info .outline")).toHaveText(
    /Compare with (Almond|Soy) Milk/,
  );
  await expect(p.locator(".tile strong")).toHaveCount(4);
  await p
    .getByRole("button", { name: "Compare products", exact: true })
    .click();
  await p.getByText("Browse", { exact: true }).click();
  await expect(p.locator(".tile")).toHaveCount(4);
  await p.getByText("Whole Milk", { exact: true }).click();
  await expect(p.locator(".swap h3")).toHaveText("75% lower emissions");
  await p.locator("select").first().selectOption("0");
  await expect(p.locator(".swap h3")).toHaveText("300% higher emissions");
  await p.getByText("Replace").last().click();
  await p.getByRole("button", { name: "Chocolate", exact: true }).click();
  await p.getByText("Milk Chocolate", { exact: true }).click();
  await expect(p.getByRole("alert")).toContainText("100 g and 100 ml");
  await expect(p.locator(".swap,.bars .gauge")).toHaveCount(0);
  await p.getByLabel("Remove Oat Milk").click();
  await p.getByText("Browse", { exact: true }).click();
  await p.getByRole("button", { name: "Granola", exact: true }).click();
  await p.getByText("Apricot Granola", { exact: true }).click();
  await expect(p.locator(".warning")).toBeVisible();
  await expect(p.locator(".bars .gauge")).toHaveCount(8);
  await p.getByText("Start over").click();
  await expect(p.locator(".vacant")).toHaveCount(2);
});
test("three then four items, complete from recent, rescan, restore and remove", async ({
  page: p,
}) => {
  await p.goto("./#item/4");
  await expect(p.locator(".result h1")).toHaveText("Whole Milk");
  await p.getByRole("link", { name: "Compare", exact: true }).click();
  await p.getByRole("button", { name: "3", exact: true }).click();
  await p.getByText("Whole Milk", { exact: true }).click();
  await p.getByText("Oat Milk", { exact: true }).first().click();
  await p.getByText("Soy Milk", { exact: true }).first().click();
  await expect(p.locator(".bars")).toHaveCount(12);
  await p.getByRole("button", { name: "4", exact: true }).click();
  await p.getByText("Almond Milk", { exact: true }).first().click();
  await p.reload();
  await expect(p.locator(".bars")).toHaveCount(16);
  await p.getByLabel("Rescan Whole Milk").click();
  await expect(p.locator(".step")).toHaveText("Scan product 1 of 4");
  await p.locator(".back").click();
  await p.getByLabel("Remove Oat Milk").click();
  await expect(p.locator(".nextStep .button")).toHaveText(
    "Scan product 2 of 4",
  );
});
test("real OCR of two anonymous panels, edit, confirm and compare", async ({
  page: p,
}) => {
  await p.goto("./#upload/0");
  await scan(p, "case-ingredients", "case-nutrition");
  await expect(p.locator(".match h3")).toHaveText("Oat Milk");
  await expect(p.getByLabel("Fat", { exact: true })).toHaveValue("1.5 g");
  await p.getByLabel("Fat", { exact: true }).fill("15 g");
  await expect(p.locator(".match")).toContainText("No verified sample match");
  await p.getByLabel("Fat", { exact: true }).fill("1.5 g");
  await p.getByText("Add to comparison").click();
  await p.getByText("Scan product 2 of 2").click();
  await scan(p, "05-Whole-Milk");
  await p.getByText("Add to comparison").click();
  await expect(p.locator(".swap")).toContainText(
    "0.12 kg CO₂e less per 100 ml",
  );
});
test("missing, unreadable, unmatched and ungraded images stay ungraded", async ({
  page: p,
}) => {
  await p.goto("./#upload");
  for (const file of ["case-partial", "case-blur", "case-unknown"]) {
    await scan(p, file);
    await expect(p.locator(".match")).toContainText("No verified sample match");
    await expect(p.locator(".badge")).toHaveCount(0);
    if (file === "case-partial")
      await expect(p.getByLabel("Salt", { exact: true })).toHaveValue("");
    if (file === "case-blur") await expect(p.getByRole("alert")).toBeVisible();
    await p.getByText("Retry scan", { exact: true }).click();
  }
  await scan(p, "32-Corn-Chips");
  await p.getByText("Confirm sample").click();
  await expect(p.locator(".info h2")).toHaveText("Grade unavailable");
});
test("denied camera, invalid upload, crop, rotate, replace and delete", async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: () =>
          Promise.reject(new DOMException("Denied", "NotAllowedError")),
      },
    }),
  );
  await p.reload();
  await p.goto("./#scan");
  await expect(p.getByRole("alert")).toContainText("Camera permission needed");
  await p
    .getByTestId("file")
    .setInputFiles({
      name: "bad.png",
      mimeType: "image/png",
      buffer: Buffer.from("bad"),
    });
  await expect(p.getByRole("alert")).toContainText("Unable to open");
  await p.getByTestId("file").setInputFiles(png("01-Oat-Milk"));
  await p.getByText("Crop", { exact: true }).click();
  await p.getByLabel("Left", { exact: true }).fill("4");
  await p.getByText("Apply crop").click();
  await p.getByText("Rotate", { exact: true }).click();
  await expect
    .poll(() =>
      p
        .locator(".photoBox img")
        .evaluate((img: HTMLImageElement) => img.naturalHeight),
    )
    .toBe(1190);
  const next = p.waitForEvent("filechooser");
  await p.getByText("Replace").click();
  await (await next).setFiles(png("case-ingredients"));
  await expect(p.locator(".photo")).toHaveCount(1);
  await p.getByLabel("Remove photo 1").click();
  await expect(p.locator(".drop")).toBeVisible();
});
test("help, samples, actual PNG download, and working example", async ({
  page: p,
}) => {
  await p.locator(".guide").click();
  await expect(p.locator(".reading")).toContainText(
    "not independently certified",
  );
  await p.getByText("Printable sample labels").click();
  await expect(p.locator(".labelGrid article")).toHaveCount(32);
  const next = p.waitForEvent("download");
  await p.getByText("Save", { exact: true }).first().click();
  expect((await next).suggestedFilename()).toMatch(/png$/);
  await p.getByText("Read label", { exact: true }).first().click();
  await p.getByRole("button", { name: "Read label", exact: true }).click();
  await expect(p.locator(".match h3")).toHaveText("Oat Milk", {
    timeout: 25000,
  });
});
test("consecutive comparison scans keep the slot and read sample images", async ({
  page: p,
}) => {
  await p.goto("./#upload/0");
  await p.getByText("Get sample labels").click();
  await p.getByText("Read label", { exact: true }).first().click();
  await p.getByRole("button", { name: "Read label", exact: true }).click();
  await p.getByText("Add and scan next").click({ timeout: 30000 });
  await expect(p.locator(".step")).toHaveText("Scan product 2 of 2");
  await scan(p, "01-Oat-Milk");
  await expect(p.locator(".match")).toContainText("Already selected");
  await p.getByText("Retry scan", { exact: true }).click();
  await scan(p, "07-Soy-Milk");
  await p.getByText("Add to comparison").click();
  await expect(p.locator(".slot h3")).toHaveText(["Oat Milk", "Soy Milk"]);
});
test("camera capture from a simulated video stream and track shutdown", async ({
  page: p,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Synthetic webcam test uses Chromium canvas capture",
  );
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: async () => {
          const canvas = document.createElement("canvas");
          canvas.width = 900;
          canvas.height = 520;
          const ctx = canvas.getContext("2d")!;
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, 900, 520);
          ctx.fillStyle = "#000";
          ctx.font = "42px Arial";
          ctx.fillText("Ingredients", 50, 130);
          ctx.fillText("Water, rolled oats, salt.", 50, 210);
          const stream = canvas.captureStream(10);
          (window as any).feed = stream;
          const id = setInterval(() => {
            ctx.fillText("Ingredients", 50, 130);
            if (!stream.active) clearInterval(id);
          }, 100);
          return stream;
        },
      },
    });
  });
  await p.reload();
  await p.goto("./#scan");
  await p.getByText("Take photo", { exact: true }).click();
  await expect(p.locator(".photoBox img")).toBeVisible();
  await expect
    .poll(() => p.evaluate(() => (window as any).feed.active))
    .toBe(false);
  await p.getByText("Read label", { exact: true }).click();
  await expect(p.locator("textarea")).toHaveValue(/rolled oats/, {
    timeout: 15000,
  });
  await expect(p.locator(".match")).toContainText("No verified sample match");
});
