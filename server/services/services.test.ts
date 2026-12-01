import test from 'node:test';
import assert from 'node:assert/strict';
import { MicroservicesStore, verifyPassword } from '../store';
import { createAuthToken, verifyAuthToken } from './authService';

test('MicroservicesStore seeds catalog with Kamran signature items and reserves inventory atomically', () => {
  const store = new MicroservicesStore(null);
  const products = store.getProducts();
  assert.equal(products.length, 6);
  const espresso = store.getProductById('espresso');
  assert.ok(espresso);
  assert.equal(espresso.price, 3.0);
  const initialStock = espresso.stock;

  const reserved = store.reserveInventory([{ productId: 'espresso', quantity: 5 }]);
  assert.equal(reserved, true);
  assert.equal(store.getProductById('espresso')?.stock, initialStock - 5);

  const overReserve = store.reserveInventory([{ productId: 'espresso', quantity: 999 }]);
  assert.equal(overReserve, false);
  assert.equal(store.getProductById('espresso')?.stock, initialStock - 5);

  const restocked = store.restockInventory('espresso', 10);
  assert.equal(restocked, initialStock + 5);
});

test('AuthService hashes passwords with scrypt and signs/verifies HMAC Bearer tokens', () => {
  const store = new MicroservicesStore(null);
  const user = store.createUser('Kamran', 'kamran@roastery.test', 'SecretBlend99!');
  assert.notEqual(user.passwordHash, 'SecretBlend99!');
  assert.equal(verifyPassword('SecretBlend99!', user.passwordHash, user.salt), true);
  assert.equal(verifyPassword('WrongPassword', user.passwordHash, user.salt), false);

  const token = createAuthToken(user);
  const payload = verifyAuthToken(token);
  assert.ok(payload);
  assert.equal(payload.sub, user.id);
  assert.equal(payload.email, 'kamran@roastery.test');

  // Tampered token must fail verification
  assert.equal(verifyAuthToken(`${token}tampered`), null);
});
