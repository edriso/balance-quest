# Balance Quest repository guide

## Product and language

- Use «رحلة التوازن» as the Arabic product name and Balance Quest as the English name.
- Arabic is the main language and the default for every new visitor. English is the second language, chosen with the switch in the Home page heading and saved under `balance-quest.lang`. Keep the switch on Home only; don't add a header, footer, or banner for it.
- Write Arabic in simple Modern Standard Arabic, the friendly register of Spacetoon-dubbed cartoons: short sentences, common words, no dialect, and nothing that reads as translated from English.
- Write English in plain, easy English for the same readers: short sentences, everyday words, no idioms or fitness jargon. Translate the meaning and the safety detail, not word for word.
- Match the tone to the moment. Exercise steps and safety notes stay plain and literal. Greetings, rests, results, and achievements can be warm and playful («هيّا بنا!»، «رائع!»، «لا بأس، جرّب مرة أخرى»). Never shame, rush, or count missed days.
- Address the reader in the singular masculine imperative («قف»، «اثنِ ركبتيك») as the generic form. Don't mix forms on one screen.
- All user-facing text lives in `src/i18n/ar.ts` and `src/i18n/en.ts`, keyed by stable ids from `src/training/library.ts`. Both files must satisfy the `Copy` type in `src/i18n/types.ts`, so a missing English line is a type error. Change Arabic and English together, with the same number of steps per exercise. Components read text through `useI18n()` and never hardcode strings.
- `src/training/` holds structure and logic only: ids, levels, timers, queues, and progress. Never store display text in saved data. Plans store a key (`level:1`, `session:5`, or an exercise id) and achievements store ids, so saved progress reads the same in both languages.
- Format numbers, dates, and timers with `useI18n().f` (`src/i18n/format.ts`). Arabic uses Arabic-Indic digits, Arabic punctuation («،» and «؟»), and `arabic-indic` list markers; English uses Western digits. The page sets `lang` and `dir` on `<html>`, so prefer logical CSS properties. Mirror directional arrow icons under `:root[dir="ltr"]`.
- Write for younger readers and first-time learners as well as adults. Use short sentences and one main action at a time. Describe a movement with concrete cues, such as placing feet side by side with a small gap. Use familiar examples such as a wall or a sturdy table and name an adult who knows how to ride when explaining supervision.
- Design at 320px first. Preserve the warm off-white, sage, and muted accent palette. Keep Training and Progress as the main destinations. Put exercises inside expandable levels and keep the practice screen focused.
- Keep guidance concrete and gentle. Start beginners near stable support on clear, non-slip ground. Keep outdoor practice supervised, away from traffic, and separate from timed indoor drills. Present instructions before riding and log activity only after stopping and stepping off. Review exercise content against the sources in the README when changing it.
- Use original, non-figurative SVGs showing equipment, footwear, and movement paths. Keep the interface free of people, animals, faces, and audio.

## Implementation and checks

- This is a static React, TypeScript, and Vite app. Keep progress local and preserve compatibility with existing data under `balance-quest.v1`.
- Keep the exercise library data-driven. Reuse the existing player, progress logic, design tokens, and accessible native controls.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before publishing changes. When changing the UI, verify keyboard navigation, both RTL Arabic and LTR English at 320px and wider, and the main practice flow in a browser.
- Tests find elements by their visible text and roles. When you change a string, update the matching test in `src/App.test.tsx`. `src/i18n/i18n.test.ts` checks that both languages have the same exercise shape and that each stays in its own script.
- Headless Chrome's `--window-size` can't go below about 500px wide, so 320px screenshots from it are misleading. Use a Playwright viewport for small-screen checks. In full-page captures, the fixed bottom nav lands mid-page; that's a capture artifact, not a layout bug.

## Commits and publishing

- Keep the live GitHub Pages URL in the repository About section’s Website field.
- Use the repository's configured Git author. For agent-authored commits, use `git -c commit.gpgsign=false commit --no-gpg-sign`, even when signing is enabled globally. Omit agent signatures, agent attribution, agent co-author trailers, and agent sign-offs from the commit message. Verify the commit has no signature before pushing.
- Push only when requested. Check the remote and target branch first. Preserve unrelated changes and avoid force-pushing. Pushes to `main` deploy to GitHub Pages after the workflow checks pass. Verify the live site for changes that affect publishing.
