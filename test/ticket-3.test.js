const assert = require('node:assert/strict');
const test = require('node:test');
const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

function orderFixture() {
  return { orders: [
    { id: 1001, date: '28/12/2021', customer: 'Meera Joshi' },
    { id: 1004, date: '30/01/2022', status: 'pending', coupon: 'SAVE10' },
    { id: 1008, date: '15/03/2022' }
  ] };
}

function ledgerFixture(totalSettled = 1200) {
  return {
    customers: [{ id: 1, openingBalance: 1000, totalBilled: 1432.01, totalSettled }],
    nextSettlementId: 501
  };
}

const orderIds = (list) => list.map((order) => order.id);

test('history sorts chronologically across months and years', () => {
  const db = orderFixture();
  assert.deepEqual(orderIds(orders.list(db)), [1008, 1004, 1001]);
  assert.deepEqual(orderIds(db.orders), [1001, 1004, 1008]);
});

test('ISO date-picker bounds include orders across months and include the end date', () => {
  const db = orderFixture();
  assert.deepEqual(orderIds(orders.list(db, { from: '2022-01-29', to: '2022-03-15' })), [1008, 1004]);
});

test('history supports combined status and case-insensitive coupon search', () => {
  assert.deepEqual(orderIds(orders.list(orderFixture(), { status: 'pending', search: ' save10 ' })), [1004]);
});

test('settlement converts a string amount before updating the balance', () => {
  const db = ledgerFixture();
  assert.equal(ledger.listCustomers(db)[0].balance, 1232.01);
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('numeric settlement records a payment and reduces the listed balance', () => {
  const db = ledgerFixture();
  const result = ledger.recordSettlement(db, 1, 500, 'cash', 'Partial payment');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(ledger.listCustomers(db)[0].balance, 732.01);
  assert.equal(db.settlements[0], result.settlement);
  assert.equal(result.settlement.mode, 'cash');
  assert.equal(result.settlement.note, 'Partial payment');
});

test('history handles mixed date formats and inclusive one-sided filters', () => {
  const db = orderFixture();
  db.orders.push({ id: 1009, date: '2022-03-15' });
  assert.deepEqual(orderIds(orders.list(db, { from: '15/03/2022' })), [1008, 1009]);
  assert.deepEqual(orderIds(orders.list(db, { to: '2022-01-30' })), [1004, 1001]);
});

test('settlement treats an existing numeric string total as money', () => {
  const db = ledgerFixture('1200.10');
  const result = ledger.recordSettlement(db, 1, '0.20');
  assert.equal(result.customer.totalSettled, 1200.30);
  assert.equal(result.customer.balance, 1231.71);
});

test('invalid settlements leave the in-memory ledger untouched', () => {
  for (const amount of ['abc', 'Infinity', true, [5], '0', -5]) {
    const db = ledgerFixture();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, ledgerFixture());
  }
});
