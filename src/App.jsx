import { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import './App.css'

const initialSwaps = [
  {
    id: 1,
    title: 'React portfolio review',
    category: 'Frontend',
    owner: 'Maya',
    format: 'Online',
    seats: 4,
    status: 'Open',
  },
  {
    id: 2,
    title: 'Figma wireframe clinic',
    category: 'Design',
    owner: 'Arjun',
    format: 'Studio',
    seats: 3,
    status: 'Open',
  },
  {
    id: 3,
    title: 'SQL query practice circle',
    category: 'Data',
    owner: 'Neha',
    format: 'Lab',
    seats: 5,
    status: 'Full',
  },
]

const tracks = [
  {
    id: 'frontend',
    name: 'Frontend Engineering',
    level: 'Beginner to advanced',
    duration: '8 weeks',
    summary: 'Build accessible interfaces with React, routing, reusable components, and API data.',
    skills: ['React', 'Forms', 'Routing', 'Responsive UI'],
  },
  {
    id: 'data',
    name: 'Data Foundations',
    level: 'Intermediate',
    duration: '6 weeks',
    summary: 'Turn messy data into dashboards, reports, and confident decisions.',
    skills: ['SQL', 'Charts', 'Cleaning', 'Storytelling'],
  },
  {
    id: 'product',
    name: 'Product Design Lab',
    level: 'Beginner',
    duration: '5 weeks',
    summary: 'Practice research, wireframes, prototyping, and feedback cycles.',
    skills: ['Research', 'Figma', 'Prototypes', 'Usability'],
  },
]

const workshops = [
  'Resume storytelling sprint',
  'GitHub project polish',
  'Interview whiteboard practice',
  'Design critique hour',
]

const mentors = [
  { name: 'Divya Rao', role: 'Frontend mentor', slots: 'Tue, Thu' },
  { name: 'Kabir Mehta', role: 'Data coach', slots: 'Mon, Fri' },
  { name: 'Sara Iyer', role: 'Product designer', slots: 'Wed' },
]

const SwapContext = createContext(null)

function swapReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [{ ...action.payload, id: Date.now(), status: 'Open' }, ...state]
    case 'update':
      return state.map((swap) =>
        swap.id === action.payload.id ? { ...swap, ...action.payload } : swap,
      )
    case 'delete':
      return state.filter((swap) => swap.id !== action.payload)
    case 'toggle':
      return state.map((swap) =>
        swap.id === action.payload
          ? { ...swap, status: swap.status === 'Open' ? 'Full' : 'Open' }
          : swap,
      )
    default:
      return state
  }
}

function useLocalStorageReducer(key, reducer, initialValue) {
  const [state, dispatch] = useReducer(reducer, initialValue, (value) => {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : value
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state))
  }, [key, state])

  return [state, dispatch]
}

function useApi(url) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        setLoading(true)
        const response = await fetch(url)
        if (!response.ok) throw new Error('Unable to load API data')
        const result = await response.json()
        if (active) setData(result.slice(0, 6))
      } catch (apiError) {
        if (active) setError(apiError.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [url])

  return { data, loading, error }
}

