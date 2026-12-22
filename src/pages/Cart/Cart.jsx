import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Info, Trash2 } from 'lucide-react'
import { useCartProducts, useFilters } from '../../api/catalog'
import { useShop } from '../../store/shop'
import { dispatchDate, makeItem, money, remaining, rules, totals } from '../../utils/cart'
import CartItem from '../../components/CartItem/CartItem'
import OrderSummary from '../../components/OrderSummary/OrderSummary'
import './Cart.scss'

function EmptyCart() {
  return (
    <div className="container empty-cart">
      <h2>В вашей корзине нет товаров</h2>
      <p>Мы подобрали для вас кофе, который может быть интересен</p>
      <Link className="button" to="/">Перейти в каталог</Link>
    </div>
  )
}

function CartContent({ products, options }) {
  const { items, setItems, split, setSplit, select, giftId, setGift } = useShop()
  const [agreed, setAgreed] = useState(false)
  const navigate = useNavigate()
  const byId = new Map(products.map(product => [product.id, product]))
  const rows = items.map(item => {
    const product = byId.get(item.id)
    const variant = product?.variants.find(v => v.id === item.variantId)
    if (!variant) return { ...item, stock: 0 }
    return { ...item, ...makeItem(product, options, variant, item.grind, item.warehouse) }
  })
  const summary = totals(rows, split)
  const selected = summary.selected
  const all = rows.length === selected.length
  const valid = selected.length > 0 && selected.every(row => remaining(rows, row) >= 0)
  const count = rows.reduce((sum, row) => sum + row.quantity, 0)
  const word = { one: 'товар', few: 'товара' }[new Intl.PluralRules('ru').select(count)] || 'товаров'

  // Gifts travel with a selected item, without adding a separate shipment.
  const gifts = []
  if (summary.goods >= rules.giftFrom) {
    for (const product of products) {
      const variant = product.variants.find(v => v.weight === 100)
      if (!variant || rows.some(row => row.id === product.id)) continue
      const warehouse = selected.find(row => variant.stock_by_warehouse[row.warehouse])?.warehouse
      if (warehouse) gifts.push(makeItem(product, options, variant, product.grinds[0], warehouse))
    }
  }
  const gift = giftId === false ? null : gifts.find(item => item.id === giftId) || gifts[0]

  function proceed() {
    if (!valid || !agreed) return
    navigate('/checkout', { state: { summary, gift, split, agreed } })
  }

  return (
    <div className="container cart-layout">
      <section className="cart-list">
        <div className="cart-heading">
          <h2>Ваша корзина <span>{count} {word}</span></h2>
          <button onClick={() => setItems([])}>Очистить корзину <Trash2 /></button>
        </div>
        <div className="cart-info">
          <Info />
          <div>
            {selected.length ? <div>
              {split ? 'Отправка по готовности' : 'Отправка одним заказом'}: {summary.shipments.map(w => dispatchDate(w)).join(', ')}.
            </div> : <div>Выберите товары для расчёта доставки.</div>}
            Доставка — {money(rules.shipping)} за отправление, в основной зоне бесплатно от {money(rules.freeShipping)}.
            Подарок от {money(rules.giftFrom)}.
          </div>
        </div>
        <div className="delivery">
          <label><input type="radio" name="delivery" checked={!split} onChange={() => setSplit(false)} />
            Доставить всё одним заказом после обжарки</label>
          <label><input type="radio" name="delivery" checked={split} onChange={() => setSplit(true)} />
            Доставить разными заказами по готовности</label>
        </div>
        <label className="select-all">
          <input type="checkbox" checked={all} onChange={event => select(null, event.target.checked)} />
          Выбрать все
        </label>
        {rows.map(item => (
          <CartItem key={item.key} item={item} product={byId.get(item.id)} options={options} rows={rows}
            onRemove={() => setItems(rows.filter(row => row.key !== item.key))} />
        ))}
        {gift && <CartItem gift item={gift} onRemove={() => setGift(false)}
          onReplace={() => setGift(gifts[(gifts.indexOf(gift) + 1) % gifts.length].id)} />}
        {!gift && gifts.length > 0 && <button className="restore" onClick={() => setGift(null)}>Вернуть подарок</button>}
      </section>
      <OrderSummary summary={summary}>
        <label>
          <input type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)} />
          Согласен с условиями обработки данных, пользовательского соглашения и оферты
        </label>
        <button className="checkout" disabled={!valid || !agreed} onClick={proceed}>Оформить заказ</button>
      </OrderSummary>
    </div>
  )
}

function FilledCart() {
  const products = useCartProducts()
  const filters = useFilters()
  if (products.isError || filters.isError) return (
    <div className="container" role="alert">
      Не удалось проверить цены и остатки. <button onClick={() => {
        products.refetch()
        filters.refetch()
      }}>Повторить</button>
    </div>
  )
  if (!products.data || !filters.data) return <p className="container" role="status">Проверяем цены и остатки…</p>
  return <CartContent products={products.data} options={filters.data} />
}

export default function Cart() {
  const empty = useShop(state => !state.items.length)
  return (
    <div className="basket">
      <div className="basket-title"><h1 className="container">Корзина</h1></div>
      {empty ? <EmptyCart /> : <FilledCart />}
    </div>
  )
}
