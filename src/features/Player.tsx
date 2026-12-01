import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, Clock3, FastForward, Pause, Play, RotateCcw, Shuffle, Sparkles, Trophy } from 'lucide-react'
import { Diagram } from '../components/Art'
import { Meter, SafetyNote } from '../components/UI'
import { minuteLabel, num, parsePracticeMinutes, timerLabel } from '../locale'
import { exerciseIndex, exercises, indoorSafety, outdoorSafety, rideNames, type Level } from '../training/library'
import { clockElapsed, emptyClock, planTitle, type Clock, type Plan } from '../training/progress'

function useNow(deadline: number | null) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (deadline === null) return
    const endsAt = deadline
    const interval = window.setInterval(() => {
      const now = Date.now()
      setNow((previous) => Math.ceil((endsAt - previous) / 1000) === Math.ceil((endsAt - now) / 1000) ? previous : now)
      if (now >= endsAt) window.clearInterval(interval)
    }, 200)
    return () => window.clearInterval(interval)
  }, [deadline])
  return now
}

interface PlayerProps {
  plan: Plan
  currentLevel: number
  update: (plan: Plan) => void
  advance: (seconds?: number) => void
}

export function Player({ plan, update, advance, currentLevel }: PlayerProps) {
  const item = exerciseIndex.get(plan.queue[plan.index])!
  const [replacing, setReplacing] = useState(false)
  const [rideMinutes, setRideMinutes] = useState('')
  const [invalidMinutes, setInvalidMinutes] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const limit = item.seconds * 1000
  const now = useNow(plan.clock.startedAt === null ? null : plan.clock.startedAt + limit - plan.clock.elapsed)
  const elapsed = clockElapsed(plan.clock, now, limit)
  const remaining = Math.ceil((limit - elapsed) / 1000)
  const running = plan.clock.startedAt !== null && remaining > 0
  const started = plan.clock.startedAt !== null || plan.clock.elapsed > 0

  useEffect(() => { heading.current?.focus() }, [])

  function changeClock(clock: Clock) {
    update({ ...plan, clock })
  }

  const leave = plan.minutes ? '#practice' : `#level/${item.level}`
  return (
    <div className="player-page">
      <a className="back-link" href={leave}><ChevronRight size={19} aria-hidden="true" /> {plan.minutes ? 'العودة إلى التدريب السريع' : 'العودة إلى التمارين'}</a>
      {plan.minutes && <div className="player-steps"><span>{planTitle(plan)} · التمرين {num(plan.index + 1)} من {num(plan.queue.length)}</span><Meter value={plan.index} max={plan.queue.length} label="التقدّم في الجلسة" /></div>}
      <header className="page-heading">
        <p className="eyebrow">{item.ride ? `${rideNames[item.ride]} · تدريب في الخارج` : `المستوى ${num(item.level)} · ${minuteLabel(item.seconds / 60)}`}</p>
        <h1 ref={heading} tabIndex={-1}>{item.title}</h1><p className="subheading">{item.description}</p>
      </header>
      <div className="player-grid">
        <div className="player-visual panel"><Diagram name={item.diagram} ride={item.ride} /></div>
        <section className="instruction panel">
          <h2>{item.ride ? 'اقرأ قبل الركوب' : 'خطوات التمرين'}</h2>
          <SafetyNote steps={item.ride ? outdoorSafety : item.level === 4
            ? [...indoorSafety, 'اطلب مساعدة شخص بالغ إذا استخدمت الدراجة أو السكوتر.']
            : indoorSafety} />
          <ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <details><summary>طريقة أسهل وما يجب تجنّبه</summary><p>{item.easier}</p><p className="mistake"><strong>تجنّب</strong> {item.mistake}</p></details>
        </section>
        {!item.ride && (
          <section className="practice-controls panel" aria-label="مؤقّت التمرين">
            <div className="timer"><Clock3 size={19} aria-hidden="true" /><bdi dir="ltr" role="timer" aria-label="الوقت المتبقّي">{timerLabel(remaining)}</bdi></div>
            <div className="timer-caption" role="status">{remaining === 0 ? 'انتهى الوقت. اضغط «سجّل التمرين» عندما تكون جاهزًا.' : item.reps ?? 'تدرّب ببطء. يمكنك التوقّف متى أردت.'}</div>
            <Meter value={elapsed / 1000} max={item.seconds} label="تقدّم المؤقّت" />
            <div className="timer-controls">
              {running
                ? <button className="button primary" type="button" onClick={() => changeClock({ elapsed: clockElapsed(plan.clock, Date.now(), limit), startedAt: null })}><Pause size={18} aria-hidden="true" /> أوقف العدّ</button>
                : remaining > 0 && <button className="button primary" type="button" onClick={() => changeClock({ elapsed: plan.clock.elapsed, startedAt: Date.now() })}><Play size={18} aria-hidden="true" /> {plan.clock.elapsed ? 'تابع العدّ' : 'ابدأ المؤقّت'}</button>}
              {started && <button className="button secondary icon-button" type="button" aria-label="ابدأ العدّ من جديد" title="ابدأ العدّ من جديد" onClick={() => changeClock(emptyClock)}><RotateCcw size={19} aria-hidden="true" /></button>}
              {remaining === 0 && <button className="button primary" type="button" onClick={() => advance(item.seconds)}><Check size={18} aria-hidden="true" /> سجّل التمرين</button>}
            </div>
            {remaining > 0 && started && <button type="button" className="text-link finish-early" onClick={() => advance(Math.floor(clockElapsed(plan.clock, Date.now(), limit) / 1000))}>سجّل التمرين الآن</button>}
          </section>
        )}
      </div>
      {item.ride && (
        <form className="ride-log panel" onSubmit={(event) => {
          event.preventDefault()
          const minutes = parsePracticeMinutes(rideMinutes)
          if (minutes === null) setInvalidMinutes(true)
          else advance(minutes * 60)
        }}>
          <div><h2>سجّل تدريبك بعد الركوب</h2><p>عُد إلى هاتفك بعد أن تتوقّف وتنزل.</p></div>
          <label>دقائق التدريب (اختياري)<input type="text" inputMode="numeric" value={rideMinutes} placeholder="٠" aria-invalid={invalidMinutes} aria-describedby={invalidMinutes ? 'ride-minutes-error' : undefined} onChange={(event) => {
            setRideMinutes(event.target.value)
            setInvalidMinutes(false)
          }} /></label>
          <button type="submit" className="button primary"><Check size={18} aria-hidden="true" /> سجّل التدريب</button>
          {invalidMinutes && <p className="form-error" id="ride-minutes-error" role="alert">اكتب عدد الدقائق من ٠ إلى ١٨٠ من دون كسور.</p>}
        </form>
      )}
      {plan.minutes && (
        <div className="session-options">
          <button className="button secondary" type="button" aria-expanded={replacing} aria-controls={replacing ? 'replace-options' : undefined} onClick={() => setReplacing(!replacing)}><Shuffle size={17} aria-hidden="true" /> بدّل التمرين</button>
          <button className="button secondary" type="button" onClick={() => advance()}><FastForward size={17} aria-hidden="true" /> تخطَّ التمرين</button>
          {replacing && <div id="replace-options" className="replace-options panel"><h2>اختر تمرينًا آخر</h2>
            {exercises.filter((exercise) => exercise.id !== item.id && exercise.level <= Math.min(3, currentLevel)).map((alternative) => <button type="button" key={alternative.id} onClick={() => {
              const queue = [...plan.queue]
              queue[plan.index] = alternative.id
              update({ ...plan, queue, clock: emptyClock })
              window.scrollTo(0, 0)
            }}>{alternative.title}</button>)}
          </div>}
        </div>
      )}
    </div>
  )
}

