import { Link } from 'react-router-dom'
import { useShop } from '../../store/shop'
import Quantity from '../../components/CartItem/Quantity'
import './Cart.scss'

export default function Cart() {
  const items = useShop(state => state.items)
  return (
    <>
      <h1>Корзина</h1>
      {!items.length && <p>В вашей корзине нет товаров</p>}
      {items.map(item => (
        <article className="cart-row" key={item.key}>
          <img src={item.image} width="80" height="80" alt="" />
          <div>
            <strong>{item.name}</strong>
            <div>{[item.weight + ' г', item.grindLabel, item.warehouseLabel].filter(Boolean).join(' · ')}</div>
          </div>
          <Quantity item={item} quantity={item.quantity} />
          <strong>{item.price * item.quantity} ₽</strong>
        </article>
      ))}
      <Link className="button" to="/">Перейти в каталог</Link>
    </>
  )
}
