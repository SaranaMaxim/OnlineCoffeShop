export const rules = {
  shipping: 200,
  freeShipping: 6000,
  giftFrom: 1000,
  dispatchDays: { moscow: 1, 'saint-petersburg': 2, sochi: 3 },
}

export const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽'

export function dispatchDate(warehouse, today = new Date()) {
  const date = new Date(today)
  date.setDate(date.getDate() + rules.dispatchDays[warehouse])
  return date.toLocaleDateString('ru-RU')
}

export function makeItem(product, options, variant, grind, warehouse) {
  const label = (group, value) => options[group].find(option => option.value === value)?.label
  const base = product.variants.find(v => v.weight === 100)
  const regular = base && variant.discount_percent ? Math.round(base.price * variant.weight / 100) : variant.price
  return {
    key: [variant.id, grind, warehouse].join(':'),
    id: product.id, name: product.name, variantId: variant.id, weight: variant.weight,
    grind, warehouse, stock: variant.stock_by_warehouse[warehouse] || 0,
    price: variant.price, regular: Math.max(regular, variant.old_price || 0, variant.price),
    image: 'https://wl-it.ru' + product.image,
    grindLabel: label('grind', grind), warehouseLabel: label('warehouse', warehouse),
  }
}

export function remaining(items, item) {
  const reserved = items.reduce((sum, row) =>
    row.variantId === item.variantId && row.warehouse === item.warehouse
      ? sum + row.quantity : sum, 0)
  return item.stock - reserved
}

export function replaceItem(items, current, next) {
  const others = items.filter(row => row.key !== current.key)
  if (remaining(others, next) < current.quantity) return null
  const duplicate = others.find(row => row.key === next.key)
  const merged = {
    ...next,
    quantity: current.quantity + (duplicate?.quantity || 0),
    selected: current.selected !== false || (duplicate != null && duplicate.selected !== false),
  }
  return items.filter(row => row !== duplicate).map(row => row.key === current.key ? merged : row)
}

export function totals(items, split) {
  const selected = items.filter(item => item.selected !== false)
  const subtotal = selected.reduce((sum, row) => sum + (row.regular ?? row.price) * row.quantity, 0)
  const goods = selected.reduce((sum, row) => sum + row.price * row.quantity, 0)
  const warehouses = [...new Set(selected.map(row => row.warehouse))]
    .sort((a, b) => rules.dispatchDays[a] - rules.dispatchDays[b])
  const shipments = split ? warehouses : warehouses.slice(-1)
  const shipping = goods >= rules.freeShipping ? 0 : rules.shipping * shipments.length
  return { selected, subtotal, goods, shipments, discount: subtotal - goods, shipping, total: goods + shipping }
}
