import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import OrderSummary from '../../components/OrderSummary/OrderSummary'
import { useShop } from '../../store/shop'
import { dispatchDate, money } from '../../utils/cart'
import { checkoutTotals, deliveries, matchesOrder, payments, promoCodes, validateOrder } from '../../utils/checkout'
import './Checkout.scss'

function Field({ name, label, error, size = 2, required = true, ...props }) {
  return (
    <div className={`field span-${size}`}>
      <label htmlFor={name}>
        <input id={name} name={name} placeholder=" " required={required}
          aria-invalid={Boolean(error)} aria-describedby={error ? name + '-error' : undefined} {...props} />
        <span>{label}{required && ' *'}</span>
      </label>
      {error && <small id={name + '-error'} role="alert">{error}</small>}
    </div>
  )
}

function Choices({ name, heading, choices, goods, onChange }) {
  return (
    <section className="form-panel" aria-labelledby={name}>
      <h2 id={name}>{heading}</h2>
      {choices.map((choice, index) => (
        <label className="choice" key={choice.id}>
          <input type="radio" name={name} value={choice.id} defaultChecked={index === 0}
            disabled={goods < choice.minimum} onChange={() => onChange?.(choice)} />
          {choice.label}
        </label>
      ))}
    </section>
  )
}

function Promo({ code, setCode, discount }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  function apply() {
    const next = text.trim().toUpperCase()
    if (!promoCodes.has(next)) {
      setError(next ? 'Такого промокода нет' : 'Введите промокод')
      return
    }
    setCode(next)
    setText(next)
  }

  return (
    <div className="promo">
      <div>
        <input aria-label="Промокод" placeholder="Введите промокод" value={text} readOnly={Boolean(code)}
          onChange={event => { setText(event.target.value); setError('') }}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              if (!code) apply()
            }
          }} />
        <button type="button" onClick={code ? () => { setCode(''); setText('') } : apply}>
          {code ? 'Удалить' : 'Применить'}
        </button>
      </div>
      {error && <small role="alert">{error}</small>}
      {code && <small role="status">Промокод {code} применён. Скидка {money(discount)}</small>}
    </div>
  )
}

export default function Checkout() {
  const { state } = useLocation()
  const navigate = useNavigate()
  // Validate on entry and submit. Removing the ordered items must not trigger a cart redirect.
  const [canEnter] = useState(() => state?.agreed && matchesOrder(useShop.getState().items, state.summary))
  const [delivery, setDelivery] = useState(deliveries[0])
  const [code, setCode] = useState('')
  const [errors, setErrors] = useState({})
  const order = state?.summary
  if (!canEnter) return <Navigate to="/cart" replace />

  const summary = checkoutTotals(order, delivery, code)

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const problems = validateOrder(Object.fromEntries(new FormData(form)))
    setErrors(problems)
    const first = Object.keys(problems)[0]
    if (first) {
      form.elements.namedItem(first).focus()
      return
    }
    const shop = useShop.getState()
    if (!matchesOrder(shop.items, order)) return navigate('/cart', { replace: true })
    shop.finishOrder()
    navigate('/success', { replace: true })
  }

  function clearError(event) {
    const { name } = event.target
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }))
  }

  return (
    <div className="basket checkout-page">
      <div className="basket-title"><h1 className="container">Оформление заказа</h1></div>
      <form className="container cart-layout" noValidate onSubmit={submit} onChange={clearError}>
        <div className="panels">
          <section className="form-panel">
            <h2>Получатель</h2>
            <div className="fields">
              <Field name="firstName" label="Имя" autoComplete="given-name" error={errors.firstName} />
              <Field name="lastName" label="Фамилия" autoComplete="family-name" error={errors.lastName} />
              <Field name="phone" label="Телефон" type="tel" autoComplete="tel"
                placeholder="+7 (123) 456-78-90" error={errors.phone} />
              <Field name="email" label="Электронная почта" type="email" autoComplete="email" error={errors.email} />
            </div>
          </section>
          <section className="form-panel">
            <h2>Комментарий к заказу</h2>
            <textarea name="comment" rows="1" aria-label="Комментарий к заказу" placeholder="Напишите комментарий" />
          </section>
          <section className="form-panel">
            <h2>Адрес доставки</h2>
            <div className="fields">
              <Field name="city" label="Город" defaultValue="Алматы" autoComplete="address-level2" error={errors.city} />
              <Field name="street" label="Улица" error={errors.street} />
              <Field name="house" label="Дом" size={1} error={errors.house} />
              <Field name="flat" label="Кв/офис" size={1} required={false} />
              <Field name="intercom" label="Домофон" size={1} required={false} />
              <Field name="entrance" label="Подъезд" size={1} required={false} />
              <Field name="floor" label="Этаж" size={1} required={false} />
              <textarea name="courier" rows="1" aria-label="Комментарий курьеру" placeholder="Комментарий курьеру" />
            </div>
          </section>
          <Choices name="delivery" heading="Условия доставки" choices={deliveries} goods={order.goods} onChange={setDelivery} />
          <Choices name="payment" heading="Способ оплаты" choices={payments} />
        </div>
        <OrderSummary summary={summary} promo={<Promo code={code} setCode={setCode} discount={summary.promoDiscount} />}>
          <details>
            <summary>Состав заказа и отправка</summary>
            {order.selected.map(row => <p key={row.key}>
              {row.name} · {row.weight} г · {row.grindLabel} {row.warehouseLabel} · {row.quantity} шт.
            </p>)}
            {state.gift && <p>Подарок — {state.gift.name}, {state.gift.weight} г</p>}
            <p>Отправка {state.split ? 'по готовности' : 'одним заказом'}: {order.shipments.map(w => dispatchDate(w)).join(', ')}</p>
            <Link to="/cart">Вернуться в корзину</Link>
          </details>
          <label>
            <input type="checkbox" name="consent" required aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'consent-error' : undefined} />
            Согласен с условиями обработки данных, пользовательского соглашения и оферты
          </label>
          {errors.consent && <small id="consent-error" role="alert">{errors.consent}</small>}
          <button type="submit" className="checkout">Оформить заказ</button>
        </OrderSummary>
      </form>
    </div>
  )
}
