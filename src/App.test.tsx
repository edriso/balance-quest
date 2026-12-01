// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { createPlan, emptyProgress, loadProgress, saveProgress } from './training/progress'

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState({}, '', '/#home')
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('practice experience', () => {
  it('starts, pauses, resumes, restarts and completes an exercise with one reward', async () => {
    vi.useFakeTimers()
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'ابدأ التدريب' }))
    act(() => window.dispatchEvent(new HashChangeEvent('hashchange')))
    const timer = screen.getByRole('timer', { name: 'الوقت المتبقّي' })
    const safety = screen.getByText('قبل أن تبدأ')
    expect(safety.compareDocumentPosition(timer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByText(/ضع قدميك جنبًا إلى جنب/)).toBeTruthy()
    expect(timer.textContent).toBe('١:٠٠')
    fireEvent.click(screen.getByRole('button', { name: 'ابدأ المؤقّت' }))
    act(() => vi.advanceTimersByTime(4000))
    expect(timer.textContent).toBe('٠:٥٦')
    fireEvent.click(screen.getByRole('button', { name: 'أوقف العدّ' }))
    act(() => vi.advanceTimersByTime(5000))
    expect(timer.textContent).toBe('٠:٥٦')
    fireEvent.click(screen.getByRole('button', { name: 'تابع العدّ' }))
    act(() => vi.advanceTimersByTime(1000))
    expect(timer.textContent).toBe('٠:٥٥')
    fireEvent.click(screen.getByRole('button', { name: 'ابدأ العدّ من جديد' }))
    expect(timer.textContent).toBe('١:٠٠')
    fireEvent.click(screen.getByRole('button', { name: 'ابدأ المؤقّت' }))
    act(() => vi.advanceTimersByTime(60_000))
    expect(timer.textContent).toBe('٠:٠٠')
    fireEvent.click(screen.getByRole('button', { name: 'سجّل التمرين' }))
    expect(screen.getByRole('heading', { name: 'خذ نفسًا واسترح قليلًا' })).toBeTruthy()
    expect(loadProgress().entries).toHaveLength(1)
    expect(loadProgress().entries[0].seconds).toBe(60)
    fireEvent.click(screen.getByRole('button', { name: 'التمرين التالي' }))
    expect(screen.getByRole('heading', { name: 'الوقوف على قدم واحدة' })).toBeTruthy()
    for (let index = 0; index < 3; index++) fireEvent.click(screen.getByRole('button', { name: 'تخطَّ التمرين' }))
    expect(screen.getByRole('heading', { name: 'أحسنت! أكملت الجلسة' })).toBeTruthy()
    expect(screen.getByText('التمارين المكتملة: ١ · نقاط الخبرة المكتسبة: ٢٠')).toBeTruthy()
    expect(loadProgress().sessions).toHaveLength(1)
    expect(loadProgress().draft).toBeNull()
  })

  it('shows an empty progress state and restores a quick session with a replacement', async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, '', '/#progress')
    const { unmount } = render(<App />)
    expect(screen.getByText('أكمل تمرينك الأول وستراه هنا.')).toBeTruthy()
    await user.click(screen.getByRole('link', { name: 'اختر جلسة تدريب' }))
    const launch = await screen.findByRole('button', { name: /بداية خفيفة/ })
    await user.click(launch)
    await screen.findByRole('heading', { name: 'وقفة ثابتة' })
    await user.click(screen.getByRole('button', { name: 'بدّل التمرين' }))
    await user.click(screen.getByRole('button', { name: 'المشي على خطّ مستقيم' }))
    unmount()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'المشي على خطّ مستقيم' })).toBeTruthy()
    expect(screen.getByText('بداية خفيفة · التمرين ١ من ٤')).toBeTruthy()
    expect(loadProgress().entries).toHaveLength(0)
  })

  it('shows separate riding guides and logs outdoor practice without a timer', async () => {
    const user = userEvent.setup()
    window.history.replaceState({}, '', '/#level/5')
    render(<App />)
    const scooter = screen.getByText('السكوتر الكهربائي', { selector: 'summary' })
    await user.click(scooter)
    const group = scooter.closest('details')!
    await user.click(within(group).getByRole('button', { name: /السير في خطّ مستقيم/ }))
    expect(await screen.findByRole('heading', { name: 'السير في خطّ مستقيم' })).toBeTruthy()
    expect(screen.queryByRole('timer')).toBeNull()
    expect(screen.getByText(/العمر والوزن المسموح بهما/)).toBeTruthy()
    expect(screen.getByText(/تدرّب مع شخص بالغ يعرف الركوب/)).toBeTruthy()
    const minutes = screen.getByRole('textbox', { name: 'دقائق التدريب (اختياري)' })
    await user.type(minutes, '١٨١')
    await user.click(screen.getByRole('button', { name: 'سجّل التدريب' }))
    expect(screen.getByRole('alert')).toBeTruthy()
    await user.clear(minutes)
    await user.type(minutes, '٥')
    await user.click(screen.getByRole('button', { name: 'سجّل التدريب' }))
    expect(screen.getByRole('heading', { name: 'رائع! أكملت التمرين' })).toBeTruthy()
    expect(loadProgress().entries[0]).toMatchObject({ exerciseId: 'scooter-straight', seconds: 300 })
  })

  it('resumes a saved English-language draft through the Arabic training home', async () => {
    const user = userEvent.setup()
    saveProgress({ ...emptyProgress, draft: createPlan('Find Your Balance', ['steady-stance', 'single-leg'], 5) })
    render(<App />)
    expect(screen.getByRole('heading', { name: 'أهلًا بعودتك!' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'أساسيات التوازن' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'ابدأ التدريب' })).toBeNull()
    await user.click(screen.getByRole('link', { name: 'تابع التدريب' }))
    expect(await screen.findByRole('heading', { name: 'وقفة ثابتة' })).toBeTruthy()
    expect(screen.getByText('أساسيات التوازن · التمرين ١ من ٢')).toBeTruthy()
  })

  it('keeps the exercise library within Training and opens a requested level', () => {
    window.history.replaceState({}, '', '/#level/2')
    render(<App />)
    expect(within(screen.getByRole('navigation')).getAllByRole('link')).toHaveLength(2)
    expect(screen.getByRole('heading', { name: 'أهلًا بك! هيّا نتدرّب' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /رفع الكعبين ببطء/ }).closest('details')?.open).toBe(true)
  })
})
