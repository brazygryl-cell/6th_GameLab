# Three-Week HTML Game Project Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all post-Thanksgiving Scratch and clay-animation lessons with a cumulative Grade 6 HTML/CSS/JavaScript browser-game project that uses one shared starter skeleton.

**Architecture:** Keep the existing `lessons.js` data and application shell intact. Add `html-project.js` after `lessons.js`; it replaces only the four post-November-24 worlds and the eighteen corresponding lessons in `window.GameLabData`. The shared single-file starter is defined once and reused by every project lesson.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node.js CommonJS smoke tests, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-30-html-game-project-design.md`

## Global Constraints

- Plain HTML, CSS, and JavaScript only.
- Keep November 9–24 lessons unchanged.
- Use the same starter skeleton for every student and every project checkpoint.
- Continue using HTML Online Viewer.
- Retain I Do / We Do / You Do, CFU, exit, teacher notes, accessibility, timer, and presentation mode.
- No Scratch, clay animation, Wick Editor, frameworks, image uploads, or external libraries in the replacement sequence.
- December 21–23 is final QA, arcade, presentation, and reflection.
- Engineering begins after winter break.

## Review Focus

- Current date routing must open the correct new lesson on November 30–December 23.
- The override must replace exactly eighteen legacy lessons without altering November 9–24.
- Every project lesson that displays starter code must use the identical shared skeleton.
- Keyboard movement must remain inside arena boundaries and prevent browser arrow-key scrolling.
- Restart must restore score, lives, positions, feedback, and game state without a page refresh.

---

### Task 1: Pin the project data contract with smoke tests

**Files:**
- Create: `tests/html-project-data.smoke.cjs`
- Create: `tests/student-game-starter.smoke.cjs`

**Interfaces:**
- Consumes: `window.GameLabData` from `lessons.js` plus the override produced by Task 2.
- Produces: Executable assertions for world names, date coverage, replacement boundaries, shared starter identity, and required game mechanics.

- [ ] **Step 1: Write `html-project-data.smoke.cjs`**

Load `lessons.js` and `html-project.js` in a Node VM. Assert:
- 30 total lessons remain;
- the first 12 lesson dates and topics are unchanged;
- the final 18 dates run from `MON • NOV 30` through `WED • DEC 23`;
- the final worlds are `foundation`, `mechanics`, `polish`, and `showcase`;
- serialized replacement lessons contain neither `Scratch` nor `clay`;
- every replacement lesson has bell, mission, vocab, model, game, wedo, youdo, cfu, exit, materials, teacher, and lookFor fields.

- [ ] **Step 2: Write `student-game-starter.smoke.cjs`**

Extract `window.GameLabHTMLProject.sharedStarter` and assert it contains:
- `id="arena"`, `id="player"`, `id="collectible"`, and `id="restart"`;
- score and lives displays;
- `keydown` handling for all four Arrow keys;
- `event.preventDefault()`;
- boundary clamping;
- collision checks;
- win and lose branches;
- a restart function that resets project state.

- [ ] **Step 3: Run tests to verify they fail**

Run: `node tests/html-project-data.smoke.cjs && node tests/student-game-starter.smoke.cjs`

Expected: FAIL because `html-project.js` and the shared starter do not exist.

- [ ] **Step 4: Commit tests**

```bash
git add tests/html-project-data.smoke.cjs tests/student-game-starter.smoke.cjs
git commit -m "test: define HTML game project data contract"
```

### Task 2: Add the cumulative project worlds, lessons, and starter

**Files:**
- Create: `html-project.js`

**Interfaces:**
- Consumes: `window.GameLabData.WORLDS`, `window.GameLabData.LESSONS`, and the existing lesson object shape.
- Produces: `window.GameLabHTMLProject = { sharedStarter, projectWorlds, projectLessons }` and updated `window.GameLabData`.

- [ ] **Step 1: Define `sharedStarter: string`**

Create one complete HTML document implementing the twelve required final features. Use stable IDs and functions: `arena`, `player`, `collectible`, `hazard`, `score`, `lives`, `message`, `restart`, `draw()`, `checkCollisions()`, and `resetGame()`.

- [ ] **Step 2: Define four replacement worlds**

Use:
- `foundation` — Foundation Lab — NOV 30–DEC 4;
- `mechanics` — Mechanics Lab — DEC 7–11;
- `polish` — Polish Lab — DEC 14–18;
- `showcase` — Arcade Showcase — DEC 21–23.

Each world receives a distinct existing-theme-compatible color, icon, and short project-focused tagline.

- [ ] **Step 3: Define eighteen daily project lessons**

Create five Foundation lessons, five Mechanics lessons, five Polish lessons, and three Showcase lessons. Each lesson must have the full existing lesson schema and a visible checkpoint tied to the shared skeleton.

Daily focus:
1. Launch, play, and annotate the skeleton.
2. Plan concept and required features.
3. Customize HTML content and interface text.
4. Customize CSS theme and hierarchy.
5. Verify movement, boundaries, collection, and score.
6. Build hazard behavior.
7. Build lives and damage feedback.
8. Trace conditionals and win logic.
9. Build lose logic and restart.
10. Functional-alpha checkpoint.
11. Debug with evidence.
12. Accessibility and keyboard-only QA.
13. Balance speed, hazard, and scoring values.
14. Silent partner playtest.
15. Revision and release candidate.
16. Final QA and submission.
17. Class arcade and peer feedback.
18. Presentation, reflection, and Engineering bridge.

- [ ] **Step 4: Reuse the same starter**

For every lesson with a `codeBuild`, set `codeBuild.starter` to the same `sharedStarter` string. Customize the lesson’s instructions and required edits, not the base code.

- [ ] **Step 5: Replace only post-November-24 data**

Keep `WORLDS.slice(0, 3)` and `LESSONS.slice(0, 12)`, then append the new project worlds and lessons. Publish both the project export and updated `window.GameLabData`.

- [ ] **Step 6: Run data and starter tests**

Run: `node tests/html-project-data.smoke.cjs && node tests/student-game-starter.smoke.cjs`

Expected: PASS.

- [ ] **Step 7: Commit project data**

```bash
git add html-project.js
git commit -m "feat: add three-week HTML game project"
```

### Task 3: Load the project and update visible course copy

**Files:**
- Modify: `index.html`
- Modify: `README.md`
- Test: `tests/html-project-integration.smoke.cjs`

**Interfaces:**
- Consumes: `window.GameLabHTMLProject` from Task 2.
- Produces: A loaded project sequence in the existing UI and accurate repository documentation.

- [ ] **Step 1: Write the failing integration test**

Assert:
- `index.html` loads `html-project.js` after `lessons.js` and before `app.js`;
- the home hero describes building and shipping a browser game rather than turning the unit into a Scratch/clay story;
- README states the new November 30–December 23 sequence and January Engineering transition;
- README no longer describes Scratch storytelling or clay stop-motion as the current ending.

- [ ] **Step 2: Run the test to verify it fails**

Run: `node tests/html-project-integration.smoke.cjs`

Expected: FAIL on the missing script and outdated copy.

- [ ] **Step 3: Modify `index.html`**

Add `<script src="html-project.js"></script>` immediately after `lessons.js`. Revise only the hero copy necessary to describe the cumulative browser-game project.

- [ ] **Step 4: Modify `README.md`**

Document:
- completed November foundations;
- the shared-skeleton browser-game project;
- three build weeks plus December 21–23 showcase;
- plain HTML/CSS/JavaScript and HTML Online Viewer;
- January Engineering transition.

- [ ] **Step 5: Run the integration test**

Run: `node tests/html-project-integration.smoke.cjs`

Expected: PASS.

- [ ] **Step 6: Run all smoke tests**

Run: `for test in tests/*.cjs; do node "$test"; done`

Expected: Every existing and new test prints its success message and exits 0.

- [ ] **Step 7: Commit integration changes**

```bash
git add index.html README.md tests/html-project-integration.smoke.cjs
git commit -m "feat: activate HTML game project sequence"
```

### Task 4: Verify the published classroom experience

**Files:**
- Modify if defects are found: `html-project.js`, `index.html`, or `styles.css`

**Interfaces:**
- Consumes: Complete implementation from Tasks 1–3.
- Produces: Verified projector, Chromebook, and GitHub Pages behavior.

- [ ] **Step 1: Serve the repository locally**

Run: `python3 -m http.server 8000`

Expected: Site loads without console errors.

- [ ] **Step 2: Verify navigation**

Open the world map and confirm:
- the first three legacy worlds remain;
- four new project worlds appear;
- November 30 opens the launch lesson;
- all eighteen project day cards open and contain nine lesson sections.

- [ ] **Step 3: Verify shared starter workflow**

For representative lessons in each project week:
- open the code lesson;
- copy the starter;
- paste it into a standalone HTML file;
- play using only the keyboard;
- collect an item, take damage, win, lose, and restart.

- [ ] **Step 4: Verify responsive and presentation layouts**

Check desktop, Chromebook-size, narrow/mobile, high contrast, large text, reduced motion, and fullscreen presentation mode. Confirm no clipped lesson navigation, code controls, or project requirements.

- [ ] **Step 5: Re-run the complete test suite**

Run: `for test in tests/*.cjs; do node "$test"; done`

Expected: PASS.

- [ ] **Step 6: Commit any verification fixes**

```bash
git add html-project.js index.html styles.css tests
git commit -m "fix: polish HTML project classroom experience"
```
