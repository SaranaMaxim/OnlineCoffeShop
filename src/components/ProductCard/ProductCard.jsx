import { useState } from 'react'
import { Heart, Scale, Star, MessageCircleMore, ShoppingCart } from 'lucide-react'
import { useShop, remaining } from '../../store/shop'
import Quantity from '../CartItem/Quantity'
import './ProductCard.scss'

function ScaleDots({ title, score }) {
  return (
    <div aria-label={`${title}: ${score} из 10`}>
      {title}
      <div className="dots">
        {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < score ? 'filled' : ''} />)}
      </div>
    </div>
  )
}

export default function ProductCard({ product, options }) {
  const { id, name, variants, grinds } = product
  const { items, change, favorites, comparison, toggle } = useShop()
  const saved = items.find(row => row.id === id)
  const [variantId, setVariantId] = useState(saved?.variantId)
  const [grind, setGrind] = useState(saved?.grind || grinds[0] || '')
  const [warehouse, setWarehouse] = useState(saved?.warehouse || product.warehouses[0] || options.warehouse[0].value)
  const variant = variants.find(v => v.id === variantId) || variants.find(v => v.stock) || variants[0]
  const stock = variant.stock_by_warehouse[warehouse] || 0
  const label = (group, value) => options[group].find(option => option.value === value)?.label
  const item = {
    key: [variant.id, grind, warehouse].join(':'),
    id, name, variantId: variant.id, weight: variant.weight, grind, warehouse, stock,
    price: variant.price, image: 'https://wl-it.ru' + product.image,
    grindLabel: label('grind', grind), warehouseLabel: label('warehouse', warehouse),
  }
  const quantity = items.find(row => row.key === item.key)?.quantity
  const available = remaining(items, item) > 0
  const badges = [
    product.is_new && 'Новинка', product.is_weekly && 'Сорт недели',
    product.is_bestseller && 'Популярное', variant.old_price && 'Акция',
    product.is_recommended && 'Рекомендуем',
  ].filter(Boolean)

  return (
    <article className="coffee-card">
      <div className="overview">
        <div className="meta">
          <span>{label('category', product.category)}</span>
          <Star /> {product.rating} <MessageCircleMore /> {product.reviews_count}
        </div>
        <div className="name">
          <h2>{name}</h2>
          {badges.length > 0 && <div className="badges">
            {badges.map(badge => <span key={badge}>{badge}</span>)}
          </div>}
        </div>
        <div className="processing">{label('processing', product.processing)}</div>
        <div className="photo">
          <img src={item.image} alt={name} loading="lazy" />
          <span aria-label={`Оценка качества ${product.cupping_label}`}>{product.cupping_label}</span>
        </div>
        <p>{product.description}</p>
        <div className="scores">
          <ScaleDots title="Плотность" score={product.body_score} />
          <ScaleDots title="Кислотность" score={product.acidity_score} />
        </div>
      </div>
      <div className="weights">
        Вес
        {variants.map(v => (
          <button key={v.id} aria-pressed={variant.id === v.id} onClick={() => setVariantId(v.id)}>
            {v.weight} г {v.units && `· ${v.units} шт.`}
            {v.discount_percent > 0 && <sup>−{v.discount_percent}%</sup>}
          </button>
        ))}
      </div>
      <div className="choices">
        {grinds.length > 0 && <select aria-label="Помол" value={grind} onChange={e => setGrind(e.target.value)}>
          {grinds.map(g => <option key={g} value={g}>{label('grind', g)}</option>)}
        </select>}
        <select aria-label="Склад" value={warehouse} onChange={e => setWarehouse(e.target.value)}>
          {options.warehouse.map(w => <option key={w.value} value={w.value}>
            {w.value === 'saint-petersburg' ? 'СПб' : w.label} · {variant.stock_by_warehouse[w.value] || 0} шт.
          </option>)}
        </select>
      </div>
      <div className="actions">
        {quantity ? <div className="in-cart">
          <small>{variant.price} ₽ / шт.</small>
          <Quantity item={item} quantity={quantity} />
        </div> :
          <button className="buy" disabled={!available} onClick={() => change(item, 1)}
            aria-label={available ? `Добавить в корзину за ${variant.price} ₽` : 'Нет в наличии'}>
            {variant.old_price && <s>{variant.old_price}</s>}
            {variant.price} ₽ {available ? <ShoppingCart /> : '· Нет в наличии'}
          </button>}
        <button aria-label="Избранное" aria-pressed={favorites.includes(id)}
          onClick={() => toggle('favorites', id)}><Heart fill={favorites.includes(id) ? 'currentColor' : 'none'} /></button>
        <button aria-label="Сравнение" aria-pressed={comparison.includes(id)}
          onClick={() => toggle('comparison', id)}><Scale /></button>
      </div>
    </article>
  )
}
