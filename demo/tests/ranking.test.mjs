import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed, createOrder, transition, mostOrdered} from '../domain.js';
test('ranking counts quantities from session orders, excludes cancellations and leaves state unchanged', () => {
  const original=seed();
  const initial=JSON.stringify(original);
  assert.equal(mostOrdered(original.orders)[0].ordered,1);
  assert.equal(JSON.stringify(original),initial);
  let data=createOrder({...original,cart:{classic:3}},{method:'Efectivo'});
  assert.equal(mostOrdered(data.orders)[0].id,'classic');
  assert.equal(mostOrdered(data.orders)[0].ordered,3);
  data=transition(data,'demo-1042','Cancelado');
  assert.equal(mostOrdered(data.orders).some(p=>p.id==='classic'),false);
  assert.deepEqual(mostOrdered([]),[]);
});
