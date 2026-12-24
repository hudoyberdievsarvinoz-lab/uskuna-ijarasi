import { useEffect, useMemo, useRef, useState } from 'react'

const STORAGE = {
  equipment: 'dastgoh-equipment-v1',
  orders: 'dastgoh-orders-v1',
}

const categories = {
  cnc: { label: 'Raqamli boshqaruvli frezer (CNC)', emoji: '⚙️', art: 'art-cnc' },
  laser: { label: 'Tolali lazer (fiber)', emoji: '✳️', art: 'art-laser' },
  shoe: { label: 'Poyabzal pressi', emoji: '👞', art: 'art-shoe' },
  sewing: { label: 'Tikuv liniyasi', emoji: '🧵', art: 'art-sewing' },
  wood: { label: 'Yog‘och quritish', emoji: '🪵', art: 'art-wood' },
  paint: { label: 'Kukunli bo‘yash', emoji: '🎨', art: 'art-paint' },
}

const initialEquipment = [
  { id: 'eq-cnc', category: 'cnc', name: '3 o‘qli frezalash dastgohi (CNC)', city: 'Qo‘qon', price: 65000, description: 'Kompyuterda sonli boshqariladigan frezalash dastgohi; MDF, fanera va yog‘ochga aniq ishlov beradi.', rating: '4.9', reviews: 18, badge: 'MASHHUR', owner: 'Usta Abror' },
  { id: 'eq-laser', category: 'laser', name: 'Tolali lazer (fiber), 1.5 kW', city: 'Qo‘qon', price: 85000, description: 'Optik tola orqali uzatilgan lazer nuri bilan metall listlarni aniq kesadi.', rating: '5.0', reviews: 12, badge: 'YANGI', owner: 'Metal Pro' },
  { id: 'eq-sewing', category: 'sewing', name: 'Sanoat tikuv liniyasi', city: 'Marg‘ilon', price: 35000, description: 'Kichik partiya uchun tayyor tikuv joyi va overlok.', rating: '4.8', reviews: 9, badge: 'USTA TANLOVI', owner: 'Zilola tekstil' },
  { id: 'eq-shoe', category: 'shoe', name: 'Gidravlik poyabzal pressi', city: 'Farg‘ona', price: 55000, description: 'Taglikni bosish va shakl berish uchun press.', rating: '4.9', reviews: 7, badge: 'TEKSHIRILGAN', owner: 'Vodiy Poyabzal' },
  { id: 'eq-wood', category: 'wood', name: 'Yog‘och quritish kamerasi', city: 'Rishton', price: 42000, description: 'Namlikni nazorat qiluvchi issiq havo kamerasi.', rating: '4.7', reviews: 6, badge: 'QULAY NARX', owner: 'Rishton Yog‘och' },
  { id: 'eq-paint', category: 'paint', name: 'Kukunli bo‘yash kabinasi', city: 'Qo‘qon', price: 72000, description: 'Metall buyumlar uchun bo‘yash va pech xizmati.', rating: '4.9', reviews: 14, badge: 'MASHHUR', owner: 'Qo‘qon Metall' },
]

const categoryFilters = [
  ['all', 'Barchasi'],
  ['cnc', 'Raqamli frezer (CNC)'],
  ['laser', 'Tolali lazer'],
  ['shoe', 'Poyabzal'],
  ['sewing', 'Tikuvchilik'],
  ['wood', 'Yog‘och'],
  ['paint', 'Bo‘yash'],
]

function readStorage(key, fallback) {
  try {
    const saved = window.localStorage.getItem(key)
    if (saved === null) return fallback
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed)) return parsed
    console.error(`Dastgoh: ${key} ma’lumoti kutilgan formatda emas.`)
  } catch (error) {
    console.error(`Dastgoh: ${key} ma’lumotini o‘qib bo‘lmadi.`, error)
  }
  return fallback
}

function readEquipment() {
  const savedEquipment = readStorage(STORAGE.equipment, initialEquipment)
  const defaultsById = new Map(initialEquipment.map((item) => [item.id, item]))

  return savedEquipment
    .filter((item) => item && typeof item === 'object')
    .map((item) => defaultsById.has(item.id) ? { ...item, ...defaultsById.get(item.id) } : item)
}

function formatMoney(value) {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(value))
}

function getLocalDate() {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(`${value}T12:00:00`)
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
  return `${date.getDate()}-${months[date.getMonth()]} ${date.getFullYear()}`
}

