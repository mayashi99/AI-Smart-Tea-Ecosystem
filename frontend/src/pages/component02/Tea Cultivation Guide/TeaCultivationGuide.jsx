import { useRef, useState } from 'react'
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
      <span className="cultivation-stage-badge"><span>STAGE</span>{String(index + 1).padStart(2, '0')}</span>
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
function InstructionFlow({ guide }) {
  return <section aria-label="පියවරෙන් පියවර වගා උපදෙස්" className="cultivation-picture-guide" lang="si">
    <nav className="cultivation-step-index" aria-label="මෙම මාතෘකාවේ පියවර">{guide.tasks.map((_, index) => <a key={index} href={`#cultivation-${guide.id}-${index + 1}`}><span>{String(index + 1).padStart(2, '0')}</span><span>{visualGuideData[guide.id][index][0]}</span></a>)}</nav>
    <ol className="cultivation-picture-sequence">{guide.tasks.map((task, index) => {
      const [title, badge, explanation, diagram, rowIndexes] = visualGuideData[guide.id][index]
      const number = String(index + 1).padStart(2, '0')
      return <li key={`${guide.id}-${index}`} id={`cultivation-${guide.id}-${index + 1}`} className="cultivation-picture-step"><figure className="cultivation-sequential-card">
        <figcaption className="cultivation-card-titlebar"><span className="cultivation-card-order" aria-hidden="true">{number}</span><div><p className="cultivation-eyebrow">පියවර {number} / {String(guide.tasks.length).padStart(2, '0')}</p><h4>{title}</h4></div><span className="cultivation-step-type">{rowIndexes.length ? 'මැන බලමු' : 'ක්‍රියා කරමු'}</span></figcaption>
        <div className="cultivation-card-body">
          <div className="cultivation-annotated-photo"><TaskImage topic={guide.id} index={index} alt={`${title}. ${explanation}`} /><div className="cultivation-photo-label"><GuideIcon type={rowIndexes.length ? 'measure' : 'check'} /><strong>{badge}</strong></div></div>
          <div className="cultivation-card-explanation"><span className="cultivation-card-kicker">කරන්න ඕන දේ</span><p className="cultivation-simple-instruction">{explanation}</p><FieldDiagram type={diagram} topic={guide.id} caption={badge} /><details className="cultivation-action-detail"><summary>මෙම පියවරේ වැඩි විස්තර</summary><p>{task}</p></details></div>
        </div>
        <div className="cultivation-card-end"><span><GuideIcon type="check" />පියවර {number}</span></div>
      </figure>{index < guide.tasks.length - 1 && <div className="cultivation-sequence-connector" aria-hidden="true"><span>↓</span>ඊළඟ පියවර {String(index + 2).padStart(2, '0')}</div>}</li>
    })}</ol>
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
export default function TeaCultivationGuide() {
  const contentRef = useRef(null)
  const [active, setActive] = useState('overview')
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const today = dateAt(todayString())
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(dateAt(date).getTime())
  const selected = steps.find(step => step.id === active)
  const visibleSteps = steps.filter(step => `${step.title} ${step.si} ${step.intro} ${step.tasks.join(' ')} ${JSON.stringify(guideMeasurements[step.id] || {})}`.toLowerCase().includes(query.trim().toLowerCase()))
  const selectedGroup = guideGroups.find(group => group.topics.includes(active))
  const orderedTopics = guideGroups.flatMap(group => group.topics)
  const utilityNavigation = [['calendar', 'Maintenance calendar']]
  function navigate(id) {
    setActive(id)
    setQuery('')
    requestAnimationFrame(() => {
      contentRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' })
    })
  }
  return <div className="cultivation-page min-h-screen px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="cultivation-sidebar self-start rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4">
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
        <main ref={contentRef} className="min-w-0 space-y-6">
          {active === 'overview' && <section><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">A clear path from nursery to harvest</p><h2 className="mt-2 text-2xl font-bold">Five stages. Every action illustrated.</h2><p className="mt-3 text-sm leading-8 text-slate-500">ඔබේ වගාවට අදාළ අදියර තෝරන්න. ඒ යටතේ ඇති සියලු උපදෙස් pictures සමඟ පිළිවෙළට බලන්න.</p><div className="cultivation-stage-grid">{guideGroups.map((group, index) => <StageCard key={group.id} group={group} index={index} onSelect={() => navigate(group.topics[0])} />)}</div></section>}
          {selectedGroup && <section aria-label="Topics in this stage" className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Stage {guideGroups.indexOf(selectedGroup) + 1} of 5 · {selectedGroup.title}</p><div className="mt-3 flex flex-wrap gap-2">{selectedGroup.topics.map((id, index) => <button key={id} aria-current={active === id ? 'page' : undefined} onClick={() => navigate(id)} className={`rounded-xl border px-4 py-2.5 text-sm ${active === id ? 'border-emerald-900 bg-emerald-900 font-semibold text-white' : 'border-slate-200 text-slate-600 hover:border-emerald-300'}`}>{index + 1}. {steps.find(step => step.id === id).title}</button>)}</div></section>}
          {selected && <article className="cultivation-topic"><InstructionFlow guide={selected} />{selected.table && <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-emerald-50 text-emerald-950"><tr>{selected.table.headers.map(header => <th key={header} className="px-4 py-4">{header}</th>)}</tr></thead><tbody>{selected.table.rows.map(row => <tr key={row[0]} className="border-t border-slate-100">{row.map(cell => <td key={cell} className="px-4 py-4 leading-7">{cell}</td>)}</tr>)}</tbody></table></div>}<div className="mt-6 grid gap-4 sm:grid-cols-2">{selected.sections.map(section => <section key={section.title} className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4"><h3 className="font-semibold text-emerald-950">{section.title}</h3><p className="mt-2 text-sm leading-8 text-slate-600">{section.text}</p></section>)}</div>
            {active === 'bush' && <section className="mt-6"><h3 className="font-bold">See the formation sequence</h3><div className="mt-4 grid gap-3 sm:grid-cols-3">{[['01', 'First centering', '20–25 cm', 'මාස 9–12දී වර්ධනය තක්සේරු කරන්න.'], ['02', 'Second cut', '35–40 cm', 'පළමු cut එකෙන් මාස 4–6කට පසු තක්සේරු කරන්න.'], ['03', 'Tipping', '45–50 cm', 'ප්‍රමාණවත් නැවත වර්ධනයෙන් පසු පමණයි.']].map(([number, title, height, note]) => <div key={number} className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4"><p className="text-xs font-semibold text-emerald-700">{number} / {title}</p><p className="mt-3 text-2xl font-bold text-emerald-950">{height}</p><p className="mt-3 text-xs leading-7 text-slate-600">{note}</p></div>)}</div></section>}
            <div className="mt-7 flex justify-between gap-3 border-t border-slate-100 pt-5"><button className="text-sm font-semibold text-slate-500 hover:text-emerald-800" onClick={() => navigate('overview')}>← All sections</button><button className="text-sm font-semibold text-emerald-800" onClick={() => navigate(orderedTopics[orderedTopics.indexOf(active) + 1] || 'calendar')}>Next section →</button></div>
          </article>}
          {active === 'calendar' && <section className="cultivation-calendar" aria-labelledby="calendar-title">
            <header className="calendar-heading"><div><p className="calendar-eyebrow">FIELD PLANNING · 24 MONTHS</p><h2 id="calendar-title">Maintenance calendar</h2><p lang="si">පැළ සිටුවීමේ දිනය අනුව ඔබේ වගාවේ නඩත්තු කටයුතු සැලසුම් කරන්න.</p></div><span className="calendar-heading-icon"><GuideIcon type="example" /></span></header>
            <div className="calendar-setup"><div><label htmlFor="calendar-planting-date">Planting date</label><p>Your schedule starts here.</p></div><div className="calendar-date-control"><input id="calendar-planting-date" type="date" value={date} onChange={event => setDate(event.target.value)} />{date && <button type="button" onClick={() => setDate('')}>Reset</button>}</div></div>
            <div className="calendar-summary" aria-live="polite"><div><span>Planning horizon</span><strong>24 months</strong></div><div><span>Field checkpoints</span><strong>07 reviews</strong></div><div><span>Next planned review</span><strong>{validDate ? (milestones.find(([month]) => dateAt(date, month) >= today)?.[1] || 'Schedule elapsed') : 'Select a date'}</strong></div></div>
            <div className="calendar-timeline-heading"><h3>Your maintenance timeline</h3><span>{validDate ? 'Personalized schedule' : 'Schedule preview'}</span></div>
            <ol className="calendar-timeline">{milestones.map(([month, title, detail], index) => {
              const checkpoint = validDate ? dateAt(date, month) : null
              const past = checkpoint && checkpoint < today
              const nextIndex = validDate ? milestones.findIndex(([offset]) => dateAt(date, offset) >= today) : -1
              const next = index === nextIndex
              return <li key={title} className={`calendar-milestone${next ? ' is-next' : ''}`}><span className="calendar-timeline-marker">{String(index + 1).padStart(2, '0')}</span><div className="calendar-milestone-content"><div className="calendar-milestone-meta"><span>MONTH {String(month).padStart(2, '0')}</span><span className="calendar-status">{next ? 'Next review' : past ? 'Past checkpoint' : 'Planned review'}</span></div><h4>{title}</h4><p>{detail}</p><div className="calendar-checkpoint-date">{checkpoint ? <time dateTime={`${checkpoint.getFullYear()}-${String(checkpoint.getMonth() + 1).padStart(2, '0')}-${String(checkpoint.getDate()).padStart(2, '0')}`}>{checkpoint.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time> : <span>Set planting date to view date</span>}</div></div></li>
            })}</ol>
            <aside className="calendar-care"><GuideIcon type="check" /><div><h3>Keep a weekly field routine</h3><p>Check soil moisture, drainage, weeds, new growth and pest symptoms.</p></div></aside>
            <p className="calendar-footnote">Dates are planning checkpoints, not confirmation of completed work. Schedule the second cut 4–6 months after the actual first cut; assess regrowth before tipping. Apply fertilizer according to the selected programme and field conditions.</p>
          </section>}
          {active === 'sources' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Further reading</p><h2 className="mt-2 text-2xl font-bold">Reference library</h2><p className="mt-4 text-sm leading-8 text-slate-500">මෙම guide එක ඔබ ලබාදුන් අන්තර්ගතය සහ එහි TRI යොමු අනුව සංවිධානය කර ඇත. ප්‍රදේශයට අදාළ යාවත්කාලීන නිර්දේශ සඳහා TRI උපදෙස් බලන්න.</p><div className="mt-5 space-y-3">{sources.map(([title, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-sm font-medium text-emerald-800 hover:bg-emerald-50">{title}<span aria-hidden="true">↗</span></a>)}</div></section>}
        </main>
      </div>
    </div>
  </div>
}
