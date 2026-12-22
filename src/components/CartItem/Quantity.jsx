import { Minus, Plus } from 'lucide-react'
import { useShop, remaining } from '../../store/shop'
import styles from './Quantity.module.scss'

export default function Quantity({ item, quantity }) {
  const change = useShop(state => state.change)
  const left = useShop(state => remaining(state.items, item))
  return (
    <div className={styles.quantity}>
      <button aria-label="Уменьшить количество" onClick={() => change(item, -1)}><Minus size={16} /></button>
      {quantity}
      <button aria-label="Увеличить количество" disabled={left <= 0}
        onClick={() => change(item, 1)}><Plus size={16} /></button>
    </div>
  )
}
