import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, Clock3, FastForward, Pause, Play, RotateCcw, Shuffle, Sparkles, Trophy } from 'lucide-react'
import { Diagram } from '../components/Art'
import { Meter, SafetyNote } from '../components/UI'
import { parsePracticeMinutes } from '../i18n/format'
import { useI18n } from '../i18n/I18n'
import { planTitle } from '../i18n/text'
import { exerciseIndex, exercises, type Exercise, type LevelId } from '../training/library'
import { clockElapsed, emptyClock, type AchievementId, type Clock, type Plan } from '../training/progress'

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
  const { copy, ui, f, text } = useI18n()
  const item = exerciseIndex.get(plan.queue[plan.index])!
  const content = text(item)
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
      <a className="back-link" href={leave}><ChevronRight size={19} aria-hidden="true" /> {plan.minutes ? ui.backToQuick : ui.backToExercises}</a>
      {plan.minutes && <div className="player-steps"><span>{planTitle(copy, plan)} · {ui.exerciseOf(f.num(plan.index + 1), f.num(plan.queue.length))}</span><Meter value={plan.index} max={plan.queue.length} label={ui.sessionMeter} /></div>}
      <header className="page-heading">
        <p className="eyebrow">{item.ride ? ui.outdoorEyebrow(copy.rides[item.ride]) : ui.levelEyebrow(f.num(item.level), f.minuteLabel(item.seconds / 60))}</p>
        <h1 ref={heading} tabIndex={-1}>{content.title}</h1><p className="subheading">{content.description}</p>
      </header>
      <div className="player-grid">
        <div className="player-visual panel"><Diagram name={item.diagram} ride={item.ride} /></div>
        <section className="instruction panel">
          <h2>{item.ride ? ui.readBeforeRiding : ui.exerciseSteps}</h2>
          <SafetyNote steps={item.ride ? copy.outdoorSafety : item.level === 4
            ? [...copy.indoorSafety, copy.vehicleSafety]
            : copy.indoorSafety} />
          <ol>{content.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <details><summary>{ui.easierAndAvoid}</summary><p>{content.easier}</p><p className="mistake"><strong>{ui.avoid}</strong> {content.mistake}</p></details>
        </section>
        {!item.ride && (
          <section className="practice-controls panel" aria-label={ui.timerSection}>
            <div className="timer"><Clock3 size={19} aria-hidden="true" /><bdi dir="ltr" role="timer" aria-label={ui.timeLeft}>{f.timerLabel(remaining)}</bdi></div>
            <div className="timer-caption" role="status">{remaining === 0 ? ui.timeUp : content.reps ?? ui.defaultCaption}</div>
            <Meter value={elapsed / 1000} max={item.seconds} label={ui.timerMeter} />
            <div className="timer-controls">
              {running
                ? <button className="button primary" type="button" onClick={() => changeClock({ elapsed: clockElapsed(plan.clock, Date.now(), limit), startedAt: null })}><Pause size={18} aria-hidden="true" /> {ui.pause}</button>
                : remaining > 0 && <button className="button primary" type="button" onClick={() => changeClock({ elapsed: plan.clock.elapsed, startedAt: Date.now() })}><Play size={18} aria-hidden="true" /> {plan.clock.elapsed ? ui.resume : ui.startTimer}</button>}
              {started && <button className="button secondary icon-button" type="button" aria-label={ui.restartTimer} title={ui.restartTimer} onClick={() => changeClock(emptyClock)}><RotateCcw size={19} aria-hidden="true" /></button>}
              {remaining === 0 && <button className="button primary" type="button" onClick={() => advance(item.seconds)}><Check size={18} aria-hidden="true" /> {ui.logExercise}</button>}
            </div>
            {remaining > 0 && started && <button type="button" className="text-link finish-early" onClick={() => advance(Math.floor(clockElapsed(plan.clock, Date.now(), limit) / 1000))}>{ui.logNow}</button>}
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
          <div><h2>{ui.rideLogTitle}</h2><p>{ui.rideLogText}</p></div>
          <label>{ui.minutesLabel}<input type="text" inputMode="numeric" value={rideMinutes} placeholder={ui.minutesPlaceholder} aria-invalid={invalidMinutes} aria-describedby={invalidMinutes ? 'ride-minutes-error' : undefined} onChange={(event) => {
            setRideMinutes(event.target.value)
            setInvalidMinutes(false)
          }} /></label>
          <button type="submit" className="button primary"><Check size={18} aria-hidden="true" /> {ui.logRide}</button>
          {invalidMinutes && <p className="form-error" id="ride-minutes-error" role="alert">{ui.minutesError}</p>}
        </form>
      )}
      {plan.minutes && (
        <div className="session-options">
          <button className="button secondary" type="button" aria-expanded={replacing} aria-controls={replacing ? 'replace-options' : undefined} onClick={() => setReplacing(!replacing)}><Shuffle size={17} aria-hidden="true" /> {ui.swap}</button>
          <button className="button secondary" type="button" onClick={() => advance()}><FastForward size={17} aria-hidden="true" /> {ui.skipExercise}</button>
          {replacing && <div id="replace-options" className="replace-options panel"><h2>{ui.pickAnother}</h2>
            {exercises.filter((exercise) => exercise.id !== item.id && exercise.level <= Math.min(3, currentLevel)).map((alternative) => <button type="button" key={alternative.id} onClick={() => {
              const queue = [...plan.queue]
              queue[plan.index] = alternative.id
              update({ ...plan, queue, clock: emptyClock })
              window.scrollTo(0, 0)
            }}>{text(alternative).title}</button>)}
          </div>}
        </div>
      )}
    </div>
  )
}