function getRouteFromHash() {
  const route = window.location.hash.replace(/^#\/?/, '')
  return ['uskunalar', 'qanday-ishlaydi', 'hisoblagich', 'biznes-model'].includes(route) ? route : 'home'
}

function EquipmentCard({ item, onBook }) {
  const type = categories[item.category] ?? categories.cnc
  return (
    <article className="equipment-card">
      <div className={`equipment-art ${type.art}`}>
        <span className={`equipment-badge${item.isNew ? ' new-badge' : ''}`}>{item.isNew ? 'YANGI E’LON' : item.badge}</span>
        <span className="equipment-emoji" aria-hidden="true">{type.emoji}</span>
      </div>
      <div className="equipment-body">
        <div className="card-location">
          <span>{item.city} · {item.owner || 'Mahalliy ustaxona'}</span>
          <span className="card-rating">★ {item.rating || 'Yangi'} <small>{item.reviews ? `(${item.reviews})` : ''}</small></span>
        </div>
        <h3>{item.name}</h3>
        <p className="equipment-description">{item.description || type.label}</p>
        <div className="card-bottom">
          <div className="card-price">{formatMoney(item.price)} <small>so‘m / soat</small></div>
          <button className="card-book-button" type="button" onClick={() => onBook(item)}>Band qilish <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </article>
  )
}

function RevenueChart() {
  const width = 720
  const height = 205
  const left = 58
  const right = 704
  const top = 14
  const bottom = 168
  const revenues = Array.from({ length: 18 }, (_, index) => {
    const activeMachines = Math.round(10 + (60 * index) / 17)
    return activeMachines * 6 * 45_000 * 0.12
  })
  const max = Math.ceil(revenues.at(-1) / 500_000) * 500_000
  const points = revenues.map((value, index) => ({
    x: left + (index * (right - left)) / (revenues.length - 1),
    y: bottom - (value / max) * (bottom - top),
  }))
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const area = `${line} L ${right} ${bottom} L ${left} ${bottom} Z`

  return (
    <div className="chart" role="img" aria-label="18 oyda o‘sib boruvchi oylik platforma daromadi grafigi">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#829f87" stopOpacity=".23" />
            <stop offset="100%" stopColor="#829f87" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((tick) => {
          const y = top + (tick * (bottom - top)) / 3
          const value = max - (tick * max) / 3
          return (
            <g key={tick}>
              <line className="grid-line" x1={left} x2={right} y1={y} y2={y} />
              <text x={left - 8} y={y + 3} textAnchor="end">{value === 0 ? '0' : `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)} mln`}</text>
            </g>
          )
        })}
        <path className="chart-area" d={area} />
        <path className="chart-line" d={line} />
        {points.map((point, index) => (
          index % 3 === 0 || index === points.length - 1
            ? <circle className="chart-dot" key={index} cx={point.x} cy={point.y} r="3.3" />
            : null
        ))}
        {points.map((point, index) => index % 3 === 0 || index === points.length - 1
          ? <text key={`month-${index}`} x={point.x} y={190} textAnchor="middle">{index + 1}-oy</text>
          : null)}
      </svg>
    </div>
  )
}

