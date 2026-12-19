import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Bookmark, Clapperboard, Clock3, Compass, Menu, Play, Search, X } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { catalog, categories, filterCatalog } from './catalog'
import type { Category, Video } from './catalog'

const nav = [
  { path: '/', label: 'Explore', icon: Compass },
  { path: '/saved', label: 'Watch later', icon: Bookmark },
  { path: '/history', label: 'History', icon: Clock3 },
]

function media(id: string, extension: 'webm' | 'jpg') {
  return import.meta.env.BASE_URL + 'media/' + id + '.' + extension
}

function useStoredIds(key: string) {
  const [ids, setIds] = useState<string[]>(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      return Array.isArray(parsed) ? [...new Set(parsed.filter((id): id is string => typeof id === 'string' && catalog.some(v => v.id === id)))] : []
    } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(ids)) } catch { /* Browsing still works without storage. */ }
  }, [ids, key])
  return [ids, setIds] as const
}

function Poster({ video }: { video: Video }) {
  return <span className="poster">
    <img src={media(video.id, 'jpg')} alt="" width="480" height="270" />
    <span className="poster-play"><Play size={21} fill="currentColor" /></span>
    <span className="duration">{video.duration}</span>
  </span>
}

function VideoGrid({ videos, empty }: { videos: readonly Video[]; empty: string }) {
  if (videos.length === 0) return <div className="empty"><Clapperboard size={26} /><p>{empty}</p><Link to="/">Browse all videos</Link></div>
  return <div className="video-grid">
    {videos.map(video => <article key={video.id}>
      <Link className="clip-card" to={'/watch/' + video.id}>
        <Poster video={video} />
        <span className="clip-info"><strong>{video.title}</strong><span>{video.creator} <span aria-hidden="true">·</span> {video.category}</span></span>
      </Link>
    </article>)}
  </div>
}