export function Rest({ next, startAt, duration, onNext }: { next: Exercise; startAt: number; duration: number; onNext: () => void }) {
  const { ui, f, text } = useI18n()
  const deadline = startAt + duration * 1000
  const now = useNow(deadline)
  const remaining = Math.max(0, Math.min(duration, Math.ceil((deadline - now) / 1000)))
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className="result panel">
      <span className="icon-tile green"><Clock3 size={27} aria-hidden="true" /></span>
      <h1 ref={heading} tabIndex={-1}>{remaining ? ui.restTitle : ui.restReady}</h1>
      <bdi dir="ltr" className="timer" role="timer" aria-label={ui.restLeft}>{f.timerLabel(remaining)}</bdi>
      <p>{ui.nextUp(text(next).title)}</p>
      <button className="button primary" type="button" onClick={onNext}>{ui.nextExercise}</button>
      <a href="#home" className="text-link">{ui.finishLater}</a>
    </section>
  )
}

export interface ResultInfo {
  total: number
  xp: number
  newAwards: AchievementId[]
  level: LevelId
  session: boolean
}

export function Result({ result }: { result: ResultInfo }) {
  const { copy, ui, f } = useI18n()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  const title = !result.total ? ui.sessionEnded : result.session ? ui.sessionDone : ui.exerciseDone
  const awards = result.newAwards.map((id) => copy.achievements[id].title).join(copy.meta.listSeparator)
  return (
    <section className="result panel">
      <span className={`icon-tile yellow ${result.total ? 'celebrate' : ''}`}><Trophy size={30} aria-hidden="true" /></span>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p>{result.total ? ui.doneText : ui.noneText}</p>
      {result.total > 0 && <p className="result-stats">{ui.resultStats(f.num(result.total))}{result.xp > 0 && ` · ${ui.resultXp(f.num(result.xp))}`}</p>}
      {result.newAwards.length > 0 && <p className="result-award"><Sparkles size={18} aria-hidden="true" /> {ui.newAwards(result.newAwards.length)}: {awards}</p>}
      <div className="result-actions"><a href="#home" className="button primary">{ui.backToTraining}</a><a href={result.session ? '#progress' : `#level/${result.level}`} className="button secondary">{result.session ? ui.viewProgress : ui.moreExercises}</a></div>
    </section>
  )
}
