import { Link, NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header>
      <div className="container">
        <Link className="brand" to="/">Tasty Coffee</Link>
        <nav aria-label="Основная навигация">
          <NavLink to="/">Каталог</NavLink>
          <NavLink to="/cart">Корзина</NavLink>
        </nav>
      </div>
    </header>
  )
}
