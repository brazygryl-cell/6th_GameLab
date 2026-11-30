# Three-Week HTML Game Project Design

## Intent

Scratch is blocked by the district, so Grade 6 will complete the final Technology project as a browser game made with HTML, CSS, and JavaScript. This closes the long Technology sequence before the class moves into Engineering after winter break.

## Goals

- Preserve the existing Game Lab interface, projector controls, accessibility controls, and November 9–24 lessons.
- Replace all November 30–December 23 Scratch, clay-animation, and stop-motion content.
- Give every student the same reliable single-file game skeleton.
- Allow individual creativity through theme, text, colors, characters, difficulty, feedback, and level design.
- Make each class period produce a visible, checkable project improvement.
- End with testing, revision, an arcade showcase, and reflection.

## Non-goals

- Do not introduce frameworks, build tools, external libraries, accounts, or dependencies.
- Do not require Scratch, Wick Editor, canvas, image uploads, or multiple files.
- Do not rebuild the existing navigation or restyle the entire site.
- Do not require every student to invent a different game genre.

## Shared Student Skeleton

Every student begins from the same complete HTML document containing:

- a title and written instructions;
- a bounded game arena;
- a keyboard-controlled player;
- a collectible and score counter;
- at least one hazard;
- lives or health;
- visible feedback messages;
- win and lose conditions;
- a restart button;
- HTML, CSS, and JavaScript in one file.

Students may change the concept and presentation, but the project checkpoints continue to refer to the same IDs, variables, and core functions so teacher demonstrations remain usable across the class.

## Course Sequence

### Week 1 — Foundation Lab, November 30–December 4

Students run and read the skeleton, identify the three web languages, plan a concept, customize the interface, and verify movement, boundaries, collection, and scoring.

### Week 2 — Mechanics Lab, December 7–11

Students strengthen hazards, lives, conditionals, win/lose logic, difficulty, and feedback. The week ends with a functional-alpha checkpoint.

### Week 3 — Polish Lab, December 14–18

Students debug, improve accessibility and visual hierarchy, balance difficulty, conduct silent playtests, revise from evidence, and prepare a release candidate.

### Showcase — December 21–23

Students complete final QA, participate in a class arcade, explain their design decisions, and reflect on transferable skills before the January Engineering transition.

## Required Final Features

1. Game title and clear instructions.
2. Working keyboard controls.
3. Arena boundaries.
4. Collectible object and visible score.
5. Hazard and lives/health system.
6. Working win condition.
7. Working lose condition.
8. Restart without refreshing the browser.
9. Visual or text feedback for important events.
10. At least five meaningful customizations.
11. Readable contrast and keyboard-only play.
12. One revision supported by playtest evidence.

## Approved Approach

Use one cumulative skeleton for the entire class and the entire project. The repo will add a focused project-data override loaded after the legacy lesson data. This preserves the completed November curriculum and avoids rewriting the large existing lesson file while replacing the active post-Thanksgiving sequence.

## Constraints

- Plain HTML, CSS, and JavaScript only.
- Continue using HTML Online Viewer as the student coding environment.
- Retain the existing I Do / We Do / You Do, CFU, exit ticket, teacher notes, low-tech fallback, timer, and presentation-mode structure.
- Preserve keyboard accessibility and avoid sound-only directions.
- December 21–23 remains part of the Technology wrap-up.
- Engineering begins after winter break.
