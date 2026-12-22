import test from 'node:test'
import assert from 'node:assert/strict'
import { checkoutTotals, deliveries, matchesOrder, validateOrder } from '../src/utils/checkout.js'
import { totals } from '../src/utils/cart.js'

const valid = {
  firstName: 'Анна', lastName: 'Иванова', email: 'anna@example.org', phone: '+7 (123) 456-78-90',
  city: 'Алматы', street: 'Ленина', house: '1А', consent: 'on',
}
const rows = [
  { key: 'a', warehouse: 'moscow', price: 1200, regular: 1500, quantity: 1 },
  { key: 'b', warehouse: 'sochi', price: 800, quantity: 1 },
]
const order = totals(rows, true)

test('Контакты, адрес и согласие обязательны', () => {
  assert.deepEqual(validateOrder(valid), {})
  for (const key of Object.keys(valid)) {
    assert.ok(validateOrder({ ...valid, [key]: '' })[key])
  }
  assert.ok(validateOrder({ ...valid, phone: '+7 (123)' }).phone)
  assert.ok(validateOrder({ ...valid, email: 'anna@site' }).email)
})

test('Скидка не затрагивает доставку и не применяется дважды', () => {
  const result = checkoutTotals(order, deliveries[3], 'COFFEE10')
  assert.equal(result.shipping, 1800)
  assert.equal(result.total, 3600)
  assert.equal(result.discount, 500)
  assert.equal(checkoutTotals(result, deliveries[3], 'COFFEE10').total, 3600)
  assert.equal(checkoutTotals(order, deliveries[0], 'INVALID').total, order.total)
})

test('Бесплатная доставка от 6000 ₽ до промокода', () => {
  const large = totals([{ ...rows[0], quantity: 5 }], false)
  assert.equal(checkoutTotals(large, deliveries[0], 'TASTY15').total, 5100)
  assert.equal(checkoutTotals(large, deliveries[1], '').total, 6500)
})

test('Изменение выбора или количества делает прежний заказ недействительным', () => {
  assert.ok(matchesOrder(rows, order))
  assert.ok(!matchesOrder([{ ...rows[0], quantity: 2 }, rows[1]], order))
  assert.ok(!matchesOrder([{ ...rows[0], selected: false }, rows[1]], order))
  assert.ok(!matchesOrder([], undefined))
})
