import { Link } from 'react-router-dom'

export default function Cart() {
  return (
    <>
      <h1>Корзина</h1>
      <p>В вашей корзине нет товаров</p>
      <Link className="button" to="/">Перейти в каталог</Link>
    </>
  )
}
