import { expect, test } from "@playwright/test";

test("homepage search finds information pages without treating them as screeners", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1" &&
    route.request().method() === "GET"
      ? route.continue()
      : route.abort(),
  );
  await page.goto("/", { waitUntil: "networkidle" });
  const search = page.getByRole("searchbox", { name: /search tools/i });
  const interactive = page.locator("#tools");
  const info = page.getByRole("region", { name: "Matching information pages" });
  for (const [query, href] of [
    ["DASS-21", "/dass-21-depression-anxiety-stress"],
    ["  spin  ", "/spin-social-anxiety-test"],
    ["CRAFFT", "/crafft-substance-screening"],
  ]) {
    await search.fill(query);
    const match = info.locator(`a[href="${href}"]`);
    await expect(match).toBeVisible();
    await expect(match.getByText("Private", { exact: false })).toHaveCount(0);
    await expect(info).toContainText("no questionnaire or score");
    await expect(interactive.locator(`a[href="${href}"]`)).toHaveCount(0);
    await expect(page.getByText(/no matching tools or information pages/i)).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Depression & Mood", exact: true }).click();
  await expect(page.getByText(/no matching tools or information pages/i)).toBeVisible();
  await expect(info).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await search.fill("  PHQ-9  ");
  await expect(interactive.locator('a[href="/phq-9-depression-test"]')).toBeVisible();
  await search.fill("xyznoresultxyz");
  await expect(page.getByText(/no matching tools or information pages/i)).toBeVisible();
  await expect(info).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("region", { name: "About restricted instruments" })).toBeVisible();
});
