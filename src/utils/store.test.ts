import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  calculateCartTotals,
  clampQuantity,
  clampSplitPercent,
  formatUSD,
  getNextFinish,
  removeCartItem,
  toggleWishlistFinish,
  updateCartItemQty,
} from './store';

const sampleItem = {
  finishId: 'sage' as const,
  finishName: 'Sage Green',
  name: 'Portable Blender',
  size: '15 oz' as const,
  price: 49,
  image: '/img/sage.jpg',
};

test('formatUSD formats dollar amounts cleanly', () => {
  assert.equal(formatUSD(49), '$49.00');
  assert.equal(formatUSD(59), '$59.00');
});

test('clampQuantity constrains invalid and out-of-range values', () => {
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(-4), 1);
  assert.equal(clampQuantity(2.7), 3);
  assert.equal(clampQuantity(45), 20);
  assert.equal(clampQuantity(Number.NaN), 1);
});

test('addItemToCart merges duplicate finish+size keys and separates distinct variants', () => {
  const afterFirst = addItemToCart([], sampleItem, 2);
  assert.equal(afterFirst.length, 1);
  assert.equal(afterFirst[0].qty, 2);

  const afterSecond = addItemToCart(afterFirst, sampleItem, 1);
  assert.equal(afterSecond.length, 1);
  assert.equal(afterSecond[0].qty, 3);

  const afterDifferentFinish = addItemToCart(
    afterSecond,
    { ...sampleItem, finishId: 'basalt', finishName: 'Basalt Black' },
    1
  );
  assert.equal(afterDifferentFinish.length, 2);

  const afterDifferentSize = addItemToCart(
    afterDifferentFinish,
    { ...sampleItem, size: '20 oz', price: 59 },
    1
  );
  assert.equal(afterDifferentSize.length, 3);
});

test('updateCartItemQty and removeCartItem maintain valid cart state', () => {
  const cart = addItemToCart([], sampleItem, 2);
  const key = cart[0].key;

  const decremented = updateCartItemQty(cart, key, -1);
  assert.equal(decremented[0].qty, 1);

  const emptied = updateCartItemQty(decremented, key, -1);
  assert.equal(emptied.length, 0);

  const removed = removeCartItem(cart, key);
  assert.equal(removed.length, 0);
});

test('calculateCartTotals computes quantities, subtotal, and free shipping threshold', () => {
  const oneUnit = calculateCartTotals(addItemToCart([], sampleItem, 1));
  assert.equal(oneUnit.totalQty, 1);
  assert.equal(oneUnit.subtotal, 49);
  assert.equal(oneUnit.remainingForFreeShipping, 26);
  assert.equal(oneUnit.qualifiesForFreeShipping, false);

  const twoUnits = calculateCartTotals(addItemToCart([], sampleItem, 2));
  assert.equal(twoUnits.totalQty, 2);
  assert.equal(twoUnits.subtotal, 98);
  assert.equal(twoUnits.remainingForFreeShipping, 0);
  assert.equal(twoUnits.qualifiesForFreeShipping, true);
});

test('toggleWishlistFinish adds and removes finish ids idempotently', () => {
  const added = toggleWishlistFinish([], 'sage');
  assert.deepEqual(added, ['sage']);
  const removed = toggleWishlistFinish(added, 'sage');
  assert.deepEqual(removed, []);
});

test('getNextFinish cycles cleanly across blender colorways', () => {
  const list = [
    { id: 'sage' as const },
    { id: 'basalt' as const },
    { id: 'glacier' as const },
  ];
  assert.equal(getNextFinish(list, 'sage').id, 'basalt');
  assert.equal(getNextFinish(list, 'glacier').id, 'sage');
});

test('clampSplitPercent clamps slider percentages between 0 and 100', () => {
  assert.equal(clampSplitPercent(-10), 0);
  assert.equal(clampSplitPercent(42), 42);
  assert.equal(clampSplitPercent(150), 100);
  assert.equal(clampSplitPercent(Number.NaN), 50);
});
