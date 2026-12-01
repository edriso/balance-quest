import { Bike, Check, Compass, Footprints, House, Layers3, Navigation, ShieldCheck, Target, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { num } from '../locale'
import { forLevel, type Level } from '../training/library'
import type { Stats } from '../training/progress'

const navigation = [
  { id: 'home', label: 'التدريب', Icon: House },
  { id: 'progress', label: 'تقدّمي', Icon: Trophy },
] as const

export function Shell({ page, children }: { page: 'home' | 'progress'; children: ReactNode }) {
  return (
    <div className="shell">
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus() }}>تخطَّ إلى المحتوى</a>
      <header className="sidebar">
        <a href="#home" className="brand">
          <span className="brand-mark"><Navigation aria-hidden="true" size={21} strokeWidth={2.1} /><i /></span>
          <span><strong>رحلة التوازن</strong><small>تدرّب على التوازن خطوة خطوة</small></span>
        </a>
        <nav aria-label="التنقّل الرئيسي">
          {navigation.map(({ id, label, Icon }) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>
              <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <aside className="sidebar-tip">
          <span className="tip-icon"><ShieldCheck size={19} aria-hidden="true" /></span>
          <div><strong>تدرّب على مهل</strong><p>كرّر التمرين حتى يصبح أسهل.</p></div>
        </aside>
      </header>
      <main id="main" tabIndex={-1} className="main">{children}</main>
    </div>
  )
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return <progress className="meter" value={value} max={max} aria-label={label} />
}

const levelIcons = [Footprints, Layers3, Target, Compass, Bike]

export function LevelSummary({ level, stats }: { level: Level; stats: Stats }) {
  const total = forLevel(level.id).length
  const done = stats.byLevel[level.id - 1]
  const Icon = levelIcons[level.id - 1]
  const current = level.id === stats.current.id && done < total
  return (
    <summary className={`level-row ${current ? 'current' : ''}`}>
      <span className={`icon-tile ${level.color}`}><Icon size={22} strokeWidth={1.85} aria-hidden="true" /></span>
      <span className="level-copy"><strong>{level.title}</strong><small>المستوى {num(level.id)} · {level.kind}</small></span>
      <span className="level-count">
        {done === total ? <span className="status"><Check size={15} aria-hidden="true" /> مكتمل</span> : <><span>{num(done)} من {num(total)}</span><Meter value={done} max={total} label={`التقدّم في ${level.title}`} /></>}
      </span>
      <span className="level-chevron" aria-hidden="true" />
    </summary>
  )
}

export function SafetyNote({ steps }: { steps: readonly string[] }) {
  return (
    <div className="callout">
      <ShieldCheck size={21} aria-hidden="true" />
      <div>
        <strong>قبل أن تبدأ</strong>
        <ul>{steps.map((step) => <li key={step}>{step}</li>)}</ul>
      </div>
    </div>
  )
}