function App() {
  const [swaps, dispatch] = useLocalStorageReducer('campus-swaps', swapReducer, initialSwaps)

  return (
    <SwapContext.Provider value={{ swaps, dispatch }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="programs" element={<Programs />}>
            <Route index element={<Navigate to="tracks" replace />} />
            <Route path="tracks" element={<Tracks />} />
            <Route path="tracks/:trackId" element={<TrackDetails />} />
            <Route path="workshops" element={<Workshops />} />
            <Route path="mentors" element={<Mentors />} />
          </Route>
          <Route path="swaps" element={<Swaps />} />
          <Route path="insights" element={<Insights />} />
          <Route path="profile" element={<Profile />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </SwapContext.Provider>
  )
}

function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navLinks = [
    ['/', 'Home'],
    ['/programs', 'Programs'],
    ['/swaps', 'Skill Swaps'],
    ['/insights', 'Insights'],
    ['/profile', 'Profile'],
    ['/contact', 'Contact'],
  ]

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">CS</span>
          <span>Campus SkillSwap</span>
        </Link>
        <button className="menu-button" type="button" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {navLinks.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}

function Home() {
  const { swaps } = useContext(SwapContext)
  const openSwaps = swaps.filter((swap) => swap.status === 'Open').length

  return (
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow">Peer learning hub</p>
        <h1>Exchange skills, find mentors, and finish stronger projects.</h1>
        <p>
          Campus SkillSwap helps students create learning circles, discover structured programs,
          and track active peer-led sessions from one clean dashboard.
        </p>
        <div className="hero-actions">
          <Link className="primary-action" to="/swaps">
            Browse swaps
          </Link>
          <Link className="secondary-action" to="/programs/tracks">
            View programs
          </Link>
        </div>
      </div>
      <div className="hero-panel">
        <Stat label="Open swaps" value={openSwaps} />
        <Stat label="Learning tracks" value={tracks.length} />
        <Stat label="Mentor slots" value="12" />
      </div>
    </section>
  )
}

function Stat({ label, value }) {
  return (
    <article className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  )
}

function Programs() {
  return (
    <section className="page">
      <div className="page-heading">
        <p className="eyebrow">Nested routing</p>
        <h1>Programs</h1>
        <p>Choose a guided path, a focused workshop, or a mentor session.</p>
      </div>
      <div className="tabs">
        <NavLink to="tracks">Tracks</NavLink>
        <NavLink to="workshops">Workshops</NavLink>
        <NavLink to="mentors">Mentors</NavLink>
      </div>
      <Outlet />
    </section>
  )
}

function Tracks() {
  return (
    <div className="card-grid">
      {tracks.map((track) => (
        <article className="content-card" key={track.id}>
          <span className="badge">{track.level}</span>
          <h2>{track.name}</h2>
          <p>{track.summary}</p>
          <div className="meta-row">
            <span>{track.duration}</span>
            <Link to={`/programs/tracks/${track.id}`}>Details</Link>
          </div>
        </article>
      ))}
    </div>
  )
}

function TrackDetails() {
  const { trackId } = useParams()
  const track = tracks.find((item) => item.id === trackId)

  if (!track) return <p className="notice">Track not found.</p>

  return (
    <article className="detail-panel">
      <span className="badge">{track.duration}</span>
      <h2>{track.name}</h2>
      <p>{track.summary}</p>
      <div className="skill-list">
        {track.skills.map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
      <Link to="/programs/tracks">Back to tracks</Link>
    </article>
  )
}

function Workshops() {
  return (
    <div className="list-panel">
      {workshops.map((workshop, index) => (
        <article key={workshop}>
          <span>0{index + 1}</span>
          <h2>{workshop}</h2>
          <p>Small group practice with a clear outcome and peer feedback.</p>
        </article>
      ))}
    </div>
  )
}

function Mentors() {
  return (
    <div className="card-grid">
      {mentors.map((mentor) => (
        <article className="content-card" key={mentor.name}>
          <h2>{mentor.name}</h2>
          <p>{mentor.role}</p>
          <span className="badge">Available {mentor.slots}</span>
        </article>
      ))}
    </div>
  )
}

function Swaps() {
  const { swaps, dispatch } = useContext(SwapContext)
  const [searchParams, setSearchParams] = useSearchParams()
  const [editingId, setEditingId] = useState(null)
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)
  const [form, setForm] = useState({
    title: '',
    category: 'Frontend',
    owner: '',
    format: 'Online',
    seats: 2,
  })

  const category = searchParams.get('category') || 'All'
  const visibleSwaps =
    category === 'All' ? swaps : swaps.filter((swap) => swap.category === category)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function validate() {
    const nextErrors = {}
    if (form.title.trim().length < 4) nextErrors.title = 'Add a clearer session title.'
    if (form.owner.trim().length < 2) nextErrors.owner = 'Owner name is required.'
    if (Number(form.seats) < 1) nextErrors.seats = 'Seats must be at least 1.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function submitSwap(event) {
    event.preventDefault()
    if (!validate()) return

    const payload = { ...form, seats: Number(form.seats) }
    dispatch({ type: editingId ? 'update' : 'add', payload: editingId ? { ...payload, id: editingId } : payload })
    setEditingId(null)
    setForm({ title: '', category: 'Frontend', owner: '', format: 'Online', seats: 2 })
    setErrors({})
    titleRef.current?.focus()
  }

  function editSwap(swap) {
    setEditingId(swap.id)
    setForm({
      title: swap.title,
      category: swap.category,
      owner: swap.owner,
      format: swap.format,
      seats: swap.seats,
    })
    titleRef.current?.focus()
  }

  return (
    <section className="page">
      <div className="page-heading">
        <p className="eyebrow">CRUD operations</p>
        <h1>Skill Swaps</h1>
        <p>Create, edit, filter, and manage peer learning sessions.</p>
      </div>

      <div className="workspace">
        <form className="swap-form" onSubmit={submitSwap} noValidate>
          <h2>{editingId ? 'Edit swap' : 'Create swap'}</h2>
          <label>
            Title
            <input ref={titleRef} name="title" value={form.title} onChange={updateField} />
            {errors.title && <small>{errors.title}</small>}
          </label>
          <label>
            Category
            <select name="category" value={form.category} onChange={updateField}>
              <option>Frontend</option>
              <option>Design</option>
              <option>Data</option>
              <option>Career</option>
            </select>
          </label>
          <label>
            Owner
            <input name="owner" value={form.owner} onChange={updateField} />
            {errors.owner && <small>{errors.owner}</small>}
          </label>
          <div className="form-row">
            <label>
              Format
              <select name="format" value={form.format} onChange={updateField}>
                <option>Online</option>
                <option>Studio</option>
                <option>Lab</option>
              </select>
            </label>
            <label>
              Seats
              <input name="seats" type="number" min="1" value={form.seats} onChange={updateField} />
              {errors.seats && <small>{errors.seats}</small>}
            </label>
          </div>
          <button className="primary-action" type="submit">
            {editingId ? 'Save changes' : 'Add swap'}
          </button>
        </form>

        <div>
          <div className="filter-row">
            {['All', 'Frontend', 'Design', 'Data', 'Career'].map((item) => (
              <button
                className={category === item ? 'filter active' : 'filter'}
                key={item}
                type="button"
                onClick={() => setSearchParams(item === 'All' ? {} : { category: item })}
              >
                {item}
              </button>
            ))}
          </div>

          {visibleSwaps.length === 0 ? (
            <p className="notice">No swaps match this filter yet.</p>
          ) : (
            <div className="swap-list">
              {visibleSwaps.map((swap) => (
                <article className="swap-card" key={swap.id}>
                  <div>
                    <span className="badge">{swap.category}</span>
                    <h2>{swap.title}</h2>
                    <p>
                      Hosted by {swap.owner} · {swap.format} · {swap.seats} seats
                    </p>
                  </div>
                  <div className="swap-actions">
                    <button type="button" onClick={() => dispatch({ type: 'toggle', payload: swap.id })}>
                      {swap.status}
                    </button>
                    <button type="button" onClick={() => editSwap(swap)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => dispatch({ type: 'delete', payload: swap.id })}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function Insights() {
  const { data, loading, error } = useApi('https://jsonplaceholder.typicode.com/posts')

  return (
    <section className="page">
      <div className="page-heading">
        <p className="eyebrow">API integration</p>
        <h1>Learning Insights</h1>
        <p>External API posts are loaded with a reusable custom hook.</p>
      </div>
      {loading && <p className="notice">Loading API data...</p>}
      {error && <p className="notice">API unavailable: {error}</p>}
      <div className="card-grid">
        {data.map((post) => (
          <article className="content-card" key={post.id}>
            <span className="badge">Insight #{post.id}</span>
            <h2>{post.title}</h2>
            <p>{post.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Profile() {
  const { swaps } = useContext(SwapContext)
  const completed = swaps.filter((swap) => swap.status === 'Full').length

  return (
    <section className="page">
      <div className="profile-layout">
        <article className="profile-card">
          <div className="avatar">AK</div>
          <h1>Ashok Kumar</h1>
          <p>Frontend learner building React projects with practical campus workflows.</p>
        </article>
        <div className="profile-stats">
          <Stat label="Sessions created" value={swaps.length} />
          <Stat label="Filled sessions" value={completed} />
          <Stat label="Saved mentors" value={mentors.length} />
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [sent, setSent] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <section className="page">
      <div className="page-heading">
        <p className="eyebrow">Conditional rendering</p>
        <h1>Contact</h1>
        <p>Send a note to the campus learning desk.</p>
      </div>
      <form
        className="contact-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (message.trim().length > 5) setSent(true)
        }}
      >
        <label>
          Message
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} />
        </label>
        <button className="primary-action" type="submit">
          Send message
        </button>
        {sent && <p className="success">Thanks, your message is ready for the coordinator.</p>}
      </form>
    </section>
  )
}

function NotFound() {
  return (
    <section className="page">
      <div className="page-heading">
        <h1>Page not found</h1>
        <p>The route you opened does not exist.</p>
        <Link className="primary-action" to="/">
          Go home
        </Link>
      </div>
    </section>
  )
}

export default App
