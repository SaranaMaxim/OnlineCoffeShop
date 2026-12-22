import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь в каталог.</p>
      <Link className="button" to="/">Перейти в каталог</Link>
    </>
  )
}
