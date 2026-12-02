import { useEffect, useRef, useState } from 'react'
import './Projects.css'

const documents = import.meta.glob('../../Project/**/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>
const photos = import.meta.glob('../../Project/**/*.{png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const categories: Record<string, string[]> = {
  '01': ['Embedded Systems', 'Control Systems'],
  '02': ['Digital Design'],
  '03': ['Control Systems', 'Embedded Systems'],
  '04': ['Robotics'],
  '05': ['Computer Vision'],
  '06': ['IoT'],
  '07': ['Embedded Systems'],
  '08': ['Embedded Systems'],
  '09': ['Electronics'],
}
const projects = Object.entries(documents).sort(([a], [b]) => a.split('/').pop()!.localeCompare(b.split('/').pop()!)).map(([path, markdown]) => {
  const folder = path.slice(0, path.lastIndexOf('/'))
  const sections = markdown.split(/^## /m)
  const section = (name: string) => sections.find(value => value.startsWith(name))?.split('\n').slice(1).join('\n').trim() ?? ''
  const images = Object.entries(photos).filter(([file]) => file.slice(0, file.lastIndexOf('/')) === folder).sort(([a], [b]) => {
    const first = a.split('/').pop()!, second = b.split('/').pop()!
    return Number(!first.startsWith('1')) - Number(!second.startsWith('1')) || first.localeCompare(second, undefined, { numeric: true })
  }).map(([, url]) => url)
  return { id: path, title: sections[0].replace(/^# /, '').trim(), categories: categories[path.split('/').pop()!.slice(0, 2)] ?? [], summary: section('Ringkasan').replace(/\s+/g, ' '), description: section('Deskripsi Project').split(/\n\s*\n/).map(paragraph => paragraph.replace(/\s+/g, ' ')), images }
})
type Project = typeof projects[number]
const filters = ['All', ...new Set(projects.flatMap(project => project.categories))]

export default function Projects() {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<Project | null>(null)
  const [photo, setPhoto] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const zoomDialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!selected) return
    const element = dialog.current!
    const overflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => { element.close(); document.body.style.overflow = overflow }
  }, [selected])
  const visible = projects.filter(project => filter === 'All' || project.categories.includes(filter))
  return <section id="project" className="content-section section-wrap">
    <div className="section-heading"><div><p className="eyebrow">03 / SELECTED WORK</p><h1>Dari ide, jadi nyata<span className="mint">.</span></h1></div><span className="outline-pill">{String(visible.length).padStart(2, '0')} PROJECTS</span></div>
    <div className="project-filters" aria-label="Filter kategori proyek">{filters.map(category => <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>)}</div>
    <div className="projects-grid">
      {visible.map(project => <button type="button" className="work-card" key={project.id} onClick={() => { setPhoto(0); setSelected(project) }} aria-label={`Lihat deskripsi ${project.title}`}>
        <img className="work-cover" src={project.images[0]} alt={project.title} loading="lazy" />
        <div className="work-info"><div className="work-tags">{project.categories.map(category => <span key={category}>{category}</span>)}</div><h2>{project.title}</h2><p>{project.summary}</p><span className="work-detail">Lihat deskripsi <span aria-hidden="true">↗</span></span></div>
      </button>)}

    </div>
    <dialog ref={dialog} className="work-dialog" aria-labelledby="work-title" onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      {selected && <div className="work-dialog-inner"><button type="button" className="work-close" autoFocus aria-label="Tutup deskripsi proyek" onClick={() => dialog.current?.close()}>×</button><div className="work-gallery"><button type="button" className="work-zoom-trigger" aria-label={`Perbesar foto ${photo + 1} — ${selected.title}`} onClick={() => zoomDialog.current?.showModal()}><img className="work-full-image" src={selected.images[photo]} alt={`${selected.title} — foto ${photo + 1}`} /><span className="work-zoom-hint">Klik untuk memperbesar ⤢</span></button>{selected.images.length > 1 && <div className="work-thumbnails" aria-label="Foto proyek">{selected.images.map((url, index) => <button type="button" key={url} aria-label={`Tampilkan foto ${index + 1}`} aria-pressed={photo === index} onClick={() => setPhoto(index)}><img src={url} alt="" /></button>)}</div>}</div><div className="work-description"><div className="work-tags">{selected.categories.map(category => <span key={category}>{category}</span>)}</div><h2 id="work-title">{selected.title}</h2><p className="work-summary">{selected.summary}</p><h3>Description</h3>{selected.description.map((paragraph, index) => <p className="work-paragraph" key={index}>{paragraph}</p>)}</div></div>}
    </dialog>
    <dialog ref={zoomDialog} className="work-zoom-dialog" aria-label="Foto proyek diperbesar" onClick={event => { if (event.target === event.currentTarget) zoomDialog.current?.close() }}>
      <button type="button" className="work-zoom-close" autoFocus aria-label="Tutup foto diperbesar" onClick={() => zoomDialog.current?.close()}>×</button>
      {selected && <img className="work-zoom-image" src={selected.images[photo]} alt={`${selected.title} — foto ${photo + 1}`} />}
    </dialog>
  </section>
}
