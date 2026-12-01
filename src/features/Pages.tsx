import { Award, Bike, Check, ChevronLeft, Clock3, Compass, Footprints, Play, Sparkles, Target, Trophy, Zap } from 'lucide-react'
import { HeroArt } from '../components/Art'
import { LevelSummary, Meter, SafetyNote } from '../components/UI'
import { dateLabel, minuteLabel, num } from '../locale'
import { difficulty, durations, encouragementFor, exercises, exerciseIndex, forLevel, levels, outdoorSafety, rideNames, sessionInfo, type Duration, type Exercise, type Level, type Ride } from '../training/library'
import { achievements, planTitle, practiceTime, type Progress, type Stats } from '../training/progress'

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
  const journeyComplete = stats.completed.size === exercises.length
  const { draft } = progress
  const returning = progress.entries.length > 0 || draft !== null
  return (
    <>
      <header className="home-heading" id="home">
        {returning
          ? <div><h1>أهلًا بعودتك!</h1><p className="subheading">{encouragementFor(Date.now())}</p></div>
          : <div><h1>أهلًا بك! هيّا نتدرّب</h1><p className="subheading">تدرّب على التوازن في البيت خطوة خطوة، ثم جرّب الركوب مع شخص بالغ.</p></div>}
      </header>
      <section className="hero" aria-labelledby="quest-heading">
        <div className="hero-copy">
          <span className="quest-label"><Sparkles size={15} aria-hidden="true" /> {draft ? 'تابع من حيث توقّفت' : 'مهمّة اليوم'}</span>
          <h2 id="quest-heading">{draft ? planTitle(draft) : journeyComplete ? 'عُد إلى الأساسيات' : stats.current.title}</h2>
          <p>{draft ? exerciseIndex.get(draft.queue[draft.index])?.title : journeyComplete ? 'جرّب من جديد بعض التمارين التي بدأت بها.' : stats.current.description}</p>
          <div className="hero-meta">
            {draft
              ? (draft.minutes ? <><Clock3 size={16} aria-hidden="true" /> التمرين {num(draft.index + 1)} من {num(draft.queue.length)}</> : <><Compass size={16} aria-hidden="true" /> تمرين واحد</>)
              : stats.current.id < 4 || journeyComplete
              ? <><Clock3 size={16} aria-hidden="true" /> {minuteLabel(5)}<i /> {journeyComplete ? 'في المنزل' : `المستوى ${num(stats.current.id)}`}</>
              : <><Compass size={16} aria-hidden="true" /> {stats.current.kind}</>}
          </div>
          {draft
            ? <a className="button primary" href="#player"><Play size={17} fill="currentColor" aria-hidden="true" /> تابع التدريب</a>
            : <button type="button" className="button primary" onClick={startQuest}><Play size={17} fill="currentColor" aria-hidden="true" /> {stats.current.id === 5 && !journeyComplete ? 'اقرأ دليل الركوب' : 'ابدأ التدريب'}</button>}
        </div>
        <HeroArt />
      </section>
      <section className="home-section" id="practice" aria-labelledby="quick-heading">
        <div className="section-heading"><div><h2 id="quick-heading" tabIndex={-1}>تدريب سريع</h2><p>كم دقيقة لديك؟ اختر الوقت وسنرتّب لك التمارين.</p></div></div>
        <div className="quick-grid">
          {durations.map((minutes) => {
            const item = sessionInfo[minutes]
            const Icon = quickIcons[minutes]
            return <button type="button" key={minutes} className="quick-card" onClick={() => startSession(minutes)}>
              <span className="quick-top"><span className={`icon-tile ${item.color}`}><Icon size={20} strokeWidth={1.9} aria-hidden="true" /></span><span className="quick-time">{minuteLabel(minutes)}</span></span>
              <span className="quick-title">{item.title}</span>
            </button>
          })}
        </div>
        <label className="rest-preference"><input type="checkbox" checked={progress.rest} onChange={toggleRest} /><span>أضف استراحات قصيرة بين التمارين</span></label>
      </section>
      <section className="home-section journey-section" id="journey" aria-labelledby="journey-heading">
        <div className="section-heading"><div><h2 id="journey-heading" tabIndex={-1}>مسار التمارين</h2><p>أكملت {num(stats.completed.size)} من {num(exercises.length)} تمرينًا</p></div></div>
        <div className="level-list">{levels.map((level) => (
          <details className="level-disclosure" key={level.id} id={`level/${level.id}`} open={level.id === openLevel ? true : undefined}>
            <LevelSummary level={level} stats={stats} />
            <div className="level-body">
              <p>{level.description}</p>
              {level.id === 5 ? (
                <>
                  <SafetyNote steps={outdoorSafety} />
                  <p className="ride-progression">ابدأ بالسير في خط مستقيم. تدرّب على التوقّف أولًا. جرّب الدوران عندما تستطيع التوقّف بسهولة.</p>
                  {(['Bicycle', 'E-scooter'] as const).map((ride) => <RideGroup key={ride} ride={ride} stats={stats} startExercise={startExercise} />)}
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
  const items = forLevel(5).filter((item) => item.ride === ride)
  const done = items.filter((item) => stats.completed.has(item.id)).length
  return (
    <details className="ride-group">
      <summary>{rideNames[ride]} <small>{num(done)} من {num(items.length)}</small></summary>
      <ExerciseList items={items} stats={stats} startExercise={startExercise} />
    </details>
  )
}

function ExerciseList({ items, stats, startExercise }: { items: Exercise[]; stats: Stats; startExercise: HomeProps['startExercise'] }) {
  return (
    <ul className="exercise-list">
      {items.map((item) => <li key={item.id}>
        <button type="button" className="exercise-link" onClick={() => startExercise(item)}>
          <span className="level-copy"><strong>{item.title}</strong><small>{item.ride ? 'دليل قبل الركوب' : `${difficulty(item)} · ${minuteLabel(item.seconds / 60)}`}</small></span>
          {stats.completed.has(item.id) && <span className="status"><Check size={16} aria-hidden="true" /> مكتمل</span>}
          <ChevronLeft className="row-chevron" size={18} aria-hidden="true" />
        </button>
      </li>)}
    </ul>
  )
}

const awardIcons = [Footprints, Compass, Target, Award, Sparkles, Bike]

export function ProgressPage({ progress, stats }: OverviewProps) {
  const recent = progress.entries.slice().sort((a, b) => b.at - a.at).slice(0, 6)
  const unlocked = achievements.filter((item) => item.goal(stats, progress)).length
  return (
    <>
      <header className="page-heading"><h1>تقدّمي</h1><p className="subheading">هنا ترى ما تمرّنت عليه وكم استغرق تدريبك.</p></header>
      <div className="summary-band"><span className="icon-tile green"><Footprints size={23} aria-hidden="true" /></span><div><strong>أكملت {num(stats.completed.size)} من {num(exercises.length)} تمرينًا</strong><Meter value={stats.completed.size} max={exercises.length} label="التقدّم في مسار التمارين" /></div><a href="#journey" className="text-link">مسار التمارين</a></div>
      <div className="stat-grid">
        {[{ label: 'جلسات مكتملة', value: num(progress.sessions.length), Icon: Target, color: 'yellow' }, { label: 'وقت التدريب', value: practiceTime(stats.seconds), Icon: Clock3, color: 'peach' }, { label: 'نقاط الخبرة', value: num(stats.xp), Icon: Zap, color: 'green' }].map(({ label, value, Icon, color }) => (
          <div className="stat panel" key={label}><span className={`icon-tile ${color}`}><Icon size={20} aria-hidden="true" /></span><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <section className="home-section">
        <div className="section-heading"><h2>آخر التمارين</h2></div>
        {recent.length ? <ul className="activity panel">{recent.map((item) => <li key={item.id}><Check size={17} aria-hidden="true" /><strong>{exerciseIndex.get(item.exerciseId)?.title}</strong><time dateTime={new Date(item.at).toISOString()}>{dateLabel(item.at)}</time></li>)}</ul>
          : <div className="empty panel"><Footprints size={28} aria-hidden="true" /><h3>كل رحلة تبدأ بخطوة</h3><p>أكمل تمرينك الأول وستراه هنا.</p><a href="#practice" className="button secondary">اختر جلسة تدريب</a></div>}
      </section>
      <section className="home-section">
        <details className="award-disclosure">
          <summary><Trophy size={19} aria-hidden="true" /><span>الإنجازات</span><small>{num(unlocked)} من {num(achievements.length)}</small></summary>
          <div className="achievement-grid">
            {achievements.map((item, index) => {
              const Icon = awardIcons[index]
              const earned = item.goal(stats, progress)
              return <article key={item.title} className={`achievement panel ${earned ? 'earned' : ''}`}><span className="icon-tile yellow"><Icon size={21} aria-hidden="true" /></span><div><h3>{item.title}</h3><p>{item.description}</p><small>{earned ? 'حصلت عليه!' : 'لم تحصل عليه بعد'}</small></div></article>
            })}
          </div>
        </details>
      </section>
    </>
  )
}
