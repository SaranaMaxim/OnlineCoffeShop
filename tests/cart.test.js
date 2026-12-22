import test from 'node:test'
import assert from 'node:assert/strict'
import { totals, makeItem, remaining, replaceItem, dispatchDate } from '../src/utils/cart.js'

const row = { key: 'a', variantId: 'v', warehouse: 'moscow', stock: 5, quantity: 2, price: 500, regular: 600 }
const other = { ...row, key: 'b', warehouse: 'sochi', quantity: 1 }

test('Only selected products contribute to price, discount and shipments', () => {
  const summary = totals([row, { ...other, selected: false }], true)
  assert.equal(summary.total, 1200)
  assert.equal(summary.discount, 200)
  assert.deepEqual(summary.shipments, ['moscow'])
  assert.equal(totals([], false).total, 0)
})

test('One shipment uses the latest date and split shipment groups by warehouse', () => {
  const items = [other, row, row]
  assert.deepEqual(totals(items, false).shipments, ['sochi'])
  assert.equal(totals(items, true).shipping, 400)
  assert.equal(totals([...items, { ...other, quantity: 7 }], true).shipping, 0)
  assert.equal(dispatchDate('moscow', new Date(2026, 11, 31)), '01.01.2027')
})

test('Changing grind shares stock, changing warehouse merges matching rows', () => {
  const ground = { ...row, key: 'ground', grind: 'filter' }
  assert.equal(remaining([row, ground, other], row), 1)
  assert.equal(replaceItem([row, ground, { ...other, quantity: 2 }], { ...other, quantity: 2 }, row), null)
  const updated = replaceItem([row, other], other, row)
  assert.equal(updated.length, 1)
  assert.equal(updated[0].quantity, 3)
})

test('Volume pricing does not subtract the discount twice', () => {
  const variant = { weight: 250, price: 1264, discount_percent: 10, stock_by_warehouse: { moscow: 2 } }
  const product = { variants: [{ weight: 100, price: 562 }, variant] }
  const item = makeItem(product, { warehouse: [], grind: [] }, variant, 'beans', 'moscow')
  const result = totals([{ ...item, quantity: 1 }], false)
  assert.equal(result.discount, 141)
  assert.equal(result.goods, 1264)
})
