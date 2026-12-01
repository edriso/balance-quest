import { Bike, Check, Compass, Footprints, House, Languages, Layers3, Navigation, ShieldCheck, Target, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '../i18n/I18n'
import { forLevel, type Level } from '../training/library'
import type { Stats } from '../training/progress'

export function Shell({ page, children }: { page: 'home' | 'progress'; children: ReactNode }) {
  const { ui } = useI18n()
  const navigation = [
    { id: 'home', label: ui.nav.home, Icon: House },
    { id: 'progress', label: ui.nav.progress, Icon: Trophy },
  ] as const
  return (
    <div className="shell">
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus() }}>{ui.skip}</a>
      <header className="sidebar">
        <a href="#home" className="brand">
          <span className="brand-mark"><Navigation aria-hidden="true" size={21} strokeWidth={2.1} /><i /></span>
          <span><strong>{ui.brand}</strong><small>{ui.tagline}</small></span>
        </a>
        <nav aria-label={ui.nav.label}>
          {navigation.map(({ id, label, Icon }) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>
              <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <aside className="sidebar-tip">
          <span className="tip-icon"><ShieldCheck size={19} aria-hidden="true" /></span>
          <div><strong>{ui.tip.title}</strong><p>{ui.tip.text}</p></div>
        </aside>
      </header>
      <main id="main" tabIndex={-1} className="main">{children}</main>
    </div>
  )
}

/** Switches between Arabic (main) and English. The label is written in the language it switches to. */
export function LanguageSwitch() {
  const { copy, setLang } = useI18n()
  const { lang, label } = copy.switchTo
  return (
    <button type="button" className="lang-switch" lang={lang} onClick={() => setLang(lang)}>
      <Languages size={17} aria-hidden="true" /> {label}
    </button>
  )
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return <progress className="meter" value={value} max={max} aria-label={label} />
}

const levelIcons = [Footprints, Layers3, Target, Compass, Bike]

export function LevelSummary({ level, stats }: { level: Level; stats: Stats }) {
  const { copy, ui, f } = useI18n()
  const total = forLevel(level.id).length
  const done = stats.byLevel[level.id - 1]
  const Icon = levelIcons[level.id - 1]
  const current = level.id === stats.current.id && done < total
  const title = copy.levels[level.id].title
  return (
    <summary className={`level-row ${current ? 'current' : ''}`}>
      <span className={`icon-tile ${level.color}`}><Icon size={22} strokeWidth={1.85} aria-hidden="true" /></span>
      <span className="level-copy"><strong>{title}</strong><small>{ui.levelMeta(f.num(level.id), copy.levelKinds[level.kind])}</small></span>
      <span className="level-count">
        {done === total
          ? <span className="status"><Check size={15} aria-hidden="true" /> {ui.done}</span>
          : <><span>{ui.of(f.num(done), f.num(total))}</span><Meter value={done} max={total} label={ui.progressIn(title)} /></>}
      </span>
      <span className="level-chevron" aria-hidden="true" />
    </summary>
  )
}

export function SafetyNote({ steps }: { steps: readonly string[] }) {
  const { ui } = useI18n()
  return (
    <div className="callout">
      <ShieldCheck size={21} aria-hidden="true" />
      <div>
        <strong>{ui.safetyTitle}</strong>
        <ul>{steps.map((step) => <li key={step}>{step}</li>)}</ul>
      </div>
    </div>
  )
}