function App() {
  const [equipment, setEquipment] = useState(readEquipment)
  const [orders, setOrders] = useState(() => readStorage(STORAGE.orders, []))
  const [activeCategory, setActiveCategory] = useState('all')
  const [area, setArea] = useState('all')
  const [hourlyRate, setHourlyRate] = useState(45_000)
  const [hoursPerDay, setHoursPerDay] = useState(4)
  const [daysPerMonth, setDaysPerMonth] = useState('22')
  const [booking, setBooking] = useState(null)
  const [bookingHours, setBookingHours] = useState(2)
  const [bookingDate, setBookingDate] = useState(getLocalDate)
  const [buyerName, setBuyerName] = useState('')
  const [buyerPhone, setBuyerPhone] = useState('')
  const [listingOpen, setListingOpen] = useState(false)
  const [ordersOpen, setOrdersOpen] = useState(false)
  const [notice, setNotice] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [page, setPage] = useState(getRouteFromHash)
  const bookingDialog = useRef(null)
  const listingDialog = useRef(null)
  const ordersDialog = useRef(null)

  const filteredEquipment = useMemo(() => equipment.filter((item) => (
    (activeCategory === 'all' || item.category === activeCategory)
    && (area === 'all' || item.city === area)
  )), [equipment, activeCategory, area])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE.equipment, JSON.stringify(equipment))
    } catch (error) {
      console.error('Dastgoh: e’lonlarni brauzerda saqlab bo‘lmadi.', error)
      setNotice({ message: 'E’lonlarni saqlashning imkoni bo‘lmadi. Brauzer xotirasi sozlamalarini tekshiring.', error: true })
    }
  }, [equipment])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE.orders, JSON.stringify(orders))
    } catch (error) {
      console.error('Dastgoh: buyurtmalarni brauzerda saqlab bo‘lmadi.', error)
      setNotice({ message: 'Buyurtmani saqlashning imkoni bo‘lmadi. Brauzer xotirasi sozlamalarini tekshiring.', error: true })
    }
  }, [orders])

  useEffect(() => {
    const dialogs = [
      [bookingDialog.current, Boolean(booking)],
      [listingDialog.current, listingOpen],
      [ordersDialog.current, ordersOpen],
    ]
    dialogs.forEach(([dialog, shouldOpen]) => {
      if (!dialog) return
      if (shouldOpen && !dialog.open) dialog.showModal()
      if (!shouldOpen && dialog.open) dialog.close()
    })
  }, [booking, listingOpen, ordersOpen])

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    function handleRouteChange() {
      setPage(getRouteFromHash())
      setMenuOpen(false)
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', handleRouteChange)
    return () => window.removeEventListener('hashchange', handleRouteChange)
  }, [])

  function navigateTo(route) {
    const nextHash = route === 'home' ? '#/' : `#/${route}`
    setMenuOpen(false)

    if (window.location.hash === nextHash) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    window.location.hash = nextHash
  }

  function showNotice(message, error = false) {
    setNotice({ message, error })
  }

  function openBooking(item) {
    setBooking(item)
    setBookingHours(2)
    setBookingDate(getLocalDate())
    setBuyerName('')
    setBuyerPhone('')
  }

  function submitBooking(event) {
    event.preventDefault()
    if (!booking) return
    const hours = Math.min(24, Math.max(1, Number(bookingHours) || 1))
    const order = {
      id: `order-${Date.now()}`,
      equipmentId: booking.id,
      equipmentName: booking.name,
      city: booking.city,
      date: bookingDate,
      hours,
      name: buyerName.trim(),
      phone: buyerPhone.trim(),
      total: booking.price * hours,
    }
    setOrders((current) => [order, ...current])
    setBooking(null)
    showNotice('Buyurtmangiz shu brauzerda saqlandi. Usta bilan vaqtni kelishib oling.')
  }

  function submitListing(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const category = String(form.get('category'))
    const item = {
      id: `listing-${Date.now()}`,
      category,
      name: String(form.get('title')).trim(),
      city: String(form.get('area')),
      price: Number(form.get('price')),
      description: String(form.get('description')).trim() || categories[category].label,
      owner: 'Yangi hamkor',
      badge: 'YANGI E’LON',
      isNew: true,
      rating: '',
      reviews: 0,
    }
    setEquipment((current) => [item, ...current])
    setActiveCategory('all')
    setArea('all')
    setListingOpen(false)
    event.currentTarget.reset()
    showNotice('Uskuna e’loni saqlandi va ro‘yxatga qo‘shildi.')
    navigateTo('uskunalar')
    window.setTimeout(() => document.getElementById('uskunalar')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  function submitSearch(event) {
    event.preventDefault()
    setActiveCategory(document.getElementById('search-category').value)
    document.getElementById('uskunalar')?.scrollIntoView({ behavior: 'smooth' })
  }

  function setCategory(category) {
    setActiveCategory(category)
    document.getElementById('search-category').value = category
  }

  function closeBooking() {
    setBooking(null)
  }

  const normalizedDays = Math.min(31, Math.max(1, Number(daysPerMonth) || 1))
  const monthlyIncome = hourlyRate * hoursPerDay * normalizedDays
  const month18Revenue = 70 * 6 * 45_000 * 0.12
  const categoryLabel = (category) => categories[category]?.label ?? 'Uskuna'

  return (
    <div className="min-h-screen antialiased">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#/" aria-label="Dastgoh bosh sahifasi" onClick={(event) => { event.preventDefault(); navigateTo('home') }}>
            <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M7 27V9h5l6 9 6-9h5v18h-5V17l-6 9-6-9v10H7Z" fill="currentColor" /><circle cx="29" cy="27" r="3" fill="#F0A56B" /></svg></span>
            <span>Dastgoh<span className="brand-dot">.</span></span>
          </a>
          <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Asosiy navigatsiya">
            <a href="#/uskunalar" onClick={(event) => { event.preventDefault(); navigateTo('uskunalar') }}>Uskunalar</a>
            <a href="#/qanday-ishlaydi" onClick={(event) => { event.preventDefault(); navigateTo('qanday-ishlaydi') }}>Qanday ishlaydi</a>
            <a href="#/hisoblagich" onClick={(event) => { event.preventDefault(); navigateTo('hisoblagich') }}>Daromad hisoblagichi</a>
            <a href="#/biznes-model" onClick={(event) => { event.preventDefault(); navigateTo('biznes-model') }}>Biznes model</a>
          </nav>
          <div className="header-actions">
            <button className="text-button orders-button" type="button" onClick={() => setOrdersOpen(true)}>Buyurtmalar <span className="order-count">{orders.length}</span></button>
            <button className="button button-dark add-listing-button" type="button" onClick={() => setListingOpen(true)}>+ E’lon berish</button>
            <button className="menu-toggle" type="button" aria-label="Menyuni ochish" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><span /><span /></button>
          </div>
        </div>
      </header>

      <main>
        {(page === 'home' || page === 'uskunalar') && <>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot" /> FARG‘ONA VODIYSIDA ISHLAB CHIQARISH</div>
              <h1>Uskunangiz bo‘sh turmasin.<br /><span>Ishingiz to‘xtab qolmasin.</span></h1>
              <p className="hero-description">Kerakli dastgohni toping, faqat ishlatgan vaqtingiz uchun to‘lang. Ustaxonangizdagi bo‘sh quvvatni esa daromadga aylantiring.</p>
              <form className="search-panel" id="search-form" onSubmit={submitSearch}>
                <label className="search-field">
                  <span className="field-icon" aria-hidden="true">⌖</span>
                  <span className="field-content"><span className="field-label">Hudud</span>
                    <select aria-label="Hududni tanlang" value={area} onChange={(event) => setArea(event.target.value)}>
                      <option value="all">Barcha hududlar</option><option value="Qo‘qon">Qo‘qon</option><option value="Marg‘ilon">Marg‘ilon</option><option value="Farg‘ona">Farg‘ona</option><option value="Rishton">Rishton</option>
                    </select>
                  </span>
                </label>
                <span className="search-divider" />
                <label className="search-field category-search-field">
                  <span className="field-icon" aria-hidden="true">▦</span>
                  <span className="field-content"><span className="field-label">Uskuna turi</span>
                    <select id="search-category" aria-label="Uskuna turini tanlang" value={activeCategory} onChange={(event) => setCategory(event.target.value)}>
                      <option value="all">Barcha uskunalar</option><option value="cnc">Raqamli boshqaruvli frezer (CNC)</option><option value="laser">Tolali lazer (fiber)</option><option value="shoe">Poyabzal pressi</option><option value="sewing">Tikuv liniyasi</option><option value="wood">Yog‘och quritish</option><option value="paint">Kukunli bo‘yash</option>
                    </select>
                  </span>
                </label>
                <button className="button button-orange search-button" type="submit"><span>Uskuna topish</span><span aria-hidden="true">↗</span></button>
              </form>
              <div className="hero-proof"><div className="avatar-stack" aria-hidden="true"><span>O</span><span>M</span><span>J</span><span>+</span></div><span>Mahalliy ustaxonalardan <strong>tekshirilgan uskunalar</strong></span></div>
            </div>
            <div className="hero-visual">
              <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
              <div className="machine-art" aria-hidden="true">
                <svg viewBox="0 0 520 420" fill="none">
                  <ellipse cx="273" cy="363" rx="190" ry="24" fill="#12362D" opacity=".1" />
                  <path d="M123 103h276v227H123z" fill="#E8EDE6" /><path d="M123 103h276v20H123z" fill="#D6DFD6" /><path d="M142 123h238v184H142z" fill="#F7F8F3" /><path d="M156 136h210v152H156z" fill="#17392F" /><path d="M170 149h182v126H170z" fill="#244B3D" />
                  <path d="M196 291V173h130v118" stroke="#CAD7CA" strokeWidth="8" /><path d="M234 176v39h54v-39" stroke="#E8EDE6" strokeWidth="7" strokeLinecap="round" /><path d="M261 213v45" stroke="#F0A56B" strokeWidth="8" strokeLinecap="round" /><path d="M238 262h48" stroke="#E8EDE6" strokeWidth="9" strokeLinecap="round" />
                  <path d="M112 330h300l-25 23H137l-25-23Z" fill="#BCC9BD" /><path d="M140 353h242v16H140z" fill="#AEBBAF" /><path d="M145 369h24v30h-24zm208 0h24v30h-24z" fill="#D7DED6" />
                  <path d="M392 151h28v128h-28z" fill="#F0A56B" /><circle cx="406" cy="167" r="4" fill="#FFF9F1" /><path d="M403 190h6m-6 13h6m-6 13h6" stroke="#FFF9F1" strokeWidth="3" strokeLinecap="round" />
                  <path d="M205 274h98" stroke="#F0A56B" strokeWidth="3" strokeDasharray="4 7" /><path d="M252 253c-12 12-10 21 3 26 6-10 8-17-3-26Z" fill="#F0A56B" /><path d="M256 268c-5 5-4 9 1 11 3-4 3-7-1-11Z" fill="#FFF0D7" />
                </svg>
              </div>
              <div className="visual-label label-top"><span className="live-pulse" /> HOZIR BAND QILISH MUMKIN</div>
              <div className="visual-label label-bottom"><span className="label-icon">✦</span><span><strong>Bir soatdan</strong><small>ishlab chiqarishni boshlang</small></span></div>
              <div className="visual-rating"><span>★</span> 4.9 <small>mahalliy ustalar bahosi</small></div>
            </div>
          </div>
          <div className="hero-bottom container"><span>Qo‘qon va vodiyning ishlab chiqarish quvvatlari</span><div className="hero-categories"><span>CNC ishlov</span><i /><span>Lazer kesish</span><i /><span>To‘qimachilik</span><i /><span>Yog‘och va metall</span></div></div>
        </section>

        <section className="market-section section-pad" id="uskunalar">
          <div className="container">
            <div className="section-heading"><div><div className="eyebrow eyebrow-muted">USTAXONALAR BIR JOYDA</div><h2>Bugun nima ishlab chiqaramiz?</h2><p className="section-subtitle">Yaqiningizdagi bo‘sh uskunani tanlang va qulay vaqtda band qiling.</p></div><a href="#/uskunalar" onClick={(event) => { event.preventDefault(); navigateTo('uskunalar') }} className="view-all-link">Barcha uskunalar <span>↗</span></a></div>
            <div className="category-chips" role="group" aria-label="Uskunalarni toifa bo‘yicha filtrlash">
              {categoryFilters.map(([id, label]) => <button key={id} type="button" className={`category-chip${activeCategory === id ? ' active' : ''}`} data-category={id} onClick={() => setCategory(id)}>{label}{id === 'all' && <span className="chip-count">{equipment.length}</span>}</button>)}
            </div>
            <div className="results-line"><span>{filteredEquipment.length} ta uskuna mavjud</span><span className="verified-note"><span>✓</span> Ustaxonalar tekshirilgan</span></div>
            {filteredEquipment.length > 0
              ? <div className="equipment-grid" aria-live="polite">{filteredEquipment.map((item) => <EquipmentCard key={item.id} item={item} onBook={openBooking} />)}</div>
              : <div className="empty-state"><span>⌕</span><h3>Bu yerda hozircha uskuna topilmadi</h3><p>Hudud yoki toifani o‘zgartirib yana urinib ko‘ring.</p><button className="button button-outline" type="button" onClick={() => { setArea('all'); setCategory('all') }}>Filtrlarni tozalash</button></div>}
          </div>
        </section>
        </>}

        {(page === 'home' || page === 'qanday-ishlaydi') && <section className="how-section section-pad" id="qanday-ishlaydi">
          <div className="container how-grid">
            <div className="how-intro"><div className="eyebrow eyebrow-muted">ODDIY. SHAFFOF. MAHALLIY.</div><h2>Usta bilan uskuna<br />orasida — bir qadam.</h2><p>Dastgoh ishlab chiqarishni boshlashdagi katta xarajatlarni kichik, aniq va oldindan ma’lum bandlovga aylantiradi.</p><a className="inline-link" href="#/uskunalar" onClick={(event) => { event.preventDefault(); navigateTo('uskunalar') }}>Uskunalarni ko‘rish <span>→</span></a></div>
            <div className="steps-list">
              <article className="step-item"><span className="step-number">01</span><div><h3>Toping</h3><p>Hudud va uskuna turini tanlab, sizga mos ustaxonani toping.</p></div><span className="step-arrow">↗</span></article>
              <article className="step-item"><span className="step-number">02</span><div><h3>Narxni oldindan biling</h3><p>Soatbay narx va ish vaqtini kiriting — jami to‘lov darhol ko‘rinadi.</p></div><span className="step-arrow">↗</span></article>
              <article className="step-item"><span className="step-number">03</span><div><h3>Band qiling va ishlang</h3><p>Ustaxona bilan vaqtni kelishing, buyurtmangiz shu brauzerda saqlanadi.</p></div><span className="step-arrow">↗</span></article>
            </div>
          </div>
        </section>}

        {(page === 'home' || page === 'hisoblagich') && <section className="owner-section section-pad" id="hisoblagich">
          <div className="container owner-grid">
            <div className="owner-copy"><div className="eyebrow eyebrow-light">USTAXONA EGALARI UCHUN</div><h2>Bo‘sh turgan soatlar<br />ham daromad keltirsin.</h2><p>Band bo‘lmagan vaqtingizni ijaraga bering. O‘zingizning narxingizni kiriting va oyiga qancha qo‘shimcha tushum olishingizni hisoblang.</p><div className="owner-points"><span><i>✓</i> Narxni o‘zingiz belgilaysiz</span><span><i>✓</i> Faqat bo‘sh vaqtni taklif qilasiz</span><span><i>✓</i> To‘lov va bandlovlar aniq ko‘rinadi</span></div><button className="button button-light" type="button" onClick={() => setListingOpen(true)}>Uskunamni joylayman <span>↗</span></button></div>
            <div className="income-card">
              <div className="income-card-top"><div><span className="mini-label">TAXMINIY OYLIK TUSHUM</span><h3>Daromad hisoblagichi</h3></div><span className="income-icon">↗</span></div>
              <label className="range-label" htmlFor="hourly-rate"><span>Soatbay ijara narxi</span><strong>{formatMoney(hourlyRate)} so‘m</strong></label>
              <input id="hourly-rate" type="range" min="15000" max="200000" step="5000" value={hourlyRate} onChange={(event) => setHourlyRate(Number(event.target.value))} style={{ background: `linear-gradient(to right, #5d8469 0%, #5d8469 ${((hourlyRate - 15_000) / 185_000) * 100}%, #e8ece6 ${((hourlyRate - 15_000) / 185_000) * 100}%, #e8ece6 100%)` }} />
              <label className="range-label range-label-spaced" htmlFor="hours-per-day"><span>Kuniga bo‘sh vaqt</span><strong>{hoursPerDay} soat</strong></label>
              <input id="hours-per-day" type="range" min="1" max="12" step="1" value={hoursPerDay} onChange={(event) => setHoursPerDay(Number(event.target.value))} style={{ background: `linear-gradient(to right, #5d8469 0%, #5d8469 ${((hoursPerDay - 1) / 11) * 100}%, #e8ece6 ${((hoursPerDay - 1) / 11) * 100}%, #e8ece6 100%)` }} />
              <div className="income-days">
                <label htmlFor="days-per-month">Oydagi ish kunlari</label>
                <div className="days-control">
                  <input
                    className="days-input"
                    id="days-per-month"
                    type="number"
                    min="1"
                    max="31"
                    step="1"
                    inputMode="numeric"
                    aria-label="Oydagi ish kunlari soni"
                    value={daysPerMonth}
                    onChange={(event) => setDaysPerMonth(event.target.value)}
                    onBlur={() => setDaysPerMonth(String(normalizedDays))}
                  />
                  <span>kun</span>
                </div>
              </div>
              <div className="income-total"><span>Bo‘sh vaqtni ijaraga bersangiz</span><strong>{formatMoney(monthlyIncome)} <small>so‘m / oy</small></strong></div>
              <p className="income-disclaimer">Hisob-kitob taxminiy: narx × kunlik bo‘sh soat × {normalizedDays} ish kuni. Haqiqiy tushum bandlovlarga bog‘liq.</p>
            </div>
          </div>
        </section>}

        {(page === 'home' || page === 'biznes-model') && <section className="model-section section-pad" id="biznes-model">
          <div className="container">
            <div className="section-heading model-heading"><div><div className="eyebrow eyebrow-muted">OCHIQ VA TUSHUNARLI HISOB</div><h2>Dastgohning 18 oylik modeli</h2><p className="section-subtitle">Vodiyning mahalliy ishlab chiqarish bozorini bosqichma-bosqich rivojlantirish rejasi.</p></div><span className="model-tag"><span /> BAZAVIY SSENARIY</span></div>
            <div className="model-summary">
              <article className="model-stat"><span>18-oyda faol uskuna</span><strong>70 <small>dona</small></strong><span className="stat-caption">Qo‘qon va vodiy bo‘ylab</span></article>
              <article className="model-stat"><span>O‘rtacha bandlov</span><strong>6 <small>soat / oy</small></strong><span className="stat-caption">Har bir faol uskuna uchun</span></article>
              <article className="model-stat"><span>Platforma komissiyasi</span><strong>12<small>%</small></strong><span className="stat-caption">Faqat bajarilgan buyurtmadan</span></article>
              <article className="model-stat highlighted-stat"><span>18-oy platforma daromadi</span><strong>{formatMoney(month18Revenue)} <small>so‘m</small></strong><span className="stat-caption">Oylik, bazaviy hisobda</span></article>
            </div>
            <div className="model-chart-card">
              <div className="chart-heading"><div><h3>18 oyda platforma daromadi</h3><p>Uskunalar soni va bandlovlardan olinadigan 12% komissiya</p></div><span className="chart-legend"><i /> Oylik tushum</span></div>
              <div className="chart-scroll"><RevenueChart /></div>
              <div className="model-footnote"><span><b>Hisoblash asosi:</b> o‘rtacha 45 000 so‘m/soat, 6 bandlangan soat/uskunaga/oy, 12% komissiya.</span><span>Taxminiy model, kafolatlangan daromad emas.</span></div>
            </div>
            <div className="model-steps"><span>1–3 oy <b>Mahalliy ustaxonalarni ulash</b></span><i>→</i><span>4–9 oy <b>Qo‘qonda talabni oshirish</b></span><i>→</i><span>10–18 oy <b>Vodiyga kengayish</b></span></div>
          </div>
        </section>}
      </main>

      <footer className="site-footer">
        <div className="container footer-main"><a className="brand footer-brand" href="#/" onClick={(event) => { event.preventDefault(); navigateTo('home') }}><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M7 27V9h5l6 9 6-9h5v18h-5V17l-6 9-6-9v10H7Z" fill="currentColor" /><circle cx="29" cy="27" r="3" fill="#F0A56B" /></svg></span><span>Dastgoh<span className="brand-dot">.</span></span></a><p>Mahalliy ishlab chiqarish uchun umumiy quvvat.</p><div className="footer-links"><a href="#/uskunalar" onClick={(event) => { event.preventDefault(); navigateTo('uskunalar') }}>Uskunalar</a><a href="#/hisoblagich" onClick={(event) => { event.preventDefault(); navigateTo('hisoblagich') }}>Ustaxona egalari</a><a href="#/biznes-model" onClick={(event) => { event.preventDefault(); navigateTo('biznes-model') }}>Biznes model</a></div></div>
        <div className="container footer-bottom"><span>© {new Date().getFullYear()} Dastgoh. Qo‘qon, O‘zbekiston.</span><span>Mahalliy ustalar. Katta imkoniyatlar.</span></div>
      </footer>

      <dialog className="app-dialog" ref={bookingDialog} onClose={closeBooking} onCancel={closeBooking} onClick={(event) => { if (event.target === event.currentTarget) closeBooking() }}>
        {booking && <form className="dialog-shell" onSubmit={submitBooking}>
          <button className="dialog-close" type="button" aria-label="Yopish" onClick={closeBooking}>×</button>
          <div className="dialog-kicker">USKUNANI BAND QILISH</div><h2>{booking.name}</h2><p className="dialog-subtitle">{booking.city} · {categoryLabel(booking.category)} · {formatMoney(booking.price)} so‘m/soat</p>
          <label className="form-label" htmlFor="booking-date">Ish kuni</label><input className="form-input" id="booking-date" type="date" min={getLocalDate()} value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} required />
          <label className="form-label" htmlFor="booking-hours">Necha soat kerak?</label><div className="hours-control"><button type="button" aria-label="Bir soat kamaytirish" onClick={() => setBookingHours((hours) => Math.max(1, Number(hours) - 1))}>−</button><input id="booking-hours" type="number" min="1" max="24" value={bookingHours} onChange={(event) => setBookingHours(event.target.value)} required /><button type="button" aria-label="Bir soat oshirish" onClick={() => setBookingHours((hours) => Math.min(24, Number(hours) + 1))}>+</button></div>
          <label className="form-label" htmlFor="booking-name">Ismingiz</label><input className="form-input" id="booking-name" type="text" maxLength="60" placeholder="Masalan, Azizbek" value={buyerName} onChange={(event) => setBuyerName(event.target.value)} required />
          <label className="form-label" htmlFor="booking-phone">Telefon raqamingiz</label><input className="form-input" id="booking-phone" type="tel" maxLength="24" pattern="[+]?[0-9 ]{7,23}" placeholder="+998 90 123 45 67" value={buyerPhone} onChange={(event) => setBuyerPhone(event.target.value)} title="Telefon raqamingizni kiriting" required />
          <div className="booking-total"><span>{bookingHours || 1} soat × {formatMoney(booking.price)} so‘m</span><strong>{formatMoney(booking.price * Math.min(24, Math.max(1, Number(bookingHours) || 1)))} so‘m</strong></div>
          <button className="button button-orange dialog-submit" type="submit">Buyurtmani tasdiqlash <span>↗</span></button>
          <p className="dialog-note">Bu demo buyurtma ushbu brauzerda saqlanadi. Usta bilan vaqtni keyin kelishib olasiz.</p>
        </form>}
      </dialog>

      <dialog className="app-dialog" ref={listingDialog} onClose={() => setListingOpen(false)} onCancel={() => setListingOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setListingOpen(false) }}>
        <form className="dialog-shell" onSubmit={submitListing}>
          <button className="dialog-close" type="button" aria-label="Yopish" onClick={() => setListingOpen(false)}>×</button>
          <div className="dialog-kicker">USTAXONANGIZNI TANITING</div><h2>Uskuna e’lonini qo‘shish</h2><p className="dialog-subtitle">E’loningiz shu brauzerda saqlanib, uskunalar ro‘yxatida ko‘rinadi.</p>
          <label className="form-label" htmlFor="listing-title">Uskuna nomi</label><input className="form-input" id="listing-title" name="title" type="text" maxLength="80" placeholder="Masalan, 3 o‘qli frezalash dastgohi (CNC)" required />
          <label className="form-label" htmlFor="listing-category">Uskuna turi</label><select className="form-input" id="listing-category" name="category" required>{Object.entries(categories).map(([id, type]) => <option key={id} value={id}>{type.label}</option>)}</select>
          <label className="form-label" htmlFor="listing-area">Hudud</label><select className="form-input" id="listing-area" name="area" required><option>Qo‘qon</option><option>Marg‘ilon</option><option>Farg‘ona</option><option>Rishton</option></select>
          <label className="form-label" htmlFor="listing-price">Soatbay narx (so‘m)</label><input className="form-input" id="listing-price" name="price" type="number" min="1000" max="10000000" step="1000" defaultValue="45000" required />
          <label className="form-label" htmlFor="listing-description">Qisqacha ma’lumot</label><textarea className="form-input form-textarea" id="listing-description" name="description" maxLength="180" rows="2" placeholder="Uskuna quvvati, o‘lchami yoki holati" />
          <button className="button button-orange dialog-submit" type="submit">E’lonni saqlash <span>↗</span></button>
        </form>
      </dialog>

      <dialog className="app-dialog orders-dialog" ref={ordersDialog} onClose={() => setOrdersOpen(false)} onCancel={() => setOrdersOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setOrdersOpen(false) }}>
        <div className="dialog-shell"><button className="dialog-close" type="button" aria-label="Yopish" onClick={() => setOrdersOpen(false)}>×</button><div className="dialog-kicker">SAQLANGAN BUYURTMALAR</div><h2>Buyurtmalaringiz</h2><p className="dialog-subtitle">Faqat shu brauzerda yaratilgan buyurtmalar.</p>
          <div className="orders-list">{orders.length === 0 ? <div className="orders-empty">Hozircha buyurtmalar yo‘q. Uskunani tanlab, birinchi buyurtmangizni bering.</div> : orders.map((order) => <article className="order-item" key={order.id}><div className="order-item-top"><div><h3>{order.equipmentName}</h3><p>{order.city} · {formatDate(order.date)} · {order.hours} soat</p></div><strong>{formatMoney(order.total)} so‘m</strong></div><div className="order-item-bottom"><span>{order.name} · {order.phone}</span><span>Saqlangan</span></div></article>)}</div>
        </div>
      </dialog>
      {notice && <div className="toast-region" role="status" aria-live="polite"><div className={`toast${notice.error ? ' error' : ''}`}>{notice.message}</div></div>}
    </div>
  )
}

export default App
