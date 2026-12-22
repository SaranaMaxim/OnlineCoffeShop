import { Fragment } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownWideNarrow, ChevronLeft, ChevronRight } from 'lucide-react'
import { useFilters, useProducts } from '../../api/catalog'
import Filters from '../../components/Filters/Filters'
import ProductCard from '../../components/ProductCard/ProductCard'
import '@fontsource/yanone-kaffeesatz/600.css'
import '@fontsource/yanone-kaffeesatz/700.css'
import './Catalog.scss'

const sorts = {
  popular: 'По популярности', price_asc: 'Сначала дешевле', price_desc: 'Сначала дороже',
  rating: 'По рейтингу', newest: 'По новизне', name: 'По названию',
}

function productCount(total) {
  const form = new Intl.PluralRules('ru').select(total)
  return total + ' ' + ({ one: 'товар', few: 'товара' }[form] ?? 'товаров')
}

export default function Catalog() {
  const [search, setSearch] = useSearchParams()
  const params = Object.fromEntries(search)
  const filters = useFilters()
  const products = useProducts(params)
  const options = filters.data
  const meta = products.data?.pages.at(-1).meta
  const items = products.data?.pages.flatMap(page => page.data)
  const pageNumbers = Array.from({ length: meta?.pages || 0 }, (_, i) => i + 1)
    .filter(page => page === 1 || page === meta.pages || Math.abs(page - meta.page) <= 1
      || (meta.page === 1 && page === 3) || (meta.page === meta.pages && page === meta.pages - 2))
  const failed = filters.isError || products.isError

  function update(changes) {
    const next = new URLSearchParams(search)
    next.delete('page')
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setSearch(next)
    if (changes.page) window.scrollTo(0, 0)
  }

  return (
    <div className="catalog">
      <div className="catalog-title">
        <div className="container">
          <h1>Каталог кофе</h1>
          <span aria-live="polite">{meta && productCount(meta.total)}</span>
        </div>
      </div>
      <div className="container layout">
        {options && <Filters options={options} params={params} update={update} />}
        <section className="results" aria-label="Товары">
          {options && <div className="tools">
            <div className="tabs">
              {options.tab.map(({ value, label }) => (
                <button key={value} aria-pressed={(params.tab || 'all') === value}
                  onClick={() => update({ tab: value === 'all' ? '' : value })}>{label}</button>
              ))}
            </div>
            <label className="sort">
              {sorts[params.sort] || 'Сортировка'} <ArrowDownWideNarrow />
              <select aria-label="Сортировка" value={params.sort || ''}
                onChange={event => update({ sort: event.target.value })}>
                <option disabled value="">Сортировка</option>
                {Object.entries(sorts).map(([value, name]) =>
                  <option key={value} value={value}>{name}</option>)}
              </select>
            </label>
          </div>}
          {failed && <div className="notice" role="alert">
            Не удалось загрузить каталог.
            <button onClick={() => {
              if (filters.isError) filters.refetch()
              if (products.isFetchNextPageError) products.fetchNextPage()
              else if (products.isError) products.refetch()
            }}>Повторить</button>
            <button onClick={() => setSearch({})}>Сбросить параметры</button>
          </div>}
          {!failed && (!options || !items) && <p role="status">Загружаем кофе…</p>}
          {items?.length === 0 && <div className="notice">
            Кофе не найден. <button onClick={() => setSearch({})}>Показать весь каталог</button>
          </div>}
          {options && items && <div className="products">
            {items.map(product => <ProductCard key={product.id} product={product} options={options} />)}
          </div>}
          {meta?.pages > 1 && <nav aria-label="Страницы каталога" className="pages">
            <button aria-label="Предыдущая страница" disabled={meta.page === 1}
              onClick={() => update({ page: meta.page - 1 })}><ChevronLeft /></button>
            {pageNumbers.map((page, index) => (
              <Fragment key={page}>
                {page - pageNumbers[index - 1] > 1 && <span>…</span>}
                <button aria-current={page === meta.page ? 'page' : undefined}
                  onClick={() => update({ page })}>{page}</button>
              </Fragment>
            ))}
            <button aria-label="Следующая страница" disabled={!products.hasNextPage}
              onClick={() => update({ page: meta.page + 1 })}><ChevronRight /></button>
            {products.hasNextPage && <button className="more" disabled={products.isFetchingNextPage}
              onClick={() => products.fetchNextPage()}>
              {products.isFetchingNextPage ? 'Загрузка…' : 'Показать ещё'}
            </button>}
          </nav>}
        </section>
      </div>
    </div>
  )
}
