import { money } from '../../utils/cart'

export default function OrderSummary({ summary, promo, children }) {
  return (
    <aside className="order-summary" aria-label="Итоги заказа">
      <div aria-live="polite">
        <h2>К оплате <span>{money(summary.total)}</span></h2>
        <dl>
          <div><dt>Товары</dt><dd>{money(summary.subtotal)}</dd></div>
          <div><dt>Доставка</dt><dd>{money(summary.shipping)}</dd></div>
        </dl>
        {promo}
        <dl>
          <div><dt>Сумма скидки</dt><dd>{money(summary.discount)}</dd></div>
          <div><dt>Общая сумма заказа</dt><dd>{money(summary.total)}</dd></div>
        </dl>
      </div>
      {children}
    </aside>
  )
}
