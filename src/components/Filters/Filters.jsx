import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'

const groups = {
  acidity: 'Кислотность',
  body: 'Плотность',
  roast: 'Степень обжарки',
  flavor_group: 'Вкус',
  country: 'Страна произрастания',
  feature: 'Особенности кофе',
}

export default function Filters({ options, params, update }) {
  const [open, setOpen] = useState(() => window.matchMedia('(min-width: 961px)').matches)
  const selected = key => params[key]?.split(',') ?? []
  const count = Object.keys(groups).reduce((sum, key) => sum + selected(key).length, 0)

  function toggle(key, value) {
    const values = new Set(selected(key))
    if (values.has(value)) values.delete(value)
    else values.add(value)
    update({ [key]: [...values].join(',') })
  }

  return (
    <aside className="filters">
      <button className="filter-title" aria-expanded={open} onClick={() => setOpen(!open)}>
        Фильтры <SlidersHorizontal /> <span>{count}</span>
      </button>
      {open && <div className="filter-options">
        {Object.entries(groups).map(([key, title]) => (
          <details key={key} open>
            <summary>{title}</summary>
            {options[key].map(({ value, label }) => (
              <label key={value}>
                <input type="checkbox" checked={selected(key).includes(String(value))}
                  onChange={() => toggle(key, String(value))} />
                {label}
              </label>
            ))}
          </details>
        ))}
        <button className="reset" onClick={() => update(Object.fromEntries(
          Object.keys(groups).map(key => [key, ''])
        ))}>Сбросить фильтры</button>
        <button className="apply" onClick={() => setOpen(false)}>К товарам</button>
      </div>}
    </aside>
  )
}
