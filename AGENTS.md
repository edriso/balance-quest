# Balance Quest repository guide

## Product and language

- Use «رحلة التوازن» as the Arabic product name and Balance Quest as the English name.
- Write user-facing copy in clear Modern Standard Arabic. Use `lang="ar"`, RTL layout, and the formatters in `src/locale.ts` for numbers, dates, and timers. Keep exercise and storage identifiers stable across copy changes.
- Write for younger readers and first-time learners as well as adults. Use short sentences and one main action at a time. Describe a movement with concrete cues, such as placing feet side by side with a small gap. Use familiar examples such as a wall or a sturdy table and name an adult who knows how to ride when explaining supervision.
- Design at 320px first. Preserve the warm off-white, sage, and muted accent palette. Keep Training and Progress as the main destinations. Put exercises inside expandable levels and keep the practice screen focused.
- Keep guidance concrete and gentle. Start beginners near stable support on clear, non-slip ground. Keep outdoor practice supervised, away from traffic, and separate from timed indoor drills. Present instructions before riding and log activity only after stopping and stepping off. Review exercise content against the sources in the README when changing it.
- Use original, non-figurative SVGs showing equipment, footwear, and movement paths. Keep the interface free of people, animals, faces, and audio.

## Implementation and checks

- This is a static React, TypeScript, and Vite app. Keep progress local and preserve compatibility with existing data under `balance-quest.v1`.
- Keep the exercise library data-driven. Reuse the existing player, progress logic, design tokens, and accessible native controls.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before publishing changes. When changing the UI, verify keyboard navigation, RTL layouts at 320px and wider, and the main practice flow in a browser.

## Commits and publishing

- Keep the live GitHub Pages URL in the repository About section’s Website field.
- Use the repository's configured Git author. For agent-authored commits, use `git -c commit.gpgsign=false commit --no-gpg-sign`, even when signing is enabled globally. Omit agent signatures, agent attribution, agent co-author trailers, and agent sign-offs from the commit message. Verify the commit has no signature before pushing.
- Push only when requested. Check the remote and target branch first. Preserve unrelated changes and avoid force-pushing. Pushes to `main` deploy to GitHub Pages after the workflow checks pass. Verify the live site for changes that affect publishing.
