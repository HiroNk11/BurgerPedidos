import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
const destination =
  process.env.UPDATE_SCREENSHOTS === "1"
    ? resolve("../docs/screenshots")
    : resolve("test-results/captures");
async function capture(page, name) {
  await mkdir(destination, { recursive: true });
  await expect(page.locator("#toast")).not.toHaveClass(/visible/);
  await page.evaluate(
    () =>
      document.activeElement instanceof HTMLElement &&
      document.activeElement.blur(),
  );
  await page.screenshot({ path: resolve(destination, name) });
}
async function audit(page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([]);
}
test("catalog, automatic promotion, coupon, simulated checkout and delivery tracking", async ({
  page,
}) => {
  const errors = [],
    requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (/\/api\//.test(new URL(r.url()).pathname)) requests.push(r.url());
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < 3; i++)
    await page
      .getByRole("button", { name: "Agregar La Clásica", exact: true })
      .click();
  const cart = page.locator("#cart");
  await expect(cart).toContainText("Menú · 15%");
  await cart.getByLabel("¿Tenés un código?").fill("DEMO20");
  await cart.getByRole("button", { name: "Aplicar", exact: true }).click();
  await expect(cart).toContainText("DEMO20 · 20%");
  await expect(cart).not.toContainText("Menú · 15%");
  await cart.getByRole("button", { name: "Delivery", exact: true }).click();
  await cart.getByRole("button", { name: "Continuar pedido" }).click();
  await page.getByRole("radio", { name: /Mercado Pago/ }).check();
  await audit(page);
  await capture(page, "flujo-principal.png");
  await page.getByRole("button", { name: "Crear pedido de prueba" }).click();
  await expect(page.locator("#modal")).toContainText("#DEMO-1042");
  await page.getByRole("button", { name: "Procesar desde el panel" }).click();
  await page.getByRole("button", { name: "Simular webhook de pago" }).click();
  await page.getByRole("button", { name: "Simular pago aprobado" }).click();
  const order = page.locator(".order-card").filter({ hasText: "#DEMO-1042" });
  await expect(order).toContainText("Pagado");
  await expect(order).toContainText("Por confirmar");
  await order.getByRole("button", { name: "Aceptar pedido" }).click();
  await order.getByRole("button", { name: "Pasar a preparación" }).click();
  await expect(order).toContainText("En preparación");
  await audit(page);
  await capture(page, "dashboard.png");
  await page
    .getByRole("button", { name: "Vista cliente", exact: true })
    .click();
  await expect(page.locator(".tracker")).toContainText("En preparación");
  await page
    .getByRole("button", { name: "Panel del local", exact: true })
    .click();
  await order.getByRole("button", { name: "Marcar en camino" }).click();
  await order.getByRole("button", { name: "Marcar entregado" }).click();
  await expect(order).toContainText("Entregado");
  await page.reload();
  await page.getByRole("button", { name: "Mis pedidos", exact: true }).click();
  await expect(page.locator("#modal")).toContainText("#DEMO-1042");
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});
test("responsive storefront and business panel keep contrast and viewport width", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1080 : 844 });
    await page.goto("/");
    await audit(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Panel del local", exact: true })
      .click();
    await audit(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("favorites and sales ranking reflect only browser orders", async ({ page }) => {
  await page.goto("/");
  const ranking = page.getByRole("region", { name: "Más pedidos", exact: true });
  await expect(ranking).toContainText("Doble Bacon");
  await page.locator("#menu").scrollIntoViewIfNeeded();
  await capture(page, "catalogo-y-ranking.png");
  await page.getByRole("button", { name: "Filtrar mis favoritas" }).click();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Quitar de favoritos: La Clásica" }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Filtrar mis favoritas" }).click();
  for (let i=0;i<3;i++) await page.getByRole("button", {name:"Agregar La Clásica",exact:true}).click();
  await page.locator("#cart").getByRole("button", {name:"Continuar pedido"}).click();
  await page.getByRole("button", {name:"Crear pedido de prueba"}).click();
  await page.getByRole("button", {name:"Cerrar",exact:true}).click();
  await expect(ranking.locator("li").first()).toContainText("La Clásica");
  await expect(ranking.locator("li").first()).toContainText("3 unidades");
  await audit(page);
});
