import { Award, Bike, Check, ChevronLeft, Clock3, Compass, Footprints, Play, Sparkles, Target, Trophy, Zap } from 'lucide-react'
import { HeroArt } from '../components/Art'
import { LanguageSwitch, LevelSummary, Meter, SafetyNote } from '../components/UI'
import { useI18n } from '../i18n/I18n'
import { planTitle } from '../i18n/text'
import { difficulty, durations, exercises, exerciseIndex, forLevel, levels, pickForDay, rides, sessionInfo, type Duration, type Exercise, type Level, type Ride } from '../training/library'
import { achievements, type Progress, type Stats } from '../training/progress'

interface OverviewProps {
  progress: Progress
  stats: Stats
}

interface HomeProps extends OverviewProps {
  openLevel?: Level['id']
  startSession: (minutes: Duration) => void
  startQuest: () => void
  startExercise: (exercise: Exercise) => void
  toggleRest: () => void
}

const quickIcons = { 5: Zap, 10: Target, 15: Sparkles }

export function Home({ progress, stats, openLevel, startSession, startQuest, startExercise, toggleRest }: HomeProps) {
  const { copy, ui, f, text } = useI18n()
  const journeyComplete = stats.completed.size === exercises.length
  const { draft } = progress
  const returning = progress.entries.length > 0 || draft !== null
  const current = copy.levels[stats.current.id]
  const draftExercise = draft && exerciseIndex.get(draft.queue[draft.index])
  return (
    <>
      <header className="home-heading" id="home">
        <h1>{returning ? ui.greetBack : ui.greetNew}</h1>
        <p className="subheading">{returning ? pickForDay(copy.encouragements, Date.now()) : ui.introNew}</p>
        <LanguageSwitch />
      </header>
      <section className="hero" aria-labelledby="quest-heading">
        <div className="hero-copy">
          <span className="quest-label"><Sparkles size={15} aria-hidden="true" /> {draft ? ui.questResume : ui.questToday}</span>
          <h2 id="quest-heading">{draft ? planTitle(copy, draft) : journeyComplete ? ui.backToBasics : current.title}</h2>
          <p>{draftExercise ? text(draftExercise).title : journeyComplete ? ui.backToBasicsText : current.description}</p>
          <div className="hero-meta">
            {draft
              ? (draft.minutes ? <><Clock3 size={16} aria-hidden="true" /> {ui.exerciseOf(f.num(draft.index + 1), f.num(draft.queue.length))}</> : <><Compass size={16} aria-hidden="true" /> {ui.singleExercise}</>)
              : stats.current.id < 4 || journeyComplete
              ? <><Clock3 size={16} aria-hidden="true" /> {f.minuteLabel(5)}<i /> {journeyComplete ? ui.atHome : ui.level(f.num(stats.current.id))}</>
              : <><Compass size={16} aria-hidden="true" /> {copy.levelKinds[stats.current.kind]}</>}
          </div>
          {draft
            ? <a className="button primary" href="#player"><Play size={17} fill="currentColor" aria-hidden="true" /> {ui.continueTraining}</a>
            : <button type="button" className="button primary" onClick={startQuest}><Play size={17} fill="currentColor" aria-hidden="true" /> {stats.current.id === 5 && !journeyComplete ? ui.readRideGuide : ui.startTraining}</button>}
        </div>
        <HeroArt />
      </section>
      <section className="home-section" id="practice" aria-labelledby="quick-heading">
        <div className="section-heading"><div><h2 id="quick-heading" tabIndex={-1}>{ui.quickTitle}</h2><p>{ui.quickText}</p></div></div>
        <div className="quick-grid">
          {durations.map((minutes) => {
            const Icon = quickIcons[minutes]
            return <button type="button" key={minutes} className="quick-card" onClick={() => startSession(minutes)}>
              <span className="quick-top"><span className={`icon-tile ${sessionInfo[minutes].color}`}><Icon size={20} strokeWidth={1.9} aria-hidden="true" /></span><span className="quick-time">{f.minuteLabel(minutes)}</span></span>
              <span className="quick-title">{copy.sessions[minutes]}</span>
            </button>
          })}
        </div>
        <label className="rest-preference"><input type="checkbox" checked={progress.rest} onChange={toggleRest} /><span>{ui.restPreference}</span></label>
      </section>
      <section className="home-section journey-section" id="journey" aria-labelledby="journey-heading">
        <div className="section-heading"><div><h2 id="journey-heading" tabIndex={-1}>{ui.journeyTitle}</h2><p>{ui.journeyCount(f.num(stats.completed.size), f.num(exercises.length))}</p></div></div>
        <div className="level-list">{levels.map((level) => (
          <details className="level-disclosure" key={level.id} id={`level/${level.id}`} open={level.id === openLevel ? true : undefined}>
            <LevelSummary level={level} stats={stats} />
            <div className="level-body">
              <p>{copy.levels[level.id].description}</p>
              {level.id === 5 ? (
                <>
                  <SafetyNote steps={copy.outdoorSafety} />
                  <p className="ride-progression">{ui.rideProgression}</p>
                  {rides.map((ride) => <RideGroup key={ride} ride={ride} stats={stats} startExercise={startExercise} />)}
                </>
              ) : <ExerciseList items={forLevel(level.id)} stats={stats} startExercise={startExercise} />}
            </div>
          </details>
        ))}</div>
      </section>
    </>
  )
}

