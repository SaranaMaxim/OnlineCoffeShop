import { Link, Navigate, useLocation } from 'react-router-dom'
import OrderSummary from '../../components/OrderSummary/OrderSummary'
import { useShop } from '../../store/shop'
import { dispatchDate } from '../../utils/cart'

export default function Checkout() {
  const { state } = useLocation()
  const items = useShop(store => store.items)
  const selected = items.filter(item => item.selected !== false)
  const order = state?.summary
  if (!state?.agreed || !order?.selected.length || selected.length !== order.selected.length ||
    !order.selected.every(row => selected.some(item => item.key === row.key && item.quantity === row.quantity))) {
    return <Navigate to="/cart" replace />
  }

  return (
    <div className="basket">
      <div className="basket-title"><h1 className="container">Оформление заказа</h1></div>
      <div className="container cart-layout">
        <section className="cart-list">
          <h2>Состав заказа</h2>
          {order.selected.map(row => <p key={row.key}>
            {row.name} · {row.weight} г · {row.grindLabel} {row.warehouseLabel} · {row.quantity} шт.
          </p>)}
          {state.gift && <p>Подарок — {state.gift.name}, {state.gift.weight} г</p>}
          <p>Отправка {state.split ? 'по готовности' : 'одним заказом'}: {order.shipments.map(w => dispatchDate(w)).join(', ')}</p>
          <Link className="button" to="/cart">Вернуться в корзину</Link>
        </section>
        <OrderSummary summary={order} />
      </div>
    </div>
  )
}
