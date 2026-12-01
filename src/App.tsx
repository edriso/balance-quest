import { useCallback, useEffect, useRef, useState } from 'react'
import { Shell } from './components/UI'
import { Home, ProgressPage } from './features/Pages'
import { Player, Rest, Result, type ResultInfo } from './features/Player'
import { I18nProvider } from './i18n/I18n'
import { applyDocumentLang, langKey, loadLang, saveLang } from './i18n/lang'
import type { Lang } from './i18n/types'
import { exerciseIndex, levels, makeQueue, sessionInfo, type Duration, type Exercise } from './training/library'
import { achievements, clockElapsed, createPlan, emptyClock, exerciseXp, loadProgress, logExercise, logSession, saveProgress, storageKey, summarize, type Plan, type Progress } from './training/progress'

function route() {
  return window.location.hash.slice(1) || 'home'
}

export default function App() {
  const [page, setPage] = useState(route)
  const [lang, setLangState] = useState(() => loadLang())
  const previousPage = useRef<string | null>(null)
  const [progress, setProgress] = useState(() => loadProgress())
  const progressRef = useRef(progress)
  const [result, setResult] = useState<ResultInfo | null>(null)
  const [restStart, setRestStart] = useState<number | null>(null)
  const stats = summarize(progress)

  function commit(next: Progress) {
    progressRef.current = next
    saveProgress(next)
    setProgress(next)
  }

  useEffect(() => {
    function pauseDraft() {
      const current = progressRef.current
      const draft = current.draft
      if (!draft || draft.clock.startedAt === null) return
      const exercise = exerciseIndex.get(draft.queue[draft.index])!
      const elapsed = clockElapsed(draft.clock, Date.now(), exercise.seconds * 1000)
      commit({ ...current, draft: { ...draft, clock: { elapsed, startedAt: null } } })
    }
    function onRoute() {
      const nextPage = route()
      if (nextPage !== 'player') pauseDraft()
      setPage(nextPage)
      setRestStart(null)
      window.scrollTo(0, 0)
    }
    function sync(event: StorageEvent) {
      if (event.key === langKey || event.key === null) setLangState(loadLang())
      if (event.key === storageKey || event.key === null) {
        const next = loadProgress()
        progressRef.current = next
        setProgress(next)
      }
    }
    window.addEventListener('hashchange', onRoute)
    window.addEventListener('storage', sync)
    window.addEventListener('pagehide', pauseDraft)
    return () => {
      window.removeEventListener('hashchange', onRoute)
      window.removeEventListener('storage', sync)
      window.removeEventListener('pagehide', pauseDraft)
    }
  }, [])

  useEffect(() => applyDocumentLang(lang), [lang])

  const setLang = useCallback((next: Lang) => {
    saveLang(next)
    setLangState(next)
  }, [])

  useEffect(() => {
    if (previousPage.current === page) return
    const previous = previousPage.current
    previousPage.current = page
    const section = page === 'journey' || page === 'practice' || page.startsWith('level/')
    if (section) {
      const target = document.getElementById(page)
      target?.scrollIntoView?.({ block: 'start' })
      target?.querySelector<HTMLElement>('summary, h2')?.focus({ preventScroll: true })
    } else if (previous !== null && page !== 'player') {
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [page])

  function start(plan: Plan) {
    setResult(null)
    setRestStart(null)
    commit({ ...progressRef.current, draft: plan })
    window.location.hash = 'player'
  }

  function startSession(minutes: Duration) {
    start(createPlan(`session:${minutes}`, makeQueue(minutes, stats.current.id, undefined, stats.completed), minutes))
  }

  function startQuest() {
    const level = stats.current
    if (level.id === 1 || level.id === 2 || level.id === 3) {
      start(createPlan(`level:${level.id}`, makeQueue(5, level.id, level.id, stats.completed), 5))
    } else {
      const next = [...exerciseIndex.values()].find((item) => item.level === level.id && !stats.completed.has(item.id))
      if (next) startExercise(next)
      else startSession(5)
    }
  }

  function startExercise(exercise: Exercise) {
    start(createPlan(exercise.id, [exercise.id]))
  }

  function updatePlan(plan: Plan) {
    const previous = progressRef.current
    if (previous.draft?.id !== plan.id || previous.draft.index !== plan.index) return
    commit({ ...previous, draft: plan })
  }

  function advance(plan: Plan, seconds?: number) {
    const previous = progressRef.current
    if (previous.draft?.id !== plan.id || previous.draft.index !== plan.index) return
    const exerciseId = plan.queue[plan.index]
    const at = Date.now()
    let next = seconds === undefined ? previous : logExercise(previous, { id: `${plan.id}:${plan.index}`, exerciseId, seconds, at })
    const nextIndex = plan.index + 1
    if (nextIndex < plan.queue.length) {
      if (seconds !== undefined && next.rest) setRestStart(at)
      commit({ ...next, draft: { ...plan, index: nextIndex, clock: emptyClock } })
      window.scrollTo(0, 0)
      return
    }
    const series = next.entries.filter((entry) => entry.id.startsWith(`${plan.id}:`))
    if (plan.minutes && series.length) next = logSession(next, { id: plan.id, minutes: plan.minutes, at })
    next = { ...next, draft: null }
    const priorToSession = {
      ...next,
      entries: next.entries.filter((entry) => !entry.id.startsWith(`${plan.id}:`)),
      sessions: next.sessions.filter((session) => session.id !== plan.id),
    }
    const before = summarize(priorToSession)
    const after = summarize(next)
    const xp = (after.completed.size - before.completed.size) * exerciseXp
    const newAwards = achievements.filter((award) => award.goal(after, next) && !award.goal(before, priorToSession))
    setResult({
      total: series.length,
      xp,
      newAwards: newAwards.map((award) => award.id),
      level: exerciseIndex.get(exerciseId)!.level,
      session: Boolean(plan.minutes),
    })
    commit(next)
    window.scrollTo(0, 0)
  }

  if (page === 'player' && (progress.draft || result)) {
    const plan = progress.draft
    return (
      <I18nProvider lang={lang} setLang={setLang}>
        <main className="focused" id="main" tabIndex={-1}>
          {plan ? restStart === null
            ? <Player key={`${plan.id}:${plan.index}:${plan.queue[plan.index]}`} plan={plan} currentLevel={stats.current.id} update={updatePlan} advance={(seconds) => advance(plan, seconds)} />
            : <Rest duration={sessionInfo[plan.minutes ?? 5].restSeconds} startAt={restStart} next={exerciseIndex.get(plan.queue[plan.index])!} onNext={() => setRestStart(null)} />
            : result && <Result result={result} />}
        </main>
      </I18nProvider>
    )
  }

  const openLevel = levels.find(({ id }) => page === `level/${id}`)?.id
  const activePage = page === 'progress' ? 'progress' : 'home'
  const toggleRest = () => commit({ ...progressRef.current, rest: !progressRef.current.rest })

  return (
    <I18nProvider lang={lang} setLang={setLang}>
      <Shell page={activePage}>
        {activePage === 'progress'
          ? <ProgressPage progress={progress} stats={stats} />
          : <Home progress={progress} stats={stats} key={page} openLevel={openLevel} startSession={startSession} startQuest={startQuest} startExercise={startExercise} toggleRest={toggleRest} />}
      </Shell>
    </I18nProvider>
  )
}
