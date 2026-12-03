# BurgerPedidos

[English](README.en.md) · [Español](README.md)

Tienda y panel interactivos con pedidos y pagos ficticios; sin registro ni cobros reales.

Plataforma gastronómica con tienda web/móvil en React Native y Expo, API en ASP.NET Core .NET 10, Entity Framework Core y SQL Server, y panel del negocio en React.

**[Probar demo pública](https://burgerpedidos-demo.nicogiron09.chatgpt.site)** · [Guía de demostración](demo/README.md)

## Capturas de la aplicación

Capturas de la demo pública con datos ficticios; sin operaciones reales.

![Panel del local con pedidos de ejemplo y sus estados](docs/screenshots/dashboard.png)

![Carrito y checkout con cupón, entrega y pago simulado](docs/screenshots/flujo-principal.png)


![Catálogo, favoritos y ranking calculado sobre los pedidos ficticios de esta sesión.](docs/screenshots/catalogo-y-ranking.png)

## Alcance de la demo pública

La demo del navegador refleja las reglas actuales: catálogo, favoritos persistidos, ranking de más pedidos de la sesión (sin cancelados), promoción automática del 15% desde $25.000, cupón DEMO20 sin acumulación (tres usos), delivery/retiro, estados de pago y pedido independientes, seguimiento, cancelación y recompra. Los datos ficticios se guardan solo en este navegador. Mercado Pago, transferencias, emails y WhatsApp son simulados; la demo no ejecuta transacciones SQL ni autenticación de producción.

La interfaz utiliza superficies planas, bordes de 1px, radios de 6px, fuentes del sistema e importes tabulares. Las capturas se regeneran a 1440×1080.

Validación: 138 controles backend con SQL Server real; 31 pruebas de estado mobile; 18 pruebas de dominio de la demo; tres recorridos Playwright con controles WCAG AA en escritorio y móvil. Consultá la [guía de la demo](demo/README.md) para reproducirlos y publicar.

## Estructura

- `demo/`: demostración comercial estática, aislada del backend y lista para compartir.

- `comercio-pedidos-mobile/`: storefront Expo y web, OTP, perfil, direcciones, historial, reorder, favoritos, promociones y seguimiento de pedidos.
- `gastronomia-saas/`: API, dominio, infraestructura, esquema SQL, pruebas, panel y Docker.

## Guías

- [Aplicación cliente](comercio-pedidos-mobile/README.md)
- [Backend](gastronomia-saas/README.md)
- [Panel del negocio](gastronomia-saas/PANEL.md)
- [Mercado Pago y Docker](gastronomia-saas/FASE4-MERCADOPAGO-DOCKER.md)
- [Checkout y retorno en Expo](comercio-pedidos-mobile/PAGOS-ONLINE-EXPO.md)

## Configuración

Instalar .NET SDK 10, Node.js y SQL Server (o Docker). Consultar las guías de cada módulo antes de iniciar. Las plantillas `.env.example` y `.env.template` no contienen secretos; completar la configuración local fuera de Git. No se incluyen bases de datos, comprobantes, buzones de correo ni credenciales.

## Estado de pagos

Integración Mercado Pago implementada. El entorno local usa pagos deshabilitados hasta configurar credenciales y URLs HTTPS. Falta validar el checkout sandbox en un celular con un development build instalado; Expo Go no registra el esquema personalizado.

## Verificación del cliente

```sh
cd comercio-pedidos-mobile
npm ci
npx tsc --noEmit
npm run lint
npm run test:state
```

Este repositorio contiene la adaptación gastronómica actual, sin el historial ni los módulos del proyecto retail de referencia.

## FinOps / Costos

[Default-safe external services, offline operation and hosting limits / Proveedores externos, ejecución offline y límites de hosting](FINOPS.md).
