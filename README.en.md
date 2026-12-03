# BurgerPedidos

[English](README.en.md) · [Español](README.md)

An interactive storefront and business dashboard with fictional orders and payments. The public showcase requires no registration and performs no real charges.

The platform combines a React Native/Expo web/mobile storefront, an ASP.NET Core .NET 10 API, Entity Framework Core, SQL Server and a React business dashboard.

**[Open the public demo](https://burgerpedidos-demo.nicogiron09.chatgpt.site)** · [Demo guide](demo/README.md)

## Screenshots

These screenshots show fictional data in the public demo.

![Business dashboard with sample orders and status tracking](docs/screenshots/dashboard.png)

![Cart and checkout with coupon, delivery and simulated payment](docs/screenshots/flujo-principal.png)

## Public showcase scope

The browser demo mirrors the current ordering rules: catalog, persisted favorites, session-based most-ordered ranking (excluding cancelled orders), automatic 15% promotion from $25,000, non-stacking DEMO20 coupon (three uses), delivery/pickup, separate payment and order states, tracking, cancellation and reordering. Fictional data is stored only in this browser. Mercado Pago, transfers, emails and WhatsApp are simulated; the showcase does not exercise SQL transactions or production authentication.

The UI uses flat surfaces, 1px borders, 6px corners, system fonts and tabular amounts. The screenshots above are reproducibly captured at 1440×1080.

Validation: 138 backend checks including real SQL Server; 31 mobile state tests; 18 static-demo domain tests; three Playwright journeys with WCAG AA checks on desktop and mobile. See [the demo guide](demo/README.md) for reproduction and publication.

## Structure

- `demo/`: standalone static commercial showcase, separate from the backend.
- `comercio-pedidos-mobile/`: Expo/web storefront, OTP, profile, addresses, history, reordering, favorites, promotions and tracking.
- `gastronomia-saas/`: API, domain, infrastructure, SQL schema, tests, dashboard and Docker.

## Setup and module guides

Install .NET SDK 10, Node.js and SQL Server or Docker. Follow the module guides before starting:

- [Customer application](comercio-pedidos-mobile/README.md)
- [Backend](gastronomia-saas/README.md)
- [Business dashboard](gastronomia-saas/PANEL.md)
- [Mercado Pago and Docker](gastronomia-saas/FASE4-MERCADOPAGO-DOCKER.md)
- [Expo checkout and return URLs](comercio-pedidos-mobile/PAGOS-ONLINE-EXPO.md)

The `.env.example` and `.env.template` files contain no secrets. Complete local settings outside Git. Databases, receipts, mailboxes and credentials are not distributed.

## Payment status

Mercado Pago integration is implemented. Local payments remain disabled until credentials and HTTPS URLs are configured. Sandbox checkout on a physical phone with an installed development build still requires validation; Expo Go does not register the custom URL scheme.

## Client checks

```sh
cd comercio-pedidos-mobile
npm ci
npx tsc --noEmit
npm run lint
npm run test:state
```

This repository contains the current food-ordering adaptation, without the retail reference project's history or modules. Detailed module documents retain their original language; the main project overview is available in both languages.

## FinOps / Costos

[Default-safe external services, offline operation and hosting limits / Proveedores externos, ejecución offline y límites de hosting](FINOPS.md).

![Catalog, saved favorites and a ranking calculated from fictional session orders.](docs/screenshots/catalogo-y-ranking.png)
