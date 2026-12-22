import { useShop } from '../../store/shop'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import '@fontsource/yanone-kaffeesatz/400.css'
import logo from '../../assets/logo.svg'
import styles from './Header.module.scss'

export default function Header() {
  const cartCount = useShop(state => state.items.reduce((sum, item) => sum + item.quantity, 0))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''

  function handleSearch(event) {
    event.preventDefault()
    const q = event.currentTarget.elements.q.value.trim()
    const next = new URLSearchParams(params)
    next.delete('page')
    if (q) next.set('q', q)
    else next.delete('q')
    navigate({ pathname: '/', search: next.toString() })
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link className={styles.brand} to="/" aria-label="Tasty Coffee — каталог">
          <img src={logo} width="82" height="50" alt="" />
          <span>отличие в качестве</span>
        </Link>

        <form className={styles.search} role="search" onSubmit={handleSearch}>
          <input key={query} type="search" name="q" defaultValue={query}
            placeholder="Поиск" aria-label="Поиск кофе" />
          <button type="submit" aria-label="Найти">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.75" cy="8.75" r="6.25" />
              <path d="m13.25 13.25 4.25 4.25" />
            </svg>
          </button>
        </form>

        <Link className={styles.cart} to="/cart" aria-label={`Корзина, товаров: ${cartCount}`}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M1 2.5h2.3L6.5 13.6h9.2L18 5.7H4.4" />
            <circle cx="7" cy="17" r=".65" />
            <circle cx="15" cy="17" r=".65" />
          </svg>
          <span>{cartCount}</span>
        </Link>
      </div>
    </header>
  )
}
