import { money, rules } from './cart.js'

export const deliveries = [
  { id: 'standard', label: `В пределах улиц Аль-Фараби — Достык — Райымбека — Саина. Бесплатно от ${money(rules.freeShipping)}, иначе ${money(rules.shipping)} за отправление.` },
  { id: 'outer', fee: 500, minimum: 6000, label: 'За пределами квадрата до улиц Мамыр — Кажимукана — Барибаева — Рыскулова. От 6 000 ₽, доставка 500 ₽.' },
  { id: 'other', fee: 700, label: 'В другой район Алматы. Демонстрационный тариф — 700 ₽.' },
  { id: 'express', fee: 900, label: 'Срочная доставка за 2 часа. Демонстрационный тариф — 900 ₽.' },
]

export const payments = [
  { id: 'visa', label: 'Безналичный расчёт — оплата на карту VISA (для физ. лиц)' },
  { id: 'cash', label: 'Оплата наличными в пункте выдачи или курьеру, г. Алматы' },
  { id: 'cod', label: 'Оплата наложенным платежом' },
  { id: 'invoice', label: 'Оплата по счёту для юр. лиц' },
]

export const promoCodes = new Map([['COFFEE10', 10], ['TASTY15', 15]])

export function checkoutTotals(order, delivery, code) {
  const shipping = delivery.fee === undefined ? order.shipping : delivery.fee * order.shipments.length
  const promoDiscount = Math.round(order.goods * (promoCodes.get(code) || 0) / 100)
  return {
    ...order, shipping, promoDiscount,
    discount: order.discount + promoDiscount,
    total: order.goods + shipping - promoDiscount,
  }
}

export function validateOrder(values) {
  const errors = {}
  for (const key of ['firstName', 'lastName', 'phone', 'email', 'city', 'street', 'house']) {
    if (!values[key]?.trim()) errors[key] = 'Заполните поле'
  }
  for (const key of ['firstName', 'lastName']) {
    if (!errors[key] && !/^\p{L}[\p{L}\p{M} ’'-]*$/u.test(values[key].trim())) {
      errors[key] = 'Используйте буквы, пробелы, дефис или апостроф'
    }
  }
  if (!errors.phone && !/^(?:\+7|7|8)\d{10}$/.test(values.phone.replace(/[\s()-]/g, ''))) {
    errors.phone = 'Введите номер в формате +7 (123) 456-78-90'
  }
  if (!errors.email && !/^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/.test(values.email.trim())) {
    errors.email = 'Введите адрес в формате name@example.ru'
  }
  if (!values.consent) errors.consent = 'Подтвердите согласие с условиями'
  return errors
}

export function matchesOrder(items, order) {
  const selected = items.filter(item => item.selected !== false)
  return Boolean(order?.selected?.length && selected.length === order.selected.length &&
    order.selected.every(row => selected.some(item => item.key === row.key && item.quantity === row.quantity)))
}
