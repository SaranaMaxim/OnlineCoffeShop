import { Link } from 'react-router-dom'

export default function Success() {
  return (
    <>
      <h1>Спасибо за заказ!</h1>
      <p>Мы свяжемся с вами для уточнения деталей.</p>
      <Link className="button" to="/">Перейти в каталог</Link>
    </>
  )
}
