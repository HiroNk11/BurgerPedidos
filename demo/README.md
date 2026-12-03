# BurgerPedidos — public showcase

[English](../README.en.md) · [Español](../README.md) · [Open demo](https://burgerpedidos-demo.nicogiron09.chatgpt.site)

## Scope / Alcance

Static browser showcase of the current catalog, promotions, checkout and order lifecycle. Automatic 15% discount from $25,000; DEMO20 gives 20% for three non-cancelled orders. Discounts never stack. Rule evaluation supports validity windows, weekday masks and overnight schedules. Pickup skips delivery; order acceptance and payment approval remain independent. History, favorites, reordering and simulated notifications persist in this browser only.

Showcase estático del catálogo, promociones, checkout y ciclo de pedidos. Descuento automático del 15% desde $25.000; DEMO20 aplica 20% hasta tres pedidos no cancelados, sin acumular descuentos. Las reglas soportan vigencia, días y horarios nocturnos. Retiro omite reparto y aceptar un pedido no acredita su pago. Historial, favoritos, recompra y avisos simulados se guardan solo en este navegador.

All customer data is fictional. No API, OTP, SQL transactions, emails or actual payments are performed. / Todos los datos son ficticios: no se ejecutan API, OTP, transacciones SQL, emails ni pagos reales.

## Run and validate / Ejecutar y verificar

Node.js 24. Domain tests and build require no runtime dependencies; browser checks use dev-only Playwright and axe.

```sh
cd demo
npm ci
npm test
npm run build
npx playwright install chromium
npm run test:browser
node scripts/serve.mjs
```

Open http://127.0.0.1:8094. System fonts avoid external font requests. Source: `domain.js`, `app.js`, `style.css`, `theme-dark.css`. / Fuentes del sistema sin peticiones externas.

18 domain tests and three complete browser tests cover discount selection, expiry, caps, pickup/delivery, checkout, payment approval, lifecycle, persisted history, responsive layout and WCAG AA checks. To regenerate 1440×1080 images in `../docs/screenshots/`:

```powershell
$env:UPDATE_SCREENSHOTS='1'
npm run test:browser
```

## Publication / Publicación

The existing public URL is hosted on Sites. Preserve `.openai/hosting.json`, synchronize the tested demo source to that Site, build and deploy its saved version. GitHub CI validates the demo; pushing to GitHub does not automatically deploy Sites. No production credentials are required.

La URL pública existente está alojada en Sites. Conservar `.openai/hosting.json`, sincronizar la fuente verificada, compilar y desplegar la versión guardada. El CI valida la demo; un push a GitHub no actualiza Sites automáticamente. No se requieren credenciales de producción.

## Current release / Versión actual

The sales ranking sums quantities from non-cancelled fictional orders, updates after checkout, and is independent of saved favorites. Flat 1px surfaces and 6px corners retain existing accessible actions. Main CI exports `burger-static-demo` for one day; it does not automatically publish the separate Sites mirror. Sync the tested source and deploy the matching archive to update the existing public URL. No payment, notification or AI provider is called by this static build; [FINOPS](../FINOPS.md) remains unchanged.

El ranking suma cantidades de pedidos ficticios no cancelados y se actualiza al confirmar; los favoritos son independientes. CI en main exporta `burger-static-demo` durante un día, sin publicar automáticamente el espejo de Sites. Para actualizar la URL existente se sincroniza la fuente verificada y se despliega su archivo compilado. La demo no llama a pagos, notificaciones ni IA externos.
