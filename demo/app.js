import {
  products,
  labels,
  active,
  quote,
  seed,
  createOrder,
  transition,
  payment,
  reorder,
  restore,
} from "./domain.js";
const key = "burgerclub-public-demo-v1";
let data;
try {
  data = restore(localStorage.getItem(key));
} catch {
  data = seed();
}
let view = "shop",
  category = "Todo",
  panel = "orders",
  onlyFavorites = false,
  storageNotice = false;
const $ = (s) => document.querySelector(s),
  esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const money = (n) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
const date = (s) =>
  new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(s));
const icons = {
  bag: '<path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  heart: '<path d="m12 20-8-8a5 5 0 0 1 8-6 5 5 0 0 1 8 6Z"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  refresh: '<path d="M20 9a8 8 0 1 0 0 6M20 3v6h-6"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
const icon = (name) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.bag}</svg>`;
const button = (text, action, cls = "", extra = "") =>
  `<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
const badge = (value) =>
  `<span class="badge ${value === "Pagado" || value === "Entregado" ? "green" : value === "Cancelado" ? "gray" : "amber"}">${esc(labels[value] || value)}</span>`;
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    if (!storageNotice) {
      storageNotice = true;
      toast(
        "Tu navegador no permite guardar la demo. Podés seguir probándola en esta pestaña.",
      );
    }
  }
}
let toastTimer;
function toast(message) {
  if ($("#modal").open) {
    let note = $("#modal .modal-status");
    if (!note) {
      note = document.createElement("p");
      note.className = "modal-status";
      note.setAttribute("role", "status");
      $("#modal").append(note);
    }
    note.textContent = message;
  }
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 4800);
}
function totals(q) {
  return `<div class="totals"><div><span>Productos</span><span>${money(q.subtotal)}</span></div>${q.discount ? `<div class="discount"><span>${esc(q.promotionName || "Descuento")}</span><span>−${money(q.discount)}</span></div>` : ""}<div><span>${q.delivery === "Delivery" ? "Envío de muestra" : "Retiro en el local"}</span><span>${q.shipping ? money(q.shipping) : "Gratis"}</span></div><div class="total"><span>Total</span><strong>${money(q.total)}</strong></div></div>`;
}
function render() {
  const count = Object.values(data.cart).reduce((s, n) => s + n, 0),
    pending = data.orders.filter(active).length;
  $("#app").innerHTML =
    `<div class="demo-strip"><span><b class="live-dot"></b>DEMO INTERACTIVA <span class="strip-note">· Pedidos y pagos simulados</span></span>${button(icon("refresh") + "<span>Reiniciar demo</span>", "reset", "reset", 'aria-label="Reiniciar demo"')}</div>
 <header class="header"><a class="brand" href="#" data-action="shop" aria-label="Burger Club, inicio"><span class="monogram">bc<span>®</span></span><span>BURGER<br>CLUB<span class="brand-caption">BUENAS BURGERS. BUENOS MOMENTOS.</span></span></a><nav class="view-switch" aria-label="Cambiar experiencia">${button(icon("bag") + "<span>Vista cliente</span>", "shop", view === "shop" ? "selected" : "", `aria-pressed="${view === "shop"}"`)}${button(icon("grid") + "<span>Panel del local</span>", "admin", view === "admin" ? "selected" : "", `aria-pressed="${view === "admin"}"`)}</nav><div class="header-right">${button(icon("user") + "<span>Cuenta demo</span>", "account", "account-button", 'aria-label="Mi cuenta de demostración"')}${button(icon("bag") + `<span>${count}</span>`, "cart", "bag-button", `aria-label="Ver carrito, ${count} productos"`)}</div></header>
 <main>${view === "shop" ? shop() : admin()}</main><footer class="footer"><span class="footer-logo">BURGER CLUB<span>®</span></span><span>Una muestra de todo lo que tu local puede hacer.</span><small>Datos ficticios · Guardado solo en este navegador · Sin cobros ni envíos</small></footer>${view === "shop" && count ? `<div class="mobile-cart">${button(`<span>Ver mi pedido · ${count}</span><strong>${money(quote(data.cart, data.coupon, data.delivery, { orders: data.orders }).total)} ${icon("arrow")}</strong>`, "cart", "primary")}</div>` : ""}`;
  document.title =
    view === "admin"
      ? "Panel del local · Burger Club Demo"
      : "Burger Club · Demo interactiva";
}
function shop() {
  const ongoing = data.orders.filter(active),
    filtered = products.filter(
      (p) =>
        (category === "Todo" || p.category === category) &&
        (!onlyFavorites || data.favorites.includes(p.id)),
    );
  return `<section class="hero"><div class="hero-content"><span class="eyebrow light"><i></i> EL ANTOJO TIENE CLUB</span><h1>Hamburguesas.<br><em>Hechas al momento.</em></h1><p>Elegí del catálogo, revisá el total y seguí tu pedido. Pagos de demostración, sin cobros reales.</p><div class="hero-actions"><a class="primary" href="#menu">Elegí tu burger ${icon("arrow")}</a><span>Delivery + take away</span></div></div><span class="hero-sticker">SMASH<br><b>THE DAY.</b><small>BURGER CLUB</small></span><div class="hero-bottom">HECHAS PARA DISFRUTAR. <span>NO PARA MIRAR.</span></div></section>
 <section class="walkthrough" aria-label="Cómo probar la demo"><div><span class="step-number">01</span><span><b>Armá tu pedido</b><small>Elegí tus favoritos del menú.</small></span></div><div><span class="step-number">02</span><span><b>Probá el checkout</b><small>Cupón, entrega y pago de muestra.</small></span></div><div><span class="step-number">03</span><span><b>Viví ambos lados</b><small>Procesalo desde el panel del local.</small></span></div></section>
 ${ongoing.length ? `<section class="active-orders" aria-label="Seguimiento de pedidos">${ongoing.map((o) => `<article class="tracker"><span class="tracker-icon">${icon("clock")}</span><div class="tracker-info"><small>TU PEDIDO ESTÁ EN MARCHA</small><strong>${esc(o.code)} · ${esc(labels[o.state])}</strong><span>${esc(labels[o.payment])} · ${o.delivery === "Delivery" ? "Delivery de muestra" : "Retiro en el local"}</span></div><div class="tracker-actions">${o.method === "PasarelaOnline" && o.payment !== "Pagado" ? button("Simular pago", "pay", "small-button", `data-id="${o.id}"`) : o.method === "TransferenciaCBU" && o.payment === "Pendiente" ? button("Probar comprobante", "receipt", "small-button", `data-id="${o.id}"`) : ""}${button("Ver en el panel " + icon("arrow"), "admin", "text-button")}</div></article>`).join("")}</section>` : ""}
 <div class="store-layout"><div class="menu-section" id="menu"><div class="section-heading"><div><span class="eyebrow">TU PRÓXIMO ANTOJO</span><h2>¿Qué se te antoja?</h2><p>Las de siempre. Las que vas a querer repetir.</p></div>${button(icon("clock") + " Mis pedidos", "history", "text-button")}</div><div class="category-bar"><div class="categories" role="group" aria-label="Categoría">${["Todo", "Burgers", "Papas", "Bebidas"].map((c) => button(c, "category", category === c ? "chip active" : "chip", `data-category="${c}" aria-pressed="${category === c}"`)).join("")}</div>${button(icon("heart") + "<span>Favoritas</span>", "favorites", onlyFavorites ? "favorite-filter active" : "favorite-filter", `aria-pressed="${onlyFavorites}" aria-label="Filtrar mis favoritas"`)}</div><div class="product-grid">${filtered.map(productCard).join("") || '<div class="empty"><h3>Tus favoritas van acá</h3><p>Tocá el corazón de un producto para guardarlo.</p></div>'}</div><div class="promo-banner"><div><span class="eyebrow">UN EXTRA PARA TU PRIMER ANTOJO</span><h3>Hoy se pide con un 20% menos.</h3><p>DEMO20: 3 usos. Sin cupón: 15% automático desde $25.000. No se acumulan.</p></div>${button("DEMO20 " + icon("arrow"), "coupon-promo", "coupon-ticket")}</div></div><aside class="cart" id="cart" aria-label="Tu pedido">${cartContents()}</aside></div>`;
}
function productCard(p) {
  const qty = data.cart[p.id] || 0,
    fav = data.favorites.includes(p.id);
  return `<article class="product-card"><div class="product-photo ${p.category === "Bebidas" ? "drink" : ""}"><img src="./assets/${p.image}" alt="${esc(p.name)}" loading="lazy" width="600" height="450">${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}${button(icon("heart"), "favorite", fav ? "heart-button on" : "heart-button", `data-id="${p.id}" aria-label="${fav ? "Quitar de" : "Agregar a"} favoritos: ${esc(p.name)}" aria-pressed="${fav}"`)}</div><div class="product-content"><span class="eyebrow">${p.category}</span><h3>${p.name}</h3><p>${p.description}</p><div class="product-bottom"><strong>${money(p.price)}</strong><div class="quantity">${qty ? button("−", "minus", "quantity-button", `data-id="${p.id}" aria-label="Quitar ${esc(p.name)}"`) + `<span>${qty}</span>` : ""}${button("+", "plus", "quantity-button add", `data-id="${p.id}" aria-label="Agregar ${esc(p.name)}" ${qty >= 20 ? "disabled" : ""}`)}</div></div></div></article>`;
}
function cartContents() {
  const q = quote(data.cart, data.coupon, data.delivery, {
    orders: data.orders,
  });
  return `<div class="cart-heading"><h2>Tu pedido</h2><span>${q.lines.reduce((s, l) => s + l.qty, 0)}</span></div><p class="cart-subtitle">Un buen momento está en camino.</p>${q.lines.length ? `<div class="cart-lines">${q.lines.map((l) => `<div class="cart-line"><img src="./assets/${products.find((p) => p.id === l.id).image}" alt="" width="52" height="52"><div><b>${l.name}</b><span>${l.qty} × ${money(l.price)}</span><div class="mini-quantity">${button("−", "minus", "", `data-id="${l.id}" aria-label="Reducir ${esc(l.name)}"`)}<span>${l.qty}</span>${button("+", "plus", "", `data-id="${l.id}" aria-label="Sumar ${esc(l.name)}" ${l.qty >= 20 ? "disabled" : ""}`)}</div></div><strong>${money(l.total)}</strong></div>`).join("")}</div><fieldset class="delivery"><legend>¿Cómo lo disfrutás?</legend>${["Retiro", "Delivery"].map((d) => button(`${d === "Retiro" ? icon("bag") : icon("pin")}${d === "Retiro" ? "Retiro gratis" : "Delivery"}`, "delivery", data.delivery === d ? "selected" : "", `data-delivery="${d}" aria-pressed="${data.delivery === d}"`)).join("")}</fieldset><form id="coupon-form" class="coupon-form"><label for="coupon">¿Tenés un código?</label><div><input id="coupon" name="coupon" placeholder="Probá DEMO20" value="${esc(data.coupon)}" maxlength="20" autocomplete="off"><button type="submit">Aplicar</button></div></form>${totals(q)}${button("Continuar pedido " + icon("arrow"), "checkout", "primary full")}<p class="safe-note">Demo sin cobros reales. No necesitás tus datos.</p>` : `<div class="empty-cart"><span>${icon("bag")}</span><h3>Le falta algo rico.</h3><p>Agregá una burger y empezá a armar tu próximo favorito.</p></div><div class="cart-tip"><b>Un tip para probar</b><p>Elegí una burger, sumá unas papas y usá el cupón <strong>DEMO20</strong>.</p></div>`}`;
}
function admin() {
  const orders = data.orders,
    ongoing = orders.filter(active);
  return `<div class="admin-layout"><aside class="admin-nav"><span class="eyebrow">TU NEGOCIO</span><h2>Todo a mano.</h2>${button(icon("bag") + " Pedidos <span>" + ongoing.length + "</span>", "panel-orders", panel === "orders" ? "selected" : "")}${button(icon("mail") + " Buzón demo <span>" + data.mail.length + "</span>", "panel-mail", panel === "mail" ? "selected" : "")}<div class="admin-note"><b>Vos tenés el control.</b><p>Aceptá un pedido, registrá el pago y avanzalo hasta la entrega. Cada cambio se refleja en la vista cliente.</p></div></aside><div class="admin-main"><div class="section-heading"><div><span class="eyebrow">EL PULSO DE TU LOCAL</span><h1>${panel === "mail" ? "Cada aviso, en un lugar." : "Cada pedido, bajo control."}</h1><p>${panel === "mail" ? "Correos de ejemplo. No se envían a ninguna dirección." : "De la primera notificación al último mordisco."}</p></div>${button("Volver a la tienda " + icon("arrow"), "shop", "outline")}</div><div class="metrics">${[
    {
      n: orders.filter((o) => o.state === "PendienteConfirmacion").length,
      label: "Por aceptar",
      icon: "bag",
      tone: "orange",
    },
    {
      n: orders.filter((o) => ["Aceptado", "EnPreparacion"].includes(o.state))
        .length,
      label: "En cocina",
      icon: "clock",
      tone: "green",
    },
    {
      n: ongoing.filter((o) => o.payment !== "Pagado").length,
      label: "Pagos por revisar",
      icon: "grid",
      tone: "blue",
    },
    {
      n: money(
        orders
          .filter((o) => o.payment === "Pagado" && o.state !== "Cancelado")
          .reduce((s, o) => s + o.total, 0),
      ),
      label: "Cobrado · demo",
      icon: "check",
      tone: "green",
    },
  ]
    .map(
      (m) =>
        `<article class="metric"><span class="metric-icon ${m.tone}">${icon(m.icon)}</span><span>${m.label}</span><strong>${m.n}</strong></article>`,
    )
    .join("")}</div>${
    panel === "mail"
      ? `<section class="mail-list">${data.mail.length ? data.mail.map((m) => `<article class="mail-card"><span class="mail-icon">${icon("mail")}</span><div><small>${date(m.date)} · Para: alex@example.com</small><h3>${esc(m.subject)}</h3><p>Hola, Alex. ${esc(m.subject)}. Podés ver su estado en Mis pedidos.</p><span class="badge green">Simulado · no enviado</span></div></article>`).join("") : '<div class="empty"><h3>Un buzón listo para avisarte</h3><p>Creá un pedido o aceptalo para generar un aviso de muestra.</p></div>'}</section>`
      : `<div class="kanban">${[
          {
            title: "Por aceptar",
            subtitle: "El primer paso es tuyo.",
            filter: (o) => o.state === "PendienteConfirmacion",
            tone: "orange",
          },
          {
            title: "En cocina y reparto",
            subtitle: "Cada antojo, a su tiempo.",
            filter: (o) =>
              ["Aceptado", "EnPreparacion", "EnCamino"].includes(o.state),
            tone: "green",
          },
          {
            title: "Finalizados",
            subtitle: "Hasta la próxima burger.",
            filter: (o) => !active(o),
            tone: "gray",
          },
        ]
          .map(
            (col) =>
              `<section class="kanban-column"><header><span class="column-dot ${col.tone}"></span><h2>${col.title}</h2><span>${orders.filter(col.filter).length}</span></header><p>${col.subtitle}</p>${orders.filter(col.filter).map(orderCard).join("") || '<div class="column-empty">No hay pedidos en esta etapa.</div>'}</section>`,
          )
          .join("")}</div>`
  }<p class="admin-footnote">Los estados del pedido y del pago son independientes. Aceptar un pedido no significa que esté pagado.</p></div></div>`;
}
function orderCard(o) {
  return `<article class="order-card"><div class="order-top"><strong>${esc(o.code)}</strong><small>${date(o.date)}</small></div><div class="order-badges">${badge(o.state)}${badge(o.payment)}</div><p class="order-customer">Alex <span>· cuenta de muestra</span></p><div class="order-items">${o.lines.map((l) => `<div><span>${l.qty}× ${esc(l.name)}</span><b>${money(l.total)}</b></div>`).join("")}</div>${o.discount ? `<div class="order-adjustment"><span>${esc(o.promotionName || "DEMO20 · 20%")}</span><b>−${money(o.discount)}</b></div>` : ""}${o.shipping ? `<div class="order-adjustment"><span>Envío de muestra</span><b>${money(o.shipping)}</b></div>` : ""}<div class="order-total"><span>${esc(labels[o.method])} · ${o.delivery}</span><strong>${money(o.total)}</strong></div>${o.address ? `<p class="address-note">${icon("pin")} ${esc(o.address)}</p>` : ""}<div class="order-actions">${o.state === "PendienteConfirmacion" ? button("Aceptar pedido " + icon("check"), "state", "primary full", `data-id="${o.id}" data-state="Aceptado"`) : o.state === "Aceptado" ? button("Pasar a preparación", "state", "primary full", `data-id="${o.id}" data-state="EnPreparacion"`) : o.state === "EnPreparacion" ? button(o.delivery === "Delivery" ? "Marcar en camino" : "Marcar entregado", "state", "primary full", `data-id="${o.id}" data-state="${o.delivery === "Delivery" ? "EnCamino" : "Entregado"}"`) : o.state === "EnCamino" ? button("Marcar entregado", "state", "primary full", `data-id="${o.id}" data-state="Entregado"`) : ""}${active(o) && o.payment !== "Pagado" ? (o.method === "PasarelaOnline" ? button("Simular webhook de pago", "pay", "outline full", `data-id="${o.id}"`) : button("Registrar cobro de muestra", "manual-pay", "outline full", `data-id="${o.id}"`)) : ""}${active(o) && o.payment !== "Pagado" ? button("Cancelar pedido", "cancel", "cancel-button", `data-id="${o.id}"`) : ""}</div>${!active(o) ? button("Volver a pedir " + icon("arrow"), "reorder", "text-button", `data-id="${o.id}"`) : ""}</article>`;
}
function showModal(content) {
  const dialog = $("#modal");
  dialog.innerHTML = `<button class="modal-close" data-action="close" aria-label="Cerrar">${icon("close")}</button>${content}`;
  const heading = dialog.querySelector("h2");
  if (heading) {
    heading.id = "demo-dialog-title";
    dialog.setAttribute("aria-labelledby", heading.id);
    dialog.removeAttribute("aria-label");
  } else {
    dialog.removeAttribute("aria-labelledby");
    dialog.setAttribute("aria-label", "Detalles de la demo");
  }
  if (!dialog.open) dialog.showModal();
}
function closeModal() {
  const dialog = $("#modal");
  if (dialog.open) dialog.close();
  dialog.innerHTML = "";
}
function checkout() {
  const q = quote(data.cart, data.coupon, data.delivery, {
    orders: data.orders,
  });
  if (!q.lines.length) {
    toast("Agregá algo rico primero.");
    return;
  }
  if (data.orders.length >= 100) {
    toast("Llegaste al límite de esta demo. Reiniciala para continuar.");
    return;
  }
  showModal(
    `<span class="eyebrow">EL ÚLTIMO PASO</span><h2>Ya casi está.</h2><p>Probá cómo compra tu cliente. Todos los datos de esta cuenta son ficticios.</p><form id="checkout-form"><div class="demo-customer">${icon("user")}<span><b>Alex · cuenta demo</b><small>alex@example.com · sin datos personales</small></span></div><div class="checkout-delivery">${icon("pin")}<span>${q.delivery === "Delivery" ? "Delivery · Av. Demo 123, Ciudad de ejemplo" : "Retiro en el local · sin costo"}</span></div><fieldset class="payment-options"><legend>Elegí un medio de pago</legend><label><input type="radio" name="method" value="Efectivo" checked><span><b>Efectivo</b><small>Se registra desde el panel del local.</small></span></label><label><input type="radio" name="method" value="TransferenciaCBU"><span><b>Transferencia</b><small>Probá un comprobante de muestra.</small></span></label><label><input type="radio" name="method" value="PasarelaOnline"><span><b>Mercado Pago · simulado</b><small>Sin pasarela real ni datos bancarios.</small></span></label></fieldset>${totals(q)}<button type="submit" class="primary full">Crear pedido de prueba ${icon("arrow")}</button><p class="safe-note">No se enviará a cocina, WhatsApp ni correo real.</p></form>`,
  );
}
function showHistory() {
  showModal(
    `<span class="eyebrow">TU HISTORIA CON EL CLUB</span><h2>Mis pedidos.</h2><p>Cuenta de demostración · precios ilustrativos.</p><div class="history-list">${data.orders.map((o) => `<article><div class="order-top"><strong>${esc(o.code)}</strong><small>${date(o.date)}</small></div><div class="order-badges">${badge(o.state)}${badge(o.payment)}</div><p>${o.lines.map((l) => `${l.qty}× ${esc(l.name)}`).join(" · ")}</p><div class="order-total"><strong>${money(o.total)}</strong>${!active(o) ? button("Volver a pedir", "reorder", "small-button", `data-id="${o.id}"`) : button("Ver en el panel", "admin", "text-button")}</div></article>`).join("")}</div>`,
  );
}
function paymentDialog(id) {
  const o = data.orders.find((o) => o.id === id);
  if (
    !o ||
    o.method !== "PasarelaOnline" ||
    !active(o) ||
    o.payment === "Pagado"
  )
    return;
  showModal(
    `<span class="eyebrow">EXPERIENCIA DE PAGO · DEMO</span><h2>Un pago, sin cobrar.</h2><p>En la aplicación real, el cliente abre Mercado Pago y el backend confirma el resultado mediante un webhook.</p><div class="payment-preview"><span>${esc(o.code)}</span><strong>${money(o.total)}</strong><span>Pago pendiente</span></div><p>Este botón representa la llegada de un webhook aprobado. No se abre una pasarela ni se solicita una tarjeta.</p>${button("Simular pago aprobado " + icon("check"), "approve", "primary full", `data-id="${o.id}"`)}${button("Volver sin pagar", "close", "outline full")}<p class="safe-note">Una redirección del checkout nunca confirma por sí sola el pago real.</p>`,
  );
}
function mutate(next, message) {
  data = next;
  persist();
  render();
  if (message) toast(message);
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target || target.disabled) return;
  event.preventDefault();
  const { action, id } = target.dataset;
  try {
    if (action === "close") {
      closeModal();
      return;
    }
    if (action === "shop" || action === "admin") {
      closeModal();
      view = action;
      panel = "orders";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (action === "cart") {
      if (view !== "shop") {
        view = "shop";
        render();
      }
      if (matchMedia("(max-width: 1000px)").matches) {
        showModal(
          `<span class="eyebrow">LO QUE ELEGISTE</span>${cartContents()}`,
        );
      } else $("#cart").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (action === "plus" || action === "minus") {
      const qty = (data.cart[id] || 0) + (action === "plus" ? 1 : -1);
      if (!products.some((p) => p.id === id) || qty > 20) return;
      data.cart = { ...data.cart };
      if (qty <= 0) delete data.cart[id];
      else data.cart[id] = qty;
      persist();
      render();
      if ($("#modal").open) {
        $("#modal").innerHTML =
          `<button class="modal-close" data-action="close" aria-label="Cerrar">${icon("close")}</button>${cartContents()}`;
      }
      return;
    }
    if (action === "category") {
      category = target.dataset.category;
      render();
      return;
    }
    if (action === "favorites") {
      onlyFavorites = !onlyFavorites;
      render();
      return;
    }
    if (action === "favorite") {
      data.favorites = data.favorites.includes(id)
        ? data.favorites.filter((p) => p !== id)
        : [...data.favorites, id];
      persist();
      render();
      return;
    }
    if (action === "delivery") {
      data.delivery = target.dataset.delivery;
      persist();
      render();
      if ($("#modal").open) showModal(cartContents());
      return;
    }
    if (action === "coupon-promo") {
      quote(data.cart, "DEMO20", data.delivery, { orders: data.orders });
      data.coupon = "DEMO20";
      persist();
      render();
      toast("Cupón DEMO20 aplicado: 20% de descuento en productos.");
      return;
    }
    if (action === "checkout") {
      checkout();
      return;
    }
    if (action === "history") {
      showHistory();
      return;
    }
    if (action === "account") {
      showModal(
        `<span class="eyebrow">BIENVENIDO AL CLUB</span><h2>Hola, Alex.</h2><p>Una cuenta de muestra, lista para explorar.</p><div class="profile-card">${icon("user")}<div><b>Alex · cuenta demo</b><p>alex@example.com</p></div></div><div class="profile-address"><b>Dirección guardada de ejemplo</b><p>Av. Demo 123 · Ciudad de ejemplo</p></div>${button("Mis pedidos " + icon("arrow"), "history", "primary full")}${button("Ver mis favoritas " + icon("heart"), "account-favorites", "outline full")}<p class="safe-note">En la app real, el acceso es por código OTP enviado a tu email. Esta demo no solicita ni guarda datos personales.</p>`,
      );
      return;
    }
    if (action === "account-favorites") {
      closeModal();
      view = "shop";
      onlyFavorites = true;
      category = "Todo";
      render();
      $("#menu").scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (action === "reorder") {
      closeModal();
      mutate(
        reorder(data, id),
        "Carrito reemplazado con los productos y precios actuales de la demo.",
      );
      view = "shop";
      render();
      $("#menu").scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (action === "pay") {
      paymentDialog(id);
      return;
    }
    if (action === "approve") {
      closeModal();
      mutate(
        payment(data, id, "approved"),
        "Webhook simulado recibido. Pago marcado como pagado.",
      );
      return;
    }
    if (action === "receipt") {
      showModal(
        `<span class="eyebrow">TRANSFERENCIA · DEMO</span><h2>Un comprobante de muestra.</h2><p>No subas documentos reales. Usaremos un comprobante ficticio para mostrar el circuito.</p><div class="receipt-example">${icon("check")}<b>TRANSFERENCIA DE EJEMPLO</b><strong>${money(data.orders.find((o) => o.id === id).total)}</strong><small>Sin banco, CBU ni operación real</small></div>${button("Adjuntar comprobante ficticio", "attach", "primary full", `data-id="${id}"`)}<p class="safe-note">Adjuntar un comprobante no confirma el cobro. Se revisa desde el panel.</p>`,
      );
      return;
    }
    if (action === "attach") {
      closeModal();
      mutate(
        payment(data, id, "receipt"),
        "Comprobante de muestra adjunto. El pago sigue pendiente de revisión.",
      );
      return;
    }
    if (action === "manual-pay") {
      showModal(
        `<span class="eyebrow">REVISIÓN DEL COBRO · DEMO</span><h2>Confirmá el ingreso.</h2><p>En el sistema real, el local debe verificar el dinero recibido antes de registrar el cobro.</p><div class="payment-preview"><span>${esc(data.orders.find((o) => o.id === id).code)}</span><strong>${money(data.orders.find((o) => o.id === id).total)}</strong></div>${button("Registrar cobro ficticio " + icon("check"), "manual-confirm", "primary full", `data-id="${id}"`)}<p class="safe-note">Solo modifica los datos de esta demostración.</p>`,
      );
      return;
    }
    if (action === "manual-confirm") {
      closeModal();
      mutate(payment(data, id, "manual"), "Cobro de muestra registrado.");
      return;
    }
    if (action === "state") {
      mutate(
        transition(data, id, target.dataset.state),
        "Pedido actualizado. Revisá el seguimiento en la vista cliente.",
      );
      return;
    }
    if (action === "cancel") {
      showModal(
        `<span class="eyebrow">PEDIDO DE DEMOSTRACIÓN</span><h2>¿Cancelar este pedido?</h2><p>Pasará a los pedidos finalizados. Podés crear otro para seguir probando.</p>${button("Sí, cancelar pedido", "cancel-confirm", "primary full", `data-id="${id}"`)}${button("Seguir con el pedido", "close", "outline full")}`,
      );
      return;
    }
    if (action === "cancel-confirm") {
      closeModal();
      mutate(transition(data, id, "Cancelado"), "Pedido cancelado.");
      return;
    }
    if (action === "panel-orders" || action === "panel-mail") {
      panel = action === "panel-mail" ? "mail" : "orders";
      render();
      return;
    }
    if (action === "reset") {
      showModal(
        `<span class="eyebrow">LISTO PARA OTRA PRESENTACIÓN</span><h2>¿Volvemos a empezar?</h2><p>Se borrarán los pedidos, favoritos, avisos y carrito de esta demo en tu navegador. La cuenta real no se modifica.</p>${button("Reiniciar demostración", "reset-confirm", "primary full")}${button("Conservar mi recorrido", "close", "outline full")}`,
      );
      return;
    }
    if (action === "reset-confirm") {
      closeModal();
      data = seed();
      view = "shop";
      category = "Todo";
      onlyFavorites = false;
      panel = "orders";
      persist();
      render();
      window.scrollTo({ top: 0 });
      toast("Demo reiniciada. Todo listo para mostrarla.");
    }
  } catch (error) {
    toast(error.message || "No pudimos completar la acción.");
  }
});
let submitting = false;
document.addEventListener("submit", (event) => {
  if (!["coupon-form", "checkout-form"].includes(event.target.id)) return;
  event.preventDefault();
  try {
    if (event.target.id === "coupon-form") {
      const coupon = new FormData(event.target).get("coupon") || "";
      quote(data.cart, coupon, data.delivery, { orders: data.orders });
      data.coupon = coupon.trim().toUpperCase();
      persist();
      render();
      if ($("#modal").open) showModal(cartContents());
      toast(
        data.coupon
          ? "Descuento aplicado. ¡Un 20% más rico!"
          : "Cupón quitado.",
      );
    } else if (!submitting) {
      submitting = true;
      const method = new FormData(event.target).get("method");
      data = createOrder(data, { method });
      persist();
      const o = data.orders[0];
      closeModal();
      render();
      showModal(
        `<span class="success-mark">${icon("check")}</span><span class="eyebrow">PEDIDO DE PRUEBA CREADO</span><h2>¡Ese antojo ya tiene código!</h2><div class="order-code-large">${o.code}</div><p>Tu carrito quedó libre. El pedido espera confirmación del local.</p><div class="whatsapp-preview"><b>Vista previa del mensaje de WhatsApp</b><p>Hola, Burger Club. Mi pedido es ${o.code}:<br>${o.lines.map((l) => `${l.qty}× ${esc(l.name)}`).join("<br>")}<br><strong>Total: ${money(o.total)}</strong></p><small>Solo una vista previa: no se envía ningún mensaje.</small></div>${button("Procesar desde el panel " + icon("arrow"), "admin", "primary full")}${o.method === "PasarelaOnline" ? button("Probar el pago online", "pay", "outline full", `data-id="${o.id}"`) : o.method === "TransferenciaCBU" ? button("Probar un comprobante", "receipt", "outline full", `data-id="${o.id}"`) : button("Volver a la tienda", "shop", "outline full")}`,
      );
      queueMicrotask(() => {
        submitting = false;
      });
    }
  } catch (error) {
    submitting = false;
    toast(error.message);
  }
});
$("#modal").addEventListener("click", (event) => {
  if (event.target === $("#modal")) {
    const r = $("#modal").getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      closeModal();
  }
});
window.addEventListener("storage", (event) => {
  if (event.key === key) {
    data = restore(event.newValue);
    closeModal();
    render();
    toast("La demo se actualizó desde otra pestaña.");
  }
});
render();