function RideGroup({ ride, stats, startExercise }: { ride: Ride; stats: Stats; startExercise: HomeProps['startExercise'] }) {
  const { copy, ui, f } = useI18n()
  const items = forLevel(5).filter((item) => item.ride === ride)
  const done = items.filter((item) => stats.completed.has(item.id)).length
  return (
    <details className="ride-group">
      <summary>{copy.rides[ride]} <small>{ui.of(f.num(done), f.num(items.length))}</small></summary>
      <ExerciseList items={items} stats={stats} startExercise={startExercise} />
    </details>
  )
}

function ExerciseList({ items, stats, startExercise }: { items: Exercise[]; stats: Stats; startExercise: HomeProps['startExercise'] }) {
  const { copy, ui, f, text } = useI18n()
  return (
    <ul className="exercise-list">
      {items.map((item) => <li key={item.id}>
        <button type="button" className="exercise-link" onClick={() => startExercise(item)}>
          <span className="level-copy"><strong>{text(item).title}</strong><small>{item.ride ? ui.rideGuide : `${copy.difficulty[difficulty(item)]} · ${f.minuteLabel(item.seconds / 60)}`}</small></span>
          {stats.completed.has(item.id) && <span className="status"><Check size={16} aria-hidden="true" /> {ui.done}</span>}
          <ChevronLeft className="row-chevron" size={18} aria-hidden="true" />
        </button>
      </li>)}
    </ul>
  )
}

const awardIcons = [Footprints, Compass, Target, Award, Sparkles, Bike]

export function ProgressPage({ progress, stats }: OverviewProps) {
  const { copy, ui, f, text } = useI18n()
  const recent = progress.entries.slice().sort((a, b) => b.at - a.at).slice(0, 6)
  const unlocked = achievements.filter((item) => item.goal(stats, progress)).length
  const statTiles = [
    { label: ui.statSessions, value: f.num(progress.sessions.length), Icon: Target, color: 'yellow' },
    { label: ui.statTime, value: f.practiceTime(stats.seconds, ui), Icon: Clock3, color: 'peach' },
    { label: ui.statXp, value: f.num(stats.xp), Icon: Zap, color: 'green' },
  ]
  return (
    <>
      <header className="page-heading"><h1>{ui.progressTitle}</h1><p className="subheading">{ui.progressText}</p></header>
      <div className="summary-band"><span className="icon-tile green"><Footprints size={23} aria-hidden="true" /></span><div><strong>{ui.journeyCount(f.num(stats.completed.size), f.num(exercises.length))}</strong><Meter value={stats.completed.size} max={exercises.length} label={ui.journeyMeter} /></div><a href="#journey" className="text-link">{ui.journeyLink}</a></div>
      <div className="stat-grid">
        {statTiles.map(({ label, value, Icon, color }) => (
          <div className="stat panel" key={label}><span className={`icon-tile ${color}`}><Icon size={20} aria-hidden="true" /></span><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <section className="home-section">
        <div className="section-heading"><h2>{ui.recent}</h2></div>
        {recent.length
          ? <ul className="activity panel">{recent.map((item) => {
            const exercise = exerciseIndex.get(item.exerciseId)
            return <li key={item.id}><Check size={17} aria-hidden="true" /><strong>{exercise && text(exercise).title}</strong><time dateTime={new Date(item.at).toISOString()}>{f.dateLabel(item.at)}</time></li>
          })}</ul>
          : <div className="empty panel"><Footprints size={28} aria-hidden="true" /><h3>{ui.emptyTitle}</h3><p>{ui.emptyText}</p><a href="#practice" className="button secondary">{ui.emptyAction}</a></div>}
      </section>
      <section className="home-section">
        <details className="award-disclosure">
          <summary><Trophy size={19} aria-hidden="true" /><span>{ui.achievementsTitle}</span><small>{ui.of(f.num(unlocked), f.num(achievements.length))}</small></summary>
          <div className="achievement-grid">
            {achievements.map((item, index) => {
              const Icon = awardIcons[index]
              const earned = item.goal(stats, progress)
              const award = copy.achievements[item.id]
              return <article key={item.id} className={`achievement panel ${earned ? 'earned' : ''}`}><span className="icon-tile yellow"><Icon size={21} aria-hidden="true" /></span><div><h3>{award.title}</h3><p>{award.description}</p><small>{earned ? ui.earned : ui.locked}</small></div></article>
            })}
          </div>
        </details>
      </section>
    </>
  )
}
