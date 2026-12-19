# No AI slop

Every change to askit follows this file: UI, copy, code and docs. "AI slop" means
work that looks or reads as if it was generated without care: generic visuals,
filler words, padding, decoration with no job, and code nobody needed.

When a rule here and a habit disagree, the rule wins. When in doubt, leave it out.

---

## 1. The one test

Before adding anything, ask: **does this help the person use askit right now?**
If the honest answer is "it looks nice", "it fills space" or "apps usually have
one", don't add it.

---

## 2. Visual design

### Source of truth

- Match the reference screens in `references/` (`IMG_2390.webp`, `IMG_2391.webp`,
  `IMG_2392.webp`). The dark, flat style of `IMG_2392.webp` is the default theme.
- Use only the real askit marks from `references/` (`askit.png`,
  `DARKMODE_ASKIT_LOGO.png`, `askit-logo-dark.png`, `askit-mark*.png`,
  `favicon.png`). Never draw, redraw or invent a logo, icon mark or mascot.
- Reuse the tokens in `app/globals.css` (colors, radii, control height). Add a
  new token only when an existing one can't do the job, and name it for its role
  (`--danger-border`), not its look (`--red-3`).

### Banned

- Gradient blobs, mesh gradients, aurora or glow backgrounds, and purple/blue
  "AI" gradients of any kind.
- Glassmorphism: frosted panels, `backdrop-filter: blur`, translucent cards.
- Glows: coloured `box-shadow` halos on buttons, cards, logos or text.
- Sparkle, star, magic-wand, robot or brain icons. No ✨, 🚀, 🤖 or any emoji
  in the interface.
- Decorative shapes, floating dots, grids, noise or squiggles with no meaning.
- Generic "AI" illustrations, abstract 3D renders, stock photos and placeholder
  avatars.
- Fake window chrome (traffic-light dots) and fake device frames.
- Shadows on everything. Use borders for separation; a shadow is allowed only
  for something that truly floats (a menu or a dialog).
- Over-rounding. Controls use `--radius-control` (10px), large panels use
  `--radius-window` (16px). No pill shapes unless it's a status badge.
- Animations that exist only to impress: bouncing, shimmering, typing effects,
  pulsing dots. A short transition that shows a state change is fine.
- Centred hero sections with a big headline, a subline and two buttons.
- Mock content that pretends to be real: fake chats, fake files, fake numbers.
  Empty states say what to do, plainly.
- Default Tailwind, shadcn or component-library looks left untuned.

### Required

- One accent colour (`--accent`) used for the main action and focus only.
- Text contrast that passes WCAG AA against its background.
- Visible keyboard focus on every interactive element.
- Layouts that line up on a consistent spacing scale (multiples of 4px).
- Every icon has a job: it labels a field, a button or a file type. Icons come
  from one set (`components/Icons.js`), same stroke width, same size.

---

## 3. Copy

### Banned words and phrases

seamless, seamlessly, unleash, supercharge, revolutionize, revolutionary,
effortless, effortlessly, harness, elevate, empower, cutting-edge, next-gen,
game-changer, state-of-the-art, leverage (as a verb), unlock, transform your,
reimagine, magic, magical, intelligent, smart (as praise), delightful, robust,
world-class, "powered by AI", "AI-powered", "your AI-powered …", "Ask me
anything", "I'm here to help", "Let's get started", "Welcome back" when nothing
was remembered, "Oops!", "Whoops", "Uh-oh".

### Rules

- Real labels only: say what the thing is or does ("Sign in", "Upload file",
  "Delete"). No marketing taglines anywhere in the app.
- Sentence case for everything: buttons, labels, headings, menu items.
- No exclamation marks.
- No fake testimonials, ratings, user counts, logos of "customers" or invented
  stats.
- No lorem ipsum and no placeholder text left in a build. If a screen has no
  content yet, show a plain empty state ("No files yet. Upload a PDF, TXT, MD or
  DOCX file.").
- Error messages say what went wrong and what to do, in one sentence, without
  blaming the person ("Wrong username or password.").
- Placeholders inside inputs describe the expected value ("Your username"), never
  repeat the label in a cute way.
- Don't anthropomorphise the app. The assistant panel is a tool, not a
  character: no greetings, no personality, no "I".
- Keep it short. If a sentence can lose a word without losing meaning, cut it.

---

## 4. Code

### Banned

- Dead code: unused components, functions, CSS classes, variables, imports or
  files. Remove them in the same change that makes them unused.
- Commented-out blocks. Git keeps history.
- Placeholder `TODO`, `FIXME`, "implement later" or stub functions left in a
  pushed build. If something is out of scope, leave it out and note it in the
  task, not the code.
- `console.log`, `debugger` and debug UI in pushed code.
- Unused or "just in case" dependencies. Every package in `package.json` must be
  imported somewhere. Prefer the platform and what's already installed.
- Generic names: `data`, `info`, `item2`, `temp`, `stuff`, `handleStuff`,
  `doThing`, `Component1`, `utils.js` grab-bags. Name things for what they hold
  or do (`uploadedFiles`, `handleFileDrop`).
- Comments that narrate obvious code (`// set the state`, `// loop over items`).
  Comment only the why: a constraint, a workaround, a non-obvious decision.
- Magic numbers. Give repeated or meaningful values a named constant or a CSS
  token.
- Over-abstraction: wrappers, factories, contexts or hooks with a single caller
  and no clear second use. Three similar lines beat a premature abstraction.
- Copy-pasted blocks that drift apart. If the same markup appears three times,
  make one small component.
- Inline styles for anything that belongs in CSS (one-off dynamic values are
  fine).
- Fake loading delays, fake progress bars and fake responses presented as real.

### Required

- Follow the patterns already in the repo: Next.js App Router, plain JavaScript,
  design tokens and shared primitives (`.btn`, `.input`, `.field`) in
  `app/globals.css`, component styles in a CSS module next to the component,
  icons in `components/Icons.js`, static export (`output: "export"`).
- Components read and change data only through `useData()` from
  `lib/data/DataProvider.js`. Never touch `localStorage` or a future API from a
  component directly. See `docs/ARCHITECTURE.md`.
- Small, purposeful files. One component per file when it's reused.
- Accessible markup: real `<button>`, `<label>` and `<form>` elements, `alt` on
  images, `aria-label` on icon-only buttons.
- `npm run build` passes with no errors or warnings that the change introduced.
- Secrets never go in the repo. `.env.example` lists variable names with empty
  values only.

---

## 5. Process

1. Read this file and look at `references/` before starting UI work.
2. Build the smallest version that does the job.
3. Remove anything the change made unused.
4. Run `npm run build`.
5. Open the result (locally or on GitHub Pages) and look at it at desktop and
   phone width.
6. Go through the checklist below. Fix every "no" before pushing.

---

## 6. Checklist before every push

- [ ] Matches the reference screens; uses only the real askit logos.
- [ ] No gradient blobs, glass, glows, sparkles, emoji or decorative shapes.
- [ ] No fake content: no mock chats, files, stats or testimonials.
- [ ] No banned words; sentence case; no exclamation marks; no lorem ipsum.
- [ ] Every label, message and empty state is plain and specific.
- [ ] No dead code, commented-out blocks, TODOs or `console.log`.
- [ ] No unused dependencies, imports, CSS classes or files.
- [ ] Names say what things are; comments explain why, not what.
- [ ] No magic numbers; tokens and constants are reused.
- [ ] Keyboard focus visible; images have `alt`; contrast passes AA.
- [ ] `npm run build` passes.
- [ ] Looked at the result at desktop and phone width.
