import { Link } from 'react-router-dom'

export default function Checkout() {
  return (
    <>
      <h1>Оформление заказа</h1>
      <p>Скоро здесь появится форма заказа.</p>
      <Link className="button" to="/">Перейти в каталог</Link>
    </>
  )
}
