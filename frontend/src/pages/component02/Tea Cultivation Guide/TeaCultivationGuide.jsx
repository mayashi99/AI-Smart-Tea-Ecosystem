import { useState } from 'react'
import { steps, sources } from './guideData'
import { guideMeasurements } from './guideMeasurements'
import { visualGuideData } from './visualGuideData'
import FieldDiagram from './FieldDiagram'
import { guideGroups, taskVisuals } from './guideFlowData'
import './TeaCultivationGuide.css'

const imageRoot = '/images/tea-cultivation'
function TaskImage({ topic, index, alt, compact = false }) {
  const image = <div className="relative aspect-square overflow-hidden bg-[#f8f4e9]">
    <img src={`${imageRoot}/flows/${topic}-flow.jpg`} alt={alt} loading="lazy" decoding="async" className="absolute" style={{ width: '300%', maxWidth: 'none', height: '200%', left: `${-(index % 3) * 100}%`, top: `${-Math.floor(index / 3) * 100}%` }} />
  </div>
  return compact ? <div className="cultivation-card-image"><div className="cultivation-card-image-crop">{image}</div></div> : image
}
function StageCard({ group, index, onSelect }) {
  const topics = group.topics.map(id => steps.find(step => step.id === id))
  return <button type="button" onClick={onSelect} className="cultivation-stage-card">
    <div className="relative">
      <TaskImage compact topic={group.topics[0]} index={0} alt={taskVisuals[group.topics[0]][0][1]} />
      <span className="cultivation-stage-badge">Stage {String(index + 1).padStart(2, '0')}</span>
    </div>
    <div className="cultivation-stage-body">
      <h3 className="text-base font-bold leading-6 text-emerald-950">{group.title}</h3>
      <p lang="si" className="mt-1.5 text-sm leading-6 text-slate-500">{group.si}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">{topics.map(topic => <span key={topic.id} className="rounded-md bg-slate-50 px-2 py-1 text-[11px] leading-5 text-slate-600">{topic.title}</span>)}</div>
      <div className="cultivation-stage-footer"><span>{topics.length} topics</span><span className="cultivation-stage-action">View guide <span aria-hidden="true">→</span></span></div>
    </div>
  </button>
}
function GuideIcon({ type = 'measure' }) {
  const paths = {
    measure: <><path d="m4 16 12-12 4 4L8 20H4v-4Z" /><path d="m10 10 2 2m1-5 2 2m-8 4 2 2" /></>,
    check: <><path d="m8 12 3 3 5-6" /><rect x="4" y="3" width="16" height="18" rx="3" /></>,
    example: <><rect x="5" y="3" width="14" height="18" rx="3" /><path d="M8 7h8m-8 5h2m4 0h2m-8 4h2m4 0h2" /></>,
    source: <><path d="M14 4h6v6m0-6L10 14" /><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>,
  }
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>
}
function MeasurementGuide({ topic }) {
  const guide = guideMeasurements[topic]
  if (!guide) return null
  return <details className="cultivation-reference-details" lang="si"><summary><GuideIcon type="source" /><span>වැඩිදුර විස්තර සහ මූලාශ්‍ර</span><span aria-hidden="true">＋</span></summary>
    <div className="cultivation-practical-details">{guide.details.map(([title, detail]) => <section key={title} className="cultivation-detail-panel"><h4 className="font-bold text-emerald-950">{title}</h4><p className="cultivation-detail-copy">{detail}</p></section>)}</div>
    <footer className="cultivation-reference-footer"><p className="text-xs leading-7 text-slate-500">යොමුවේ වසර සහ අදාළ වගා ක්‍රමය සලකා බලන්න.</p><ul>{guide.sources.map(([title, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer"><span>{title}</span><span aria-hidden="true">↗</span></a></li>)}</ul></footer>
  </details>
}
function InstructionFlow({ guide }) {
  const measurements = guideMeasurements[guide.id]
  return <section aria-labelledby="instruction-flow-title" className="cultivation-picture-guide" lang="si">
    <header className="cultivation-picture-heading"><span className="cultivation-measurement-icon"><GuideIcon /></span><div><p className="cultivation-eyebrow">පින්තූර සමඟ ඉගෙන ගනිමු</p><h3 id="instruction-flow-title">බලන්න. මනින්න. පිළිවෙළට කරන්න.</h3><p>01 සිට අංක පිළිවෙළට බලන්න. එක් පින්තූරයක් එක් පියවරක් පෙන්වයි.</p></div></header>
    {measurements?.note && <aside className="cultivation-field-note"><span className="cultivation-note-label">මෙම අගයන් භාවිත කරන විට</span><p>{measurements.note}</p></aside>}
    <ol className="cultivation-picture-sequence">{guide.tasks.map((task, index) => {
      const [title, badge, explanation, diagram, rowIndexes] = visualGuideData[guide.id][index]
      return <li key={`${guide.id}-${index}`} className="cultivation-picture-step"><figure>
        <div className="cultivation-annotated-photo"><TaskImage topic={guide.id} index={index} alt={`${title}. ${explanation}`} /><span className="cultivation-photo-number"><span>පියවර</span>{String(index + 1).padStart(2, '0')}</span><div className="cultivation-photo-label"><span aria-hidden="true">↳</span><strong>{badge}</strong></div></div>
        <figcaption className="cultivation-picture-caption"><p className="cultivation-eyebrow">{String(index + 1).padStart(2, '0')} / {String(guide.tasks.length).padStart(2, '0')}</p><h4>{title}</h4><p className="cultivation-simple-instruction">{explanation}</p>
          <FieldDiagram type={diagram} topic={guide.id} caption={badge} />
          {rowIndexes.length > 0 && <dl className="cultivation-picture-measures">{rowIndexes.map(rowIndex => {
            const [label, value, method] = measurements.rows[rowIndex]
            return <div key={label}><dt>{label}</dt><dd className="cultivation-picture-value">{value}</dd><dd className="cultivation-picture-method">{method}</dd></div>
          })}</dl>}
          <details className="cultivation-action-detail"><summary>මෙම පියවරේ වැඩි විස්තර</summary><p>{task}</p></details>
        </figcaption>
      </figure>{index < guide.tasks.length - 1 && <div className="cultivation-sequence-connector" aria-hidden="true"><span>↓</span>ඊළඟට {String(index + 2).padStart(2, '0')}</div>}</li>
    })}</ol>
    <p className="cultivation-picture-footnote">පින්තූර සහ රූපසටහන් ඉගෙනීමට සකස් කළ උදාහරණයි. රූප පරිමාණයට ඇඳ නැත. පෙන්වන අගයන් සහ ක්ෂේත්‍ර තත්ත්වය අනුව ක්‍රියා කරන්න.</p>
  </section>
}
const field = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'
const milestones = [[0, 'Planting', 'Water gently and mulch, keeping the stem clear.'], [1, 'Establishment review', 'Check drainage, weeds, moisture and new leaves.'], [2, 'First fertilizer assessment', 'Confirm establishment before starting the selected T200 programme.'], [6, 'Growth review', 'Monitor healthy leaves, side branches and plant survival.'], [9, 'First centering assessment', 'Assess during months 9–12. Cut at 20–25 cm only when growth is suitable.'], [15, 'Second cut assessment', 'Reassess 4–6 months after the actual first cut. Target 35–40 cm only when suitable.'], [24, 'Bearing readiness review', 'Assess regrowth before tipping at 45–50 cm and light plucking.']]
function dateAt(value, months = 0) {
  const date = new Date(`${value}T00:00:00`)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()))
  return date
}
function todayString() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
function readLogs() {
  try {
    const stored = JSON.parse(localStorage.getItem('tea-guide-growth-v1') || '[]')
    return Array.isArray(stored) ? stored.filter(item => item && typeof item.id === 'string' && typeof item.date === 'string') : []
  } catch { return [] }
}
export default function TeaCultivationGuide() {
  const [active, setActive] = useState('overview')
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [plants, setPlants] = useState('100')
  const [year, setYear] = useState('1')
  const [rounds, setRounds] = useState('6')
  const [logs, setLogs] = useState(readLogs)
  const [message, setMessage] = useState('')
  const [record, setRecord] = useState({ date: todayString(), height: '', leaves: '', branches: '', notes: '' })
  const today = dateAt(todayString())
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(dateAt(date).getTime())
  const selected = steps.find(step => step.id === active)
  const visibleSteps = steps.filter(step => `${step.title} ${step.si} ${step.intro} ${step.tasks.join(' ')} ${JSON.stringify(guideMeasurements[step.id] || {})}`.toLowerCase().includes(query.trim().toLowerCase()))
  const selectedGroup = guideGroups.find(group => group.topics.includes(active))
  const orderedTopics = guideGroups.flatMap(group => group.topics)
  const utilityNavigation = [['calendar', 'Maintenance calendar']]
  const dose = year === '1' ? rounds === '6' ? 15 : 21 : rounds === '6' ? 21 : 32
  function navigate(id) { setActive(id); setQuery('') }
  function storeLogs(next) {
    setLogs(next)
    try { localStorage.setItem('tea-guide-growth-v1', JSON.stringify(next)); setMessage('Saved on this browser.') }
    catch { setMessage('Storage is unavailable. Records remain in this session only.') }
  }
  function addRecord(event) {
    event.preventDefault()
    storeLogs([{ ...record, id: crypto.randomUUID() }, ...logs])
    setRecord({ date: todayString(), height: '', leaves: '', branches: '', notes: '' })
  }
  return <div className="min-h-screen bg-[#f5f6f1] px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="self-start rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4">
          <label htmlFor="cultivation-search" className="text-xs font-bold uppercase tracking-wider text-slate-500">Explore the guide</label>
          <p className="mt-2 text-xs leading-6 text-slate-400">වගාවේ පිළිවෙළට ප්‍රධාන අදියර 5ක්</p>
          <input id="cultivation-search" className={field} type="search" placeholder="Search any topic…" value={query} onChange={event => setQuery(event.target.value)} />
          <nav aria-label="Cultivation stages" className="mt-4 space-y-2">{guideGroups.filter(group => !query.trim() || group.topics.some(id => visibleSteps.some(step => step.id === id))).map(group => {
            const groupIndex = guideGroups.indexOf(group)
            const expanded = selectedGroup?.id === group.id || Boolean(query.trim())
            const matching = group.topics.filter(id => !query.trim() || visibleSteps.some(step => step.id === id))
            return <div key={group.id}><button onClick={() => navigate(group.topics[0])} aria-current={selectedGroup?.id === group.id ? 'step' : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${selectedGroup?.id === group.id ? 'bg-emerald-900 text-white' : 'bg-slate-50 text-slate-700 hover:bg-emerald-50'}`}><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${selectedGroup?.id === group.id ? 'bg-white/15' : 'bg-white text-emerald-800'}`}>{String(groupIndex + 1).padStart(2, '0')}</span><span><span className="block text-sm font-semibold">{group.title}</span><span className={`mt-1 block text-[10px] leading-5 ${selectedGroup?.id === group.id ? 'text-emerald-100' : 'text-slate-500'}`}>{group.si}</span></span></button>{expanded && <div className="ml-7 mt-2 space-y-1 border-l border-emerald-100 pl-3">{matching.map(id => <button key={id} onClick={() => navigate(id)} aria-current={active === id ? 'page' : undefined} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-6 ${active === id ? 'bg-emerald-50 font-bold text-emerald-900' : 'text-slate-500 hover:bg-slate-50'}`}>{steps.find(step => step.id === id).title}</button>)}</div>}</div>
          })}</nav>
          {query.trim() && !visibleSteps.length && <p className="py-4 text-sm text-slate-500">No topics found. Try “water” or “පොහොර”.</p>}
          <nav aria-label="Guide tools" className="mt-5 space-y-1 border-t border-slate-100 pt-4">{utilityNavigation.map(([id, title]) => <button key={id} onClick={() => navigate(id)} aria-current={id === active ? 'page' : undefined} className={`block w-full rounded-lg px-3 py-2 text-left text-xs ${active === id ? 'bg-emerald-50 font-bold text-emerald-900' : 'text-slate-500 hover:bg-slate-50'}`}>{title}</button>)}</nav>
        </aside>
        <main className="min-w-0 space-y-6">
          {active === 'overview' && <section><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">A clear path from nursery to harvest</p><h2 className="mt-2 text-2xl font-bold">Five stages. Every action illustrated.</h2><p className="mt-3 text-sm leading-8 text-slate-500">ඔබේ වගාවට අදාළ අදියර තෝරන්න. ඒ යටතේ ඇති සියලු උපදෙස් pictures සමඟ පිළිවෙළට බලන්න.</p><div className="cultivation-stage-grid">{guideGroups.map((group, index) => <StageCard key={group.id} group={group} index={index} onSelect={() => navigate(group.topics[0])} />)}</div></section>}
          {selectedGroup && <section aria-label="Topics in this stage" className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Stage {guideGroups.indexOf(selectedGroup) + 1} of 5 · {selectedGroup.title}</p><div className="mt-3 flex flex-wrap gap-2">{selectedGroup.topics.map((id, index) => <button key={id} aria-current={active === id ? 'page' : undefined} onClick={() => navigate(id)} className={`rounded-xl border px-4 py-2.5 text-sm ${active === id ? 'border-emerald-900 bg-emerald-900 font-semibold text-white' : 'border-slate-200 text-slate-600 hover:border-emerald-300'}`}>{index + 1}. {steps.find(step => step.id === id).title}</button>)}</div></section>}
          {selected && <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Topic {selectedGroup.topics.indexOf(active) + 1} of {selectedGroup.topics.length} · {selected.time}</p><h2 className="mt-3 text-2xl font-bold">{selected.title}</h2><p className="mt-2 font-medium text-emerald-800">{selected.si}</p><p className="mt-5 text-sm leading-8 text-slate-600">{selected.intro}</p><InstructionFlow guide={selected} /><MeasurementGuide topic={selected.id} />{selected.table && <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-emerald-50 text-emerald-950"><tr>{selected.table.headers.map(header => <th key={header} className="px-4 py-4">{header}</th>)}</tr></thead><tbody>{selected.table.rows.map(row => <tr key={row[0]} className="border-t border-slate-100">{row.map(cell => <td key={cell} className="px-4 py-4 leading-7">{cell}</td>)}</tr>)}</tbody></table></div>}<div className="mt-6 grid gap-4 sm:grid-cols-2">{selected.sections.map(section => <section key={section.title} className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"><h3 className="font-semibold text-emerald-950">{section.title}</h3><p className="mt-2 text-sm leading-8 text-slate-600">{section.text}</p></section>)}</div>
            {active === 'bush' && <section className="mt-6"><h3 className="font-bold">See the formation sequence</h3><div className="mt-4 grid gap-3 sm:grid-cols-3">{[['01', 'First centering', '20–25 cm', 'මාස 9–12දී වර්ධනය තක්සේරු කරන්න.'], ['02', 'Second cut', '35–40 cm', 'පළමු cut එකෙන් මාස 4–6කට පසු තක්සේරු කරන්න.'], ['03', 'Tipping', '45–50 cm', 'ප්‍රමාණවත් නැවත වර්ධනයෙන් පසු පමණයි.']].map(([number, title, height, note]) => <div key={number} className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4"><p className="text-xs font-semibold text-emerald-700">{number} / {title}</p><p className="mt-3 text-2xl font-bold text-emerald-950">{height}</p><p className="mt-3 text-xs leading-7 text-slate-600">{note}</p></div>)}</div><p className="mt-3 text-xs leading-7 text-slate-500">Heights are measured from ground level. Assess health and regrowth before cutting; postpone during drought.</p></section>}
            {active === 'fertilizer' && <section className="mt-7 rounded-2xl bg-slate-50 p-5"><h3 className="font-bold">T200 quantity calculator</h3><p className="mt-2 text-sm text-slate-500">එක් වාරයකට අවශ්‍ය පොහොර ප්‍රමාණය ගණනය කරන්න.</p><div className="mt-4 grid gap-4 sm:grid-cols-3"><label className="text-sm">Number of plants<input className={field} type="number" min="1" step="1" value={plants} onChange={event => setPlants(event.target.value)} /></label><label className="text-sm">Field year<select className={field} value={year} onChange={event => setYear(event.target.value)}><option value="1">First year</option><option value="2">Second year</option></select></label><label className="text-sm">Programme<select className={field} value={rounds} onChange={event => setRounds(event.target.value)}><option value="6">6 rounds / year</option><option value="4">4 rounds / year</option></select></label></div><div aria-live="polite" className="mt-4 rounded-xl bg-emerald-900 p-4 text-white"><p className="text-2xl font-bold">{Number(plants) > 0 && Number.isInteger(Number(plants)) ? `${(Number(plants) * dose / 1000).toLocaleString(undefined, { maximumFractionDigits: 3 })} kg` : 'Enter a valid plant count'}</p><p className="mt-2 text-sm text-emerald-100">{dose} g / plant / application · T200</p></div><p className="mt-3 text-xs leading-6 text-slate-500">Reference calculation from supplied SP 02 guidance. Confirm the programme locally and assess establishment and soil moisture before application.</p></section>}
            {active === 'growth' && <section className="mt-7 border-t border-slate-200 pt-6"><h3 className="font-bold">Growth records</h3><form onSubmit={addRecord} className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm">Observation date<input required type="date" max={todayString()} className={field} value={record.date} onChange={event => setRecord({ ...record, date: event.target.value })} /></label>{[['height', 'Height (cm)'], ['leaves', 'Healthy leaves'], ['branches', 'Side branches']].map(([key, label]) => <label key={key} className="text-sm">{label}<input required type="number" min="0" step={key === 'height' ? '0.1' : '1'} className={field} value={record[key]} onChange={event => setRecord({ ...record, [key]: event.target.value })} /></label>)}<label className="text-sm sm:col-span-2">Field notes<textarea className={field} maxLength={1000} placeholder="Plant or plot name, moisture, symptoms, care completed…" value={record.notes} onChange={event => setRecord({ ...record, notes: event.target.value })} /></label><button className="rounded-xl bg-emerald-900 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800">Save observation</button></form><p role="status" className="mt-3 text-xs text-slate-500">{message || 'Records are saved on this browser only.'}</p><div className="mt-5 space-y-3">{!logs.length && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">No observations yet. Add your first field record above.</p>}{logs.map(item => <div key={item.id} className="rounded-xl border border-slate-200 p-4"><div className="flex justify-between gap-4"><p className="text-sm font-bold">{item.date}</p><button onClick={() => storeLogs(logs.filter(log => log.id !== item.id))} className="text-xs text-red-700" aria-label={`Delete observation from ${item.date}`}>Delete</button></div><p className="mt-2 text-sm text-emerald-800">{item.height} cm · {item.leaves} leaves · {item.branches} branches</p><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-500">{item.notes}</p></div>)}</div></section>}
            <div className="mt-7 flex justify-between gap-3 border-t border-slate-100 pt-5"><button className="text-sm font-semibold text-slate-500 hover:text-emerald-800" onClick={() => navigate('overview')}>← All sections</button><button className="text-sm font-semibold text-emerald-800" onClick={() => navigate(orderedTopics[orderedTopics.indexOf(active) + 1] || 'calendar')}>Next section →</button></div>
          </article>}
          {active === 'calendar' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Your field roadmap</p><h2 className="mt-2 text-2xl font-bold">Maintenance calendar</h2><label className="mt-5 block max-w-xs text-sm font-medium">Planting date<input className={field} type="date" value={date} onChange={event => setDate(event.target.value)} /></label><p className="mt-3 text-sm leading-7 text-slate-500">{validDate ? 'Dates are planning checkpoints calculated from your planting date.' : 'Select a planting date to calculate your checkpoints.'} Second cutting follows the actual first cut by 4–6 months; tipping depends on regrowth.</p><ol className="mt-6 space-y-4">{milestones.map(([month, title, detail], index) => <li key={title} className="flex gap-4 rounded-xl border border-slate-100 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-800">{index + 1}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">{title}</h3><span className="text-xs font-medium text-emerald-700">{validDate ? dateAt(date, month).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : `Month ${month}`}</span></div><p className="mt-2 text-sm leading-7 text-slate-500">{detail}</p><p className="mt-2 text-xs text-slate-400">{validDate && dateAt(date, month) < today ? 'Past checkpoint · review field records' : 'Planning checkpoint · assess field conditions'}</p></div></li>)}</ol><p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm leading-7 text-emerald-900"><strong>Weekly care:</strong> check moisture, drainage, weeds, new growth and pest symptoms. Fertilizer rounds depend on the selected programme and suitable conditions. Checkpoints do not confirm task completion.</p></section>}
          {active === 'sources' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Further reading</p><h2 className="mt-2 text-2xl font-bold">Reference library</h2><p className="mt-4 text-sm leading-8 text-slate-500">මෙම guide එක ඔබ ලබාදුන් අන්තර්ගතය සහ එහි TRI යොමු අනුව සංවිධානය කර ඇත. ප්‍රදේශයට අදාළ යාවත්කාලීන නිර්දේශ සඳහා TRI උපදෙස් බලන්න.</p><div className="mt-5 space-y-3">{sources.map(([title, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm font-medium text-emerald-800 hover:bg-emerald-50">{title}<span aria-hidden="true">↗</span></a>)}</div></section>}
          <p className="px-1 text-xs leading-6 text-slate-500">Field planning guidance based on supplied reference material. Confirm fertilizer, cutting and treatment decisions with current regional TRI advice. Plant age alone does not determine readiness.</p>
        </main>
      </div>
    </div>
  </div>
}
