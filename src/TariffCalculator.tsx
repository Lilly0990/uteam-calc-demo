import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ─── Types ────────────────────────────────────────────────────────────────────

interface MonthEntry { 'формула': string; 'акція': boolean; 'акційна_формула'?: string }
interface CityData { 'ЦІНИ': unknown[][]; 'МІСЯЦЬ': Record<string, MonthEntry> }
interface TariffListItem { 'ЦІНА': string; 'НАЗВА': string; 'ОПИСАННЯ': string; 'СПИСОК': string[] }
interface TariffListCity {
  'ІНТЕРНЕТ': TariffListItem[]
  'ТЕЛЕБАЧЕННЯ': TariffListItem[]
  'ІНТЕРНЕТ + ТЕЛЕБАЧЕННЯ': TariffListItem[]
}
interface PricesData {
  'ТАРИФИ': Record<string, CityData>
  'СПИСОК ТАРИФІВ': Record<string, TariffListCity>
}

interface CardData {
  key: string
  nazva: string
  speed: string
  features: string[]
  monthlyPrice: number
  regularTotal: number
  promoTotal: number | null
}

// ─── Constants ────────────────────────────────────────────────────────────────

const BONUS_MONTHS: Record<number, number> = { 6: 1, 7: 1, 10: 2, 11: 1 }
const MONTH_OPTIONS = [1,2,3,4,5,6,7,8,9,10,11,12]

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, '')
}

function extractSpeed(list: string[]): string {
  const hit = list.find(s => /мб|гб/i.test(s))
  return hit ? stripHtml(hit).replace(/^інтернет\s*/i, '') : ''
}

function calcPrice(formula: string, price: number): number {
  const f = formula.trim()
  if (f === 'x') return price
  const m = f.match(/^x\s*\*\s*(\d+(?:\.\d+)?)$/)
  return m ? Math.round(price * Number(m[1])) : price
}

function fmt(n: number): string {
  return n.toLocaleString('uk-UA')
}

// ─── City Dropdown ────────────────────────────────────────────────────────────

