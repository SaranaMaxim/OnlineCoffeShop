import { Link } from 'react-router-dom'

export default function Success() {
  return (
    <div className="basket">
      <div className="basket-title"><h1 className="container">Оформление заказа</h1></div>
      <div className="container empty-cart">
        <h2>Спасибо за заказ!</h2>
        <p>Мы свяжемся с вами в ближайшее время.</p>
        <Link className="button" to="/">Перейти в каталог</Link>
      </div>
    </div>
  )
}