function Explore() {
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''
  const [category, setCategory] = useState<Category>('All')
  const videos = filterCatalog(catalog, query, category)
  return <>
    <header className="section-head">
      <p className="eyebrow">THE LOCAL VIDEO LIBRARY</p>
      <h1>{query ? 'Search results' : 'Explore'}</h1>
      <p>{query ? 'Showing matches for “' + query + '”.' : 'Browse short visual demos made for this project.'}</p>
    </header>
    <div className="filters" aria-label="Video categories">
      {categories.map(item => <button className="filter" type="button" key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}
    </div>
    <p className="section-count" aria-live="polite">{videos.length} {videos.length === 1 ? 'video' : 'videos'}</p>
    <VideoGrid videos={videos} empty="No videos match those filters." />
  </>
}

function LibraryView({ ids, history = false }: { ids: readonly string[]; history?: boolean }) {
  const videos = ids.flatMap(id => catalog.find(video => video.id === id) ?? [])
  return <>
    <header className="section-head">
      <p className="eyebrow">YOUR LIBRARY</p>
      <h1>{history ? 'History' : 'Watch later'}</h1>
      <p>{history ? 'Clips you’ve played on this browser.' : 'Your saved clips, ready when you are.'}</p>
    </header>
    <VideoGrid videos={videos} empty={history ? 'You haven’t played any clips yet.' : 'No clips saved yet.'} />
  </>
}

function NotFound() {
  return <div className="empty"><h1>Page not found</h1><p>That page or clip isn’t in the demo catalog.</p><Link to="/">Back to Explore</Link></div>
}

function Watch({ saved, toggle, record }: { saved: readonly string[]; toggle: (id: string) => void; record: (id: string) => void }) {
  const { id } = useParams()
  const video = catalog.find(item => item.id === id)
  const [failedId, setFailedId] = useState<string>()
  if (!video) return <NotFound />
  const savedNow = saved.includes(video.id)
  return <div className="watch-layout">
    <div className="watch-main">
      <Link className="back" to="/"><ArrowLeft size={16} /> Explore</Link>
      <video key={video.id} className="player" controls playsInline preload="metadata" poster={media(video.id, 'jpg')} src={media(video.id, 'webm')} onPlay={() => record(video.id)} onError={() => setFailedId(video.id)} aria-label={video.title + ' video'}>
        This browser doesn’t support the video element. <a href={media(video.id, 'webm')}>Download the clip</a>.
      </video>
      {failedId === video.id && <p role="status">The clip could not be played here. <a href={media(video.id, 'webm')} download>Download the WebM file</a>.</p>}
      <div className="watch-title"><div><p className="eyebrow">{video.category.toUpperCase()}</p><h1>{video.title}</h1><p>{video.creator}</p></div>
        <button type="button" className="action" aria-pressed={savedNow} onClick={() => toggle(video.id)}><Bookmark size={18} fill={savedNow ? 'currentColor' : 'none'} /> {savedNow ? 'Saved' : 'Watch later'}</button>
      </div>
      <p className="description">{video.summary} These original demo clips are silent.</p>
    </div>
    <aside className="related"><h2>More to explore</h2><VideoGrid videos={catalog.filter(item => item.id !== video.id).slice(0, 3)} empty="No other clips available." /></aside>
  </div>
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(location.search).get('q') ?? ''
  const [search, setSearch] = useState(query)
  const [menuOpen, setMenuOpen] = useState(false)
  const [saved, setSaved] = useStoredIds('cliproom.saved.v1')
  const [history, setHistory] = useStoredIds('cliproom.history.v1')
  const main = useRef<HTMLElement>(null)
  const lastPath = useRef(location.pathname)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => { setSearch(query) }, [query])
  useEffect(() => {
    if (lastPath.current !== location.pathname) {
      lastPath.current = location.pathname
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [location.pathname])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = search.trim()
    navigate({ pathname: '/', search: trimmed ? new URLSearchParams({ q: trimmed }).toString() : '' })
    closeMenu()
  }

  function clearSearch() {
    setSearch('')
    if (query) navigate('/')
  }

  return <div className="shell" onKeyDown={event => { if (event.key === 'Escape') closeMenu() }}>
    <a className="skip" href="#main-content" onClick={event => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <header className="topbar">
      <button type="button" className="icon-button menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      <Link className="brand" to="/" onClick={closeMenu}><span className="brand-icon"><Play size={17} fill="currentColor" /></span> Cliproom</Link>
      <form className="search" role="search" onSubmit={submitSearch}>
        <input aria-label="Search videos" placeholder="Search videos" value={search} onChange={event => setSearch(event.target.value)} />
        {search && <button type="button" className="icon-button clear" aria-label="Clear search" onClick={clearSearch}><X size={20} /></button>}
        <button className="icon-button submit" type="submit" aria-label="Search"><Search size={21} /></button>
      </form>
      <span className="demo-label">DEMO</span>
    </header>
    <aside className={'sidebar' + (menuOpen ? ' sidebar-open' : '')} id="site-navigation">
      <nav aria-label="Main navigation">{nav.map(({ path, label, icon: Icon }) => <NavLink key={path} to={path} end onClick={closeMenu}><Icon size={20} /> {label}</NavLink>)}</nav>
      <p className="sidebar-footer">YouTube-style portfolio project. Not affiliated with YouTube.</p>
    </aside>
    <main id="main-content" tabIndex={-1} ref={main}>
      <Routes>
        <Route path="/" element={<Explore />} />
        <Route path="/saved" element={<LibraryView ids={saved} />} />
        <Route path="/history" element={<LibraryView ids={history} history />} />
        <Route path="/watch/:id" element={<Watch saved={saved} toggle={id => setSaved(list => list.includes(id) ? list.filter(item => item !== id) : [id, ...list])} record={id => setHistory(list => [id, ...list.filter(item => item !== id)])} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
  </div>
}
