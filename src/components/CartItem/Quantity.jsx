import { Minus, Plus } from 'lucide-react'
import { remaining } from '../../utils/cart'
import { useShop } from '../../store/shop'
import styles from './Quantity.module.scss'

export default function Quantity({ item, quantity, className = '' }) {
  const change = useShop(state => state.change)
  const left = useShop(state => remaining(state.items, item))
  return (
    <div className={[styles.quantity, className].join(' ')}>
      <button aria-label="Уменьшить количество" onClick={() => change(item, -1)}><Minus size={16} /></button>
      {quantity}
      <button aria-label="Увеличить количество" disabled={left <= 0}
        onClick={() => change(item, 1)}><Plus size={16} /></button>
    </div>
  )
}