function CityDropdown({ cities, city, onSelect }: { cities: string[]; city: string; onSelect: (c: string) => void }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fn = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const filtered = cities.filter(c => c.toLowerCase().includes(search.toLowerCase()))

  return (
    <div ref={ref} style={{ position: 'relative', width: 260, flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '9px 14px', borderRadius: 10, cursor: 'pointer',
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
          color: '#fff', fontSize: 13, fontWeight: 600,
        }}
      >
        <svg style={{ width: 13, height: 13, flexShrink: 0, color: '#e3200e' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'left' }}>{city || '...'}</span>
        <svg style={{ width: 13, height: 13, flexShrink: 0, color: 'rgba(255,255,255,0.3)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
            style={{
              position: 'absolute', zIndex: 100, top: 'calc(100% + 6px)', left: 0, right: 0,
              borderRadius: 12, overflow: 'hidden',
              background: '#1e1e1c', border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ padding: 8 }}>
              <input
                autoFocus
                placeholder="Пошук міста..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: 'none', outline: 'none', background: 'rgba(255,255,255,0.07)', color: '#fff', fontSize: 13 }}
              />
            </div>
            <ul style={{ maxHeight: 200, overflowY: 'auto', margin: 0, padding: '0 8px 8px', listStyle: 'none' }}>
              {filtered.map(c => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => { onSelect(c); setOpen(false); setSearch('') }}
                    style={{
                      width: '100%', padding: '8px 10px', textAlign: 'left', border: 'none', cursor: 'pointer', borderRadius: 8,
                      background: c === city ? 'rgba(227,32,14,0.1)' : 'transparent',
                      color: c === city ? '#e3200e' : 'rgba(255,255,255,0.6)',
                      fontWeight: c === city ? 700 : 400, fontSize: 13,
                    }}
                  >{c}</button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li style={{ padding: '12px', textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.25)' }}>Нічого не знайдено</li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Tariff Card ──────────────────────────────────────────────────────────────

function TariffCard({ card, months, featured }: { card: CardData; months: number; featured: boolean }) {
  const bonus = BONUS_MONTHS[months] ?? null
  const displayTotal = months > 1 ? (card.promoTotal ?? card.regularTotal) : null
  const strikeTotal  = months > 1 && card.promoTotal !== null ? card.regularTotal : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      style={{
        flex: '0 0 auto',
        width: 245,
        borderRadius: 22,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        background: featured ? 'linear-gradient(165deg, #1e100e 0%, #190d0c 100%)' : '#1a1a18',
        border: featured ? '1px solid rgba(227,32,14,0.28)' : '1px solid rgba(255,255,255,0.07)',
        boxShadow: featured
          ? '0 16px 56px rgba(227,32,14,0.14), 0 2px 8px rgba(0,0,0,0.5)'
          : '0 4px 20px rgba(0,0,0,0.35)',
        position: 'relative',
      }}
    >
      {/* Featured stripe */}
      {featured && (
        <div style={{
          background: 'linear-gradient(90deg, #e3200e, #ff3a22)',
          padding: '5px 0', textAlign: 'center',
          fontSize: 9, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#fff',
        }}>
          Найпопулярніший
        </div>
      )}

      {/* Header */}
      <div style={{ padding: featured ? '20px 22px 16px' : '22px 22px 16px' }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 21, fontWeight: 800, color: '#fff', letterSpacing: '-0.3px', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {card.nazva}
        </h3>
        <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#e3200e', letterSpacing: '-0.2px' }}>
          {card.speed}
        </p>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '0 22px' }} />

      {/* Price */}
      <div style={{ padding: '16px 22px', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, marginBottom: 2 }}>
          <span style={{ fontSize: 54, fontWeight: 800, lineHeight: 1, color: '#fff', letterSpacing: '-2px' }}>
            {fmt(card.monthlyPrice)}
          </span>
          <span style={{ paddingBottom: 7, fontSize: 12, color: 'rgba(255,255,255,0.32)', lineHeight: 1.35 }}>
            грн<br />/ міс
          </span>
        </div>

        {(displayTotal !== null || bonus) && (
          <div style={{ marginTop: 12 }}>
            {displayTotal !== null && (
              <div style={{
                background: featured ? 'rgba(227,32,14,0.1)' : 'rgba(255,255,255,0.05)',
                border: featured ? '1px solid rgba(227,32,14,0.2)' : '1px solid rgba(255,255,255,0.07)',
                borderRadius: 12, padding: '10px 14px',
              }}>
                <p style={{ margin: '0 0 3px', fontSize: 10, fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Разом за {months} міс.
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  {strikeTotal !== null && (
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', textDecoration: 'line-through' }}>
                      {fmt(strikeTotal)}
                    </span>
                  )}
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1 }}>
                    {fmt(displayTotal)}
                  </span>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>грн</span>
                </div>
              </div>
            )}
            {bonus && (
              <p style={{ margin: '8px 0 0', fontSize: 11, fontWeight: 700, color: '#e3200e' }}>
                +{bonus} {bonus === 1 ? 'місяць' : 'місяці'} у подарунок
              </p>
            )}
          </div>
        )}

        {/* Features */}
        {card.features.length > 0 && (
          <ul style={{ margin: '12px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            {card.features.slice(0, 4).map((f, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>
                <span style={{ flexShrink: 0, width: 13, height: 13, borderRadius: '50%', background: 'rgba(227,32,14,0.18)', color: '#e3200e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 7, fontWeight: 800, marginTop: 1 }}>✓</span>
                {f}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* CTA */}
      <div style={{ padding: '0 22px 22px' }}>
        <button
          type="button"
          style={{
            width: '100%', padding: '13px 0',
            borderRadius: 14, border: 'none', cursor: 'pointer',
            background: featured
              ? 'linear-gradient(135deg, #e3200e 0%, #ff3a22 100%)'
              : 'rgba(255,255,255,0.08)',
            boxShadow: featured ? '0 6px 22px rgba(227,32,14,0.35)' : 'none',
            color: featured ? '#fff' : 'rgba(255,255,255,0.7)',
            fontSize: 13, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
          }}
        >
          Підключитися
        </button>
      </div>
    </motion.div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function TariffCalculator() {
  const [data, setData] = useState<PricesData | null>(null)
  const [cities, setCities] = useState<string[]>([])
  const [city, setCity] = useState('')
  const [wantTV, setWantTV] = useState(false)
  const [months, setMonths] = useState(1)

  useEffect(() => {
    fetch('/prices.json').then(r => r.json()).then((d: PricesData) => {
      setData(d)
      const list = Object.keys(d['СПИСОК ТАРИФІВ'] ?? d['ТАРИФИ']).filter(k => k !== 'Місто')
      setCities(list)
      setCity(list[0] ?? '')
    })
  }, [])

  const cards = useMemo<CardData[]>(() => {
    if (!data || !city) return []

    const cityList = data['СПИСОК ТАРИФІВ']?.[city]
    if (!cityList) return []

    const listKey = wantTV ? 'ІНТЕРНЕТ + ТЕЛЕБАЧЕННЯ' : 'ІНТЕРНЕТ'
    const items: TariffListItem[] = cityList[listKey] ?? []
    if (items.length === 0) return []

    // fallback to 'Місто' template if city key has a typo mismatch
    const miesyats = (data['ТАРИФИ']?.[city] ?? data['ТАРИФИ']?.['Місто'])?.['МІСЯЦЬ']
    const me = miesyats?.[String(months)]
    if (!me) return []

    return items.map(item => {
      const basePrice = Number(item['ЦІНА'])
      const regularTotal = calcPrice(me['формула'], basePrice)
      const promoTotal = me['акційна_формула'] ? calcPrice(me['акційна_формула'], basePrice) : null
      return {
        key: item['НАЗВА'],
        nazva: item['НАЗВА'],
        speed: extractSpeed(item['СПИСОК']),
        features: item['СПИСОК'].map(stripHtml),
        monthlyPrice: basePrice,
        regularTotal,
        promoTotal,
      }
    })
  }, [data, city, wantTV, months])

  const featuredIdx = Math.floor(cards.length / 2)

  return (
    <section style={{ background: '#0f0f0e', minHeight: '100vh', padding: '56px 0 80px', position: 'relative' }}>

      {/* Glow */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: -200, right: -200, width: 700, height: 700, borderRadius: '50%', background: '#e3200e', opacity: 0.04, filter: 'blur(140px)' }} />
        <div style={{ position: 'absolute', bottom: -100, left: -100, width: 500, height: 500, borderRadius: '50%', background: '#e3200e', opacity: 0.025, filter: 'blur(120px)' }} />
      </div>

      <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 40px' }}>

        {/* ── Controls ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 16, flexWrap: 'wrap',
          padding: '0 0 24px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          marginBottom: 32,
        }}>

          {/* Left: category tabs */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: 100, padding: 4, gap: 2 }}>
            {[{ label: 'Інтернет', tv: false }, { label: 'Інтернет + ТБ', tv: true }].map(tab => {
              const active = tab.tv === wantTV
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setWantTV(tab.tv)}
                  style={{
                    padding: '10px 24px', borderRadius: 100, border: 'none', cursor: 'pointer',
                    background: active ? '#e3200e' : 'transparent',
                    boxShadow: active ? '0 4px 16px rgba(227,32,14,0.3)' : 'none',
                    color: active ? '#fff' : 'rgba(255,255,255,0.4)',
                    fontSize: 15, fontWeight: 700, transition: 'all 0.2s',
                  }}
                >{tab.label}</button>
              )
            })}
          </div>

          {/* Right: months + city */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

            {/* Month pills */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: 100, padding: 3, gap: 1 }}>
              {MONTH_OPTIONS.map(m => {
                const active = m === months
                const bonus = BONUS_MONTHS[m]
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonths(m)}
                    style={{
                      position: 'relative',
                      padding: '8px 14px', borderRadius: 100, border: 'none', cursor: 'pointer',
                      background: active ? 'rgba(255,255,255,0.14)' : 'transparent',
                      color: active ? '#fff' : 'rgba(255,255,255,0.45)',
                      fontSize: 13, fontWeight: active ? 700 : 500,
                      transition: 'all 0.18s', whiteSpace: 'nowrap', lineHeight: 1,
                    }}
                  >
                    {m}
                    {bonus ? (
                      <span style={{
                        position: 'absolute', top: 2, right: 1,
                        fontSize: 7, fontWeight: 800, color: '#e3200e', lineHeight: 1,
                      }}>+{bonus}</span>
                    ) : null}
                  </button>
                )
              })}
            </div>

            {/* City */}
            {data && <CityDropdown cities={cities} city={city} onSelect={setCity} />}
          </div>
        </div>

        {/* ── Cards ── */}
        <div className="tariff-scroll" style={{ overflowX: 'auto', paddingBottom: 20, paddingTop: 10 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={wantTV ? 'tv' : 'inet'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{ display: 'flex', gap: 16, minWidth: 'min-content', alignItems: 'flex-start' }}
            >
              {cards.length === 0
                ? <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.25)', padding: '60px 0' }}>Завантаження...</p>
                : cards.map((card, i) => (
                  <TariffCard key={card.key} card={card} months={months} featured={i === featuredIdx} />
                ))
              }
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
