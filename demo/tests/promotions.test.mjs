import test from "node:test";
import assert from "node:assert/strict";
import {
  quote,
  selectPromotion,
  seed,
  createOrder,
  transition,
} from "../domain.js";

test("automatic promotion applies above the minimum, while an explicit coupon never stacks", () => {
  const automatic = quote({ classic: 3 });
  assert.equal(automatic.subtotal, 25500);
  assert.equal(automatic.discount, 3825);
  assert.equal(automatic.promotionId, "menu");
  const coupon = quote({ classic: 3 }, "demo20", "Delivery");
  assert.equal(coupon.discount, 5100);
  assert.equal(coupon.shipping, 1500);
  assert.equal(coupon.total, 21900);
  assert.equal(quote({ classic: 2 }).discount, 0);
});
test("promotion validity has an inclusive start and exclusive end", () => {
  const rules = [
    {
      id: "test",
      name: "Test",
      code: "TEST",
      percentage: 20,
      from: "2026-12-01T12:00:00Z",
      until: "2026-12-01T13:00:00Z",
    },
  ];
  assert.equal(
    selectPromotion(100, "TEST", { rules, now: new Date(rules[0].from) })
      .discount,
    20,
  );
  assert.throws(() =>
    selectPromotion(100, "TEST", { rules, now: new Date(rules[0].until) }),
  );
});
test("overnight schedules use the day on which the promotion started", () => {
  const rules = [
    {
      id: "night",
      code: null,
      percentage: 10,
      daysMask: 2,
      startMinute: 1320,
      endMinute: 120,
    },
  ];
  assert.equal(
    selectPromotion(100, "", {
      rules,
      timeZone: "UTC",
      now: new Date("2026-11-03T01:00:00Z"),
    }).discount,
    10,
  );
  assert.equal(
    selectPromotion(100, "", {
      rules,
      timeZone: "UTC",
      now: new Date("2026-11-03T03:00:00Z"),
    }).discount,
    0,
  );
});
test("coupon usage is reserved at creation and released by cancellation", () => {
  let data = seed();
  for (let i = 0; i < 3; i++)
    data = createOrder(
      { ...data, cart: { classic: 1 }, coupon: "DEMO20" },
      { method: "Efectivo" },
    );
  assert.throws(
    () =>
      createOrder(
        { ...data, cart: { classic: 1 }, coupon: "DEMO20" },
        { method: "Efectivo" },
      ),
    /agotado/,
  );
  data = transition(data, data.orders[0].id, "Cancelado");
  data = createOrder(
    { ...data, cart: { classic: 1 }, coupon: "DEMO20" },
    { method: "Efectivo" },
  );
  assert.equal(data.orders[0].discount, 1700);
});
test("automatic selection picks the best benefit and caps fixed discounts", () => {
  const rules = [
    { id: "a", code: null, percentage: 10 },
    { id: "b", code: null, fixed: 500 },
  ];
  assert.equal(selectPromotion(100, "", { rules }).discount, 100);
  assert.throws(() => selectPromotion(100, "MISSING", { rules }));
});
test("pickup has no delivery stage, and the stored discount survives later changes", () => {
  let data = createOrder(
    { ...seed(), cart: { classic: 3 }, coupon: "" },
    { method: "Efectivo" },
  );
  const id = data.orders[0].id;
  assert.equal(data.orders[0].discount, 3825);
  data = transition(data, id, "Aceptado");
  data = transition(data, id, "EnPreparacion");
  assert.throws(() => transition(data, id, "EnCamino"), /retiro/);
  data = transition(data, id, "Entregado");
  assert.equal(data.orders[0].discount, 3825);
  assert.equal(data.orders[0].payment, "Pendiente");
});
