import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { portfolio } from './portfolio'
import './App.css'
import Projects from './Projects'

import Galaxy from './Galaxy'
import { TRANSITION_DURATION } from './transition'
import type { ParticleTransition } from './transition'
type IconName = 'home' | 'education' | 'tools' | 'project' | 'contact' | 'cv' | 'arrow' | 'close'
function Icon({ name, size = 21 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></>,
    education: <><path d="m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7" /></>,
    tools: <><path d="m8 5-6 7 6 7m8-14 6 7-6 7m-3-16-2 18" /></>,
    project: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    contact: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 7 9 6 9-6" /></>,
    cv: <><path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h5" /></>,
    arrow: <path d="M5 19 19 5M5 5h14v14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
const navigation: { id: IconName; label: string }[] = [{ id: 'home', label: 'Home' }, { id: 'education', label: 'Education' }, { id: 'tools', label: 'Tools' }, { id: 'project', label: 'Project' }, { id: 'contact', label: 'Contact' }]
const menuIds = ['home', 'education', 'tools', 'project', 'contact', 'cv']
function App() {
  const [active, setActive] = useState('home')
  const [introPlaying, setIntroPlaying] = useState(true)
  const finishIntro = useCallback(() => setIntroPlaying(false), [])
  const [transition, setTransition] = useState<ParticleTransition | null>(null)
  const [pending, setPending] = useState(active)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeRef = useRef(active)
  const busy = useRef(false)
  const content = useRef<HTMLElement>(null)
  const label = active === 'cv' ? 'Curriculum Vitae' : navigation.find(item => item.id === active)?.label ?? 'Home'
  function navigate(next: string) {
    if (!menuIds.includes(next)) return
    setIntroPlaying(false)
    if (timer.current) clearTimeout(timer.current)
    if (next === activeRef.current && !busy.current) return
    setPending(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
    const finish = () => {
      activeRef.current = next
      busy.current = false
      setActive(next)
      setTransition(null)
      timer.current = null
      requestAnimationFrame(() => content.current?.focus({ preventScroll: true }))
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return }
    busy.current = true
    setTransition({ label: next.toUpperCase(), startedAt: performance.now() })
    timer.current = setTimeout(finish, TRANSITION_DURATION)
  }
  useEffect(() => {
    // Normalize old links once; menu selection stays entirely in React state.
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.replaceState(null, '', '/')
    }
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [])
  useEffect(() => { document.title = `${label} | ${portfolio.name}` }, [label])
  return <>
    <button type="button" className="skip-link" onClick={() => { finishIntro(); requestAnimationFrame(() => document.getElementById('main')?.focus()) }}>Lewati ke konten</button>
    <Galaxy home={active === 'home'} transition={transition} introPlaying={introPlaying} onIntroEnd={finishIntro} onHome={() => navigate('home')} />
    <div className={`content-shell ${transition ? 'is-transitioning' : ''}`} inert={!!transition}>
    {active !== 'home' && <>
      <header className="site-header"><button type="button" className="wordmark" onClick={() => navigate('home')}>umark<span className="brand-dot">.</span></button><span className="header-caption">PERSONAL PORTFOLIO / 2026</span><button type="button" className="header-link" onClick={() => navigate('contact')}>Let’s talk <Icon name="arrow" size={16} /></button></header>
      <main id="main" ref={content} className="page-content" tabIndex={-1}>
      {active === 'education' && (
      <section id="education" className="content-section section-wrap"><div className="section-heading"><div><p className="eyebrow">01 / THE JOURNEY</p><h1>Education<span className="mint">.</span></h1></div><p>Terus belajar.<br />Terus melangkah lebih jauh.</p></div><div className="education-card"><div className="education-icon"><Icon name="education" size={30} /></div>{portfolio.education.length ? <div className="education-list">{portfolio.education.map(item => <article key={item.school + item.period}><span className="eyebrow">{item.period}</span><h3>{item.school}</h3><p>{item.degree}</p><p className="muted">{item.description}</p></article>)}</div> : <div><span className="small-label">LEARNING JOURNEY</span><h3>Setiap langkah, pelajaran baru.</h3><p className="muted">Detail pendidikan akan segera ditambahkan.</p></div>}<span className="card-number" aria-hidden="true">01</span></div></section>
      )}
      {active === 'tools' && (
      <section id="tools" className="content-section section-wrap"><div className="section-heading"><div><p className="eyebrow">02 / THE TOOLBOX</p><h1>Tools & technology<span className="mint">.</span></h1></div><p>Teknologi di balik<br />portofolio ini.</p></div><div className="tools-grid">{portfolio.tools.map((tool, i) => <div className="tool-card" key={tool}><span className={`tool-symbol tool-${i}`} aria-hidden="true">{['⚛', 'TS', 'JS', '</>', 'ϟ', '⑂'][i]}</span><div><h3>{tool}</h3><span>{['UI library', 'Typed language', 'Programming', 'Web fundamentals', 'Build tool', 'Version control'][i]}</span></div><span className="tool-dot" /></div>)}</div></section>
      )}
      {active === 'project' && <Projects />}
      {active === 'contact' && (
      <section id="contact" className="contact-section section-wrap"><p className="eyebrow">04 / WHAT’S NEXT?</p><h1>Punya ide menarik?<br />Mari <span className="mint">terhubung.</span><span className="contact-star" aria-hidden="true">✳</span></h1><p>Obrolan sederhana bisa jadi awal dari sesuatu yang hebat.</p>{portfolio.email ? <a className="primary-button" href={`mailto:${portfolio.email}`}>Sapa saya <Icon name="arrow" size={19} /></a> : <span className="contact-pending"><Icon name="contact" size={18} /> Kontak akan segera tersedia</span>}{portfolio.github && <a className="github-link" href={portfolio.github} target="_blank" rel="noreferrer">GitHub ↗</a>}</section>
      )}
      {active === 'cv' && <section className="content-section section-wrap cv-page"><div className="section-heading"><div><p className="eyebrow">05 / CURRICULUM VITAE</p><h1>Perjalanan & pengalaman<span className="mint">.</span></h1></div></div><div className="education-card"><div className="education-icon"><Icon name="cv" size={30} /></div><div><h2>{portfolio.cvUrl ? `CV ${portfolio.fullName}` : 'CV segera hadir.'}</h2><p className="muted">{portfolio.cvUrl ? 'Kenali pendidikan, keahlian, dan pengalaman saya lebih dekat.' : 'Dokumen CV belum tersedia. Silakan kembali lagi untuk melihat perjalanan dan pengalaman saya.'}</p>{portfolio.cvUrl && <a className="primary-button" href={portfolio.cvUrl} download>Unduh CV <Icon name="cv" size={18} /></a>}</div></div></section>}

      </main>
      <footer className="site-footer section-wrap"><button type="button" className="wordmark" onClick={() => navigate('home')}>umark<span className="brand-dot">.</span></button><span>© {new Date().getFullYear()} {portfolio.fullName}</span><span>Dibuat dengan rasa ingin tahu.</span></footer>
    </>}
    </div>
    <p className="sr-only" role="status" aria-live="polite">{transition ? `Membuka ${pending}` : `${label} ditampilkan`}</p>
    {introPlaying && <button type="button" className="intro-skip" onClick={finishIntro}>Lewati intro</button>}
    <nav className={`dock ${introPlaying ? 'dock-opening' : ''}`} inert={introPlaying} aria-hidden={introPlaying} aria-label="Navigasi utama">{navigation.map(({ id, label: title }) => <button type="button" className={`dock-item ${pending === id ? 'active' : ''}`} onClick={() => navigate(id)} key={id} aria-label={title} aria-current={active === id ? 'page' : undefined}><Icon name={id} /><span className="tooltip">{title}</span></button>)}<span className="dock-separator" /><button type="button" className={`dock-item cv-item ${pending === 'cv' ? 'active' : ''}`} onClick={() => navigate('cv')} aria-label="Curriculum Vitae" aria-current={active === 'cv' ? 'page' : undefined}><Icon name="cv" /><span className="tooltip">Curriculum Vitae</span></button></nav>
  </>
}
export default App
