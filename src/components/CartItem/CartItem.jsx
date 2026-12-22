import { useState } from 'react'
import { Heart, RefreshCw, Trash2 } from 'lucide-react'
import { useShop } from '../../store/shop'
import { dispatchDate, makeItem, money, replaceItem, remaining } from '../../utils/cart'
import Quantity from './Quantity'

export default function CartItem({ item, product, options, rows, gift, onReplace, onRemove }) {
  const { select, toggle, favorites, setItems } = useShop()
  const [error, setError] = useState('')
  const favorite = favorites.includes(item.id)
  const variant = product?.variants.find(v => v.id === item.variantId)
  const invalid = !gift && remaining(rows, item) < 0

  function edit(nextVariant = variant, grind = item.grind, warehouse = item.warehouse) {
    const next = makeItem(product, options, nextVariant, grind, warehouse)
    const updated = replaceItem(rows, item, next)
    if (!updated) {
      setError('Недостаточно упаковок на складе. Уменьшите количество или выберите другой склад.')
      return
    }
    setError('')
    setItems(updated)
  }

  return (
    <article className={gift ? "cart-item gift" : "cart-item"}>
      {!gift && <span className="dispatch">Отправка со склада {dispatchDate(item.warehouse)}</span>}
      <div className="cart-photo">
        <img src={item.image} alt={item.name} />
        {!gift && <input type="checkbox" aria-label={`Выбрать ${item.name}`}
          checked={item.selected !== false} onChange={event => select(item.key, event.target.checked)} />}
      </div>
      <h3>{item.name}</h3>
      {!gift && <Quantity className="cart-quantity" item={item} quantity={item.quantity} />}
      <div className="line-price">
        {!gift && item.regular > item.price && <s>{money(item.regular * item.quantity)}</s>}
        <strong>{gift ? 'Подарок' : money(item.price * item.quantity)}</strong>
      </div>
      <div className="cart-options">
        {gift ? <span>{item.weight} г · {item.grindLabel}</span> : variant && <>
          <div className="cart-weights">
            {product.variants.map(v => (
              <button key={v.id} aria-pressed={variant.id === v.id} onClick={() => edit(v)}
                disabled={!v.stock_by_warehouse[item.warehouse] && variant.id !== v.id}>
                {v.weight} г{v.discount_percent > 0 && <sup>−{v.discount_percent}%</sup>}
              </button>
            ))}
          </div>
          {product.grinds.length > 0 &&
            <select aria-label="Помол" value={item.grind} onChange={e => edit(variant, e.target.value)}>
              {options.grind.filter(g => product.grinds.includes(g.value)).map(g =>
                <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>}
          <select aria-label="Склад" value={item.warehouse}
            onChange={e => edit(variant, item.grind, e.target.value)}>
            {options.warehouse.map(w =>
              <option key={w.value} value={w.value} disabled={!variant.stock_by_warehouse[w.value]}>
                {w.label} · {variant.stock_by_warehouse[w.value] || 0} шт.
              </option>)}
          </select>
        </>}
      </div>
      <div className="cart-actions">
        {gift && <button onClick={onReplace}>Заменить <RefreshCw /></button>}
        <button aria-pressed={favorite} aria-label={`Избранное: ${item.name}`}
          onClick={() => toggle('favorites', item.id)}>
          <Heart fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <button aria-label={`Удалить ${gift ? 'подарок' : item.name}`} onClick={onRemove}><Trash2 /></button>
      </div>
      {!gift && (invalid || error) && <p role="alert">
        {invalid ? 'Остаток изменился. Уменьшите количество или удалите товар.' : error}
      </p>}
    </article>
  )
}