export function Rest({ nextTitle, startAt, duration, next }: { nextTitle: string; startAt: number; duration: number; next: () => void }) {
  const deadline = startAt + duration * 1000
  const now = useNow(deadline)
  const remaining = Math.max(0, Math.min(duration, Math.ceil((deadline - now) / 1000)))
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className="result panel">
      <span className="icon-tile green"><Clock3 size={27} aria-hidden="true" /></span>
      <h1 ref={heading} tabIndex={-1}>{remaining ? 'خذ نفسًا واسترح قليلًا' : 'جاهز؟ هيّا نتابع!'}</h1>
      <bdi dir="ltr" className="timer" role="timer" aria-label="وقت الاستراحة المتبقّي">{timerLabel(remaining)}</bdi>
      <p>التمرين التالي · {nextTitle}</p>
      <button className="button primary" type="button" onClick={next}>التمرين التالي</button>
      <a href="#home" className="text-link">أكمل لاحقًا</a>
    </section>
  )
}

export interface ResultInfo {
  title: string
  total: number
  xp: number
  newAwards: string[]
  level: Level['id']
  session: boolean
}

export function Result({ result }: { result: ResultInfo }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className="result panel">
      <span className={`icon-tile yellow ${result.total ? 'celebrate' : ''}`}><Trophy size={30} aria-hidden="true" /></span>
      <h1 ref={heading} tabIndex={-1}>{result.title}</h1>
      <p>{result.total ? 'هل لاحظت حركة صارت أسهل عليك اليوم؟ هذا تقدّمك.' : 'لا بأس! عُد وتدرّب متى شئت.'}</p>
      {result.total > 0 && <p className="result-stats">التمارين المكتملة: {num(result.total)}{result.xp > 0 && ` · نقاط الخبرة المكتسبة: ${num(result.xp)}`}</p>}
      {result.newAwards.length > 0 && <p className="result-award"><Sparkles size={18} aria-hidden="true" /> {result.newAwards.length === 1 ? 'إنجاز جديد' : 'إنجازات جديدة'}: {result.newAwards.join('، ')}</p>}
      <div className="result-actions"><a href="#home" className="button primary">العودة إلى التدريب</a><a href={result.session ? '#progress' : `#level/${result.level}`} className="button secondary">{result.session ? 'عرض التقدّم' : 'المزيد من التمارين'}</a></div>
    </section>
  )
}
