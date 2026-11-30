(function () {
  const data = window.GameLabData;
  if (!data) throw new Error('Game Lab lesson data must load before html-project.js.');

  const sharedStarter = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Collect and Escape</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: Arial, sans-serif;
      color: #fff;
      background: radial-gradient(circle at top, #5535a8, #10142d 72%);
    }
    .game {
      width: min(760px, 94vw);
      padding: 22px;
      text-align: center;
      border: 4px solid #62f5df;
      border-radius: 22px;
      background: #191d42;
      box-shadow: 0 0 34px #62f5df55;
    }
    h1 { margin: 0 0 8px; color: #ffd84a; letter-spacing: 2px; }
    .instructions { margin: 8px auto 16px; max-width: 620px; }
    .hud { display: flex; justify-content: center; gap: 28px; font-weight: 800; }
    #message { min-height: 28px; color: #62f5df; font-weight: 800; }
    #arena {
      position: relative;
      width: 640px;
      max-width: 100%;
      height: 360px;
      margin: 14px auto;
      overflow: hidden;
      border: 4px solid #fff;
      border-radius: 18px;
      background: linear-gradient(135deg, #222a63, #143a57);
    }
    #player, #collectible, #hazard {
      position: absolute;
      width: 50px;
      height: 50px;
      display: grid;
      place-items: center;
      font-size: 34px;
      user-select: none;
    }
    #player { left: 20px; top: 150px; background: #ff4f91; border-radius: 50%; }
    #collectible { left: 500px; top: 55px; filter: drop-shadow(0 0 10px #ffd84a); }
    #hazard { left: 335px; top: 225px; background: #ff5b4d; border-radius: 12px; }
    #restart {
      padding: 12px 22px;
      border: 0;
      border-radius: 999px;
      font-weight: 900;
      color: #15132b;
      background: #ffd84a;
      cursor: pointer;
    }
    #restart:focus { outline: 4px solid #62f5df; outline-offset: 3px; }
  </style>
</head>
<body>
  <main class="game">
    <h1>COLLECT AND ESCAPE</h1>
    <p class="instructions">Use the Arrow keys. Collect 5 crystals, avoid the lava block, and keep at least one life.</p>
    <div class="hud">
      <p>Score: <span id="score">0</span> / 5</p>
      <p>Lives: <span id="lives">3</span></p>
    </div>
    <p id="message" aria-live="polite">Press an Arrow key to begin.</p>
    <section id="arena" aria-label="Game arena">
      <div id="player" aria-label="Player">🚀</div>
      <div id="collectible" aria-label="Collectible crystal">💎</div>
      <div id="hazard" aria-label="Lava hazard">🔥</div>
    </section>
    <button id="restart" type="button">RESTART GAME</button>
  </main>

  <script>
    const arena = document.querySelector('#arena');
    const player = document.querySelector('#player');
    const collectible = document.querySelector('#collectible');
    const hazard = document.querySelector('#hazard');
    const scoreText = document.querySelector('#score');
    const livesText = document.querySelector('#lives');
    const message = document.querySelector('#message');
    const restart = document.querySelector('#restart');

    let x = 20;
    let y = 150;
    let score = 0;
    let lives = 3;
    let gameOver = false;
    const speed = 24;
    const winScore = 5;

    function overlaps(first, second) {
      const a = first.getBoundingClientRect();
      const b = second.getBoundingClientRect();
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    }

    function moveCollectible() {
      const maxX = arena.clientWidth - collectible.offsetWidth;
      const maxY = arena.clientHeight - collectible.offsetHeight;
      collectible.style.left = Math.floor(Math.random() * maxX) + 'px';
      collectible.style.top = Math.floor(Math.random() * maxY) + 'px';
    }

    function checkCollisions() {
      if (overlaps(player, collectible)) {
        score = score + 1;
        scoreText.textContent = score;
        message.textContent = 'Crystal collected! Keep going.';
        moveCollectible();
        if (score >= winScore) {
          gameOver = true;
          message.textContent = 'YOU WIN! You collected every crystal.';
        }
      }

      if (!gameOver && overlaps(player, hazard)) {
        lives = lives - 1;
        livesText.textContent = lives;
        x = 20;
        y = 150;
        player.style.left = x + 'px';
        player.style.top = y + 'px';
        message.textContent = lives > 0 ? 'Ouch! You lost a life.' : 'GAME OVER! Press restart to try again.';
        if (lives <= 0) gameOver = true;
      }
    }

    function draw() {
      player.style.left = x + 'px';
      player.style.top = y + 'px';
      checkCollisions();
    }

    document.addEventListener('keydown', (event) => {
      const gameKeys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'];
      if (!gameKeys.includes(event.key)) return;
      event.preventDefault();
      if (gameOver) return;

      if (event.key === 'ArrowRight') x = x + speed;
      if (event.key === 'ArrowLeft') x = x - speed;
      if (event.key === 'ArrowUp') y = y - speed;
      if (event.key === 'ArrowDown') y = y + speed;

      const maxX = arena.clientWidth - player.offsetWidth;
      const maxY = arena.clientHeight - player.offsetHeight;
      x = Math.max(0, Math.min(maxX, x));
      y = Math.max(0, Math.min(maxY, y));
      draw();
    });

    function resetGame() {
      x = 20;
      y = 150;
      score = 0;
      lives = 3;
      gameOver = false;
      scoreText.textContent = score;
      livesText.textContent = lives;
      message.textContent = 'Press an Arrow key to begin.';
      collectible.style.left = '500px';
      collectible.style.top = '55px';
      draw();
    }

    restart.addEventListener('click', resetGame);
    resetGame();
  <\/script>
</body>
</html>`;

  const projectWorlds = [
    { id: 'foundation', name: 'Foundation Lab', icon: '🧩', dates: 'NOV 30–DEC 4', color: '#ff6f61', soft: '#ffe8e4', tagline: 'Understand the base. Make the world yours.' },
    { id: 'mechanics', name: 'Mechanics Lab', icon: '⚙️', dates: 'DEC 7–11', color: '#3478f6', soft: '#e4efff', tagline: 'Build the rules that make play matter.' },
    { id: 'polish', name: 'Polish Lab', icon: '✨', dates: 'DEC 14–18', color: '#20a878', soft: '#def8ef', tagline: 'Test, revise, balance, and release.' },
    { id: 'showcase', name: 'Arcade Showcase', icon: '🏆', dates: 'DEC 21–23', color: '#a94fd1', soft: '#f5e5fb', tagline: 'Ship the game. Explain the growth.' }
  ];

  const codeBuild = (title, intro, steps, customize) => ({
    title,
    intro,
    toolName: 'OPEN HTML ONLINE VIEWER',
    toolUrl: 'https://html.onlineviewer.net/',
    languages: [
      { name: 'HTML', role: 'Creates the game pieces, labels, arena, and controls.', className: 'html' },
      { name: 'CSS', role: 'Controls the game world, layout, color, size, and feedback.', className: 'css' },
      { name: 'JavaScript', role: 'Controls movement, score, lives, collisions, and game states.', className: 'js' }
    ],
    steps,
    customize,
    starter: sharedStarter
  });

  const choiceGame = (title, instruction, purpose, choices, correct, result) => ({
    type: 'choice', title, instruction, purpose, choices, correct, result
  });
  const buildGame = (title, instruction, purpose, parts, needed) => ({
    type: 'build', title, instruction, purpose, parts, needed
  });
  const sequenceGame = (title, instruction, purpose, items, order) => ({
    type: 'sequence', title, instruction, purpose, items, order
  });

  const projectLessons = [
    {
      date: 'MON • NOV 30', world: 'foundation', topic: 'Project Launch: One Base, Many Games', subtitle: 'Every designer starts with the same machine; the choices make it yours.',
      bell: 'If every student receives the same game code, what could still make the finished games feel completely different?',
      mission: 'I can play, identify, and explain the systems already working in our shared game skeleton.', purpose: 'Understanding the starting code prevents random editing and gives every student a working foundation.',
      vocab: [['Skeleton', 'A working base that contains the essential structure.'], ['System', 'Connected parts that work together.'], ['Feature', 'A specific ability included in a program.'], ['Checkpoint', 'A required point used to verify progress.']],
      model: ['Run the starter before changing anything.', 'Identify the player, collectible, hazard, score, lives, message, and restart button.', 'Connect each visible feature to its HTML, CSS, or JavaScript section.', 'Demonstrate one safe text change and one unsafe deletion.'],
      say: 'The base already works. Our first job is to understand it well enough that our changes are decisions—not guesses.',
      game: buildGame('Systems Scanner', 'Select every part required for a complete first playtest.', 'Students distinguish core game systems from decoration.', ['Player movement', 'Score display', 'Hazard consequence', 'Win condition', 'Random glitter', 'Restart control'], [0, 1, 2, 3, 5]),
      wedo: 'Build a class feature map. For each visible part, name what the player does, what the program detects, and what feedback appears.',
      youdo: 'Open the shared starter, preview it, play until you win, play until you lose, and complete a feature inventory before editing.', lowTech: 'Annotate a printed screenshot and trace INPUT → CODE RESPONSE → PLAYER FEEDBACK for three features.',
      codeBuild: codeBuild('CHECKPOINT 01: RUN THE BASE GAME', 'Copy the shared skeleton exactly. Prove every required system works before customization begins.', ['Paste the full starter.', 'Preview the game.', 'Test all four Arrow keys.', 'Collect five crystals and win.', 'Touch the hazard three times and restart.'], ['Do not customize yet', 'Record one feature you understand', 'Record one line you want explained']),
      cfu: { q: 'Why must we run the starter before changing it?', choices: ['To finish early', 'To create a working baseline for comparison', 'To avoid reading code', 'To remove JavaScript'], correct: 1, explain: 'A baseline shows what worked before our edits and makes later bugs easier to locate.' },
      exit: 'Name one complete game system and explain the parts that work together inside it.', stem: 'The ___ system works because…',
      materials: 'Chromebooks, projector, notebooks, HTML Online Viewer, shared starter.', teacher: 'Do not allow customization until students demonstrate movement, win, lose, and restart.', lookFor: 'Students can name visible systems and connect each to evidence on screen.'
    },
    {
      date: 'TUE • DEC 1', world: 'foundation', topic: 'Concept Plan: Theme Without Breaking the Game', subtitle: 'A strong concept changes meaning and presentation while protecting the required systems.',
      bell: 'Choose a setting for a collect-and-avoid game. What is collected, what is dangerous, and why does the player care?',
      mission: 'I can plan a clear game concept that fits the shared mechanics and project requirements.', purpose: 'A focused concept keeps students from deleting working systems to chase an idea that is too large.',
      vocab: [['Concept', 'The central idea that connects a game’s choices.'], ['Theme', 'The setting, mood, and visual identity.'], ['Scope', 'The amount of work included.'], ['Requirement', 'A feature that must be present in the final game.']],
      model: ['Turn crystal collecting into three different themes without changing the mechanic.', 'Identify what changes: title, player, collectible, hazard, messages, and colors.', 'Identify what remains: controls, score, lives, conditions, and restart.', 'Check that the concept can be explained in two sentences.'],
      say: 'Creative does not mean enormous. A clear small game that works is stronger than a giant game that never becomes playable.',
      game: choiceGame('Scope Gate', 'Choose the concept that fits a three-week single-file project.', 'Students practice selecting a feasible concept.', ['A player collects ingredients while avoiding a hot stove.', 'A 50-level online world with accounts and multiplayer.', 'A full 3D sports simulator.', 'A game that copies every feature from Roblox.'], 0, 'One clear action, one hazard, and one goal fit the shared skeleton.'),
      wedo: 'Revise an oversized class idea until it uses one arena, one player action, one collectible, one hazard, and one clear goal.',
      youdo: 'Complete a concept card naming the title, setting, player, collectible, hazard, win message, lose message, and five planned customizations.', lowTech: 'Use the same concept card on paper and sketch the arena with labeled elements.',
      codeBuild: codeBuild('CHECKPOINT 02: PLAN BEFORE EDITING', 'Keep the starter unchanged today. Use the code as a reference while completing the concept plan.', ['Run the starter.', 'Locate each element you plan to rename.', 'Write the old value and planned new value.', 'Check every required feature.', 'Get concept approval.'], ['Title', 'Player symbol', 'Collectible', 'Hazard', 'Messages']),
      cfu: { q: 'Which part may change without removing a required mechanic?', choices: ['The game title', 'The score system', 'The restart function', 'The win condition'], correct: 0, explain: 'The title can change freely; the other choices are required systems.' },
      exit: 'Explain why your concept fits the shared game skeleton.', stem: 'My concept fits because the player will…',
      materials: 'Chromebooks, notebooks, concept planning sheet, starter preview.', teacher: 'Approve concepts by scope, not by how impressive the idea sounds.', lookFor: 'Every concept maps directly to the required player, collectible, hazard, and conditions.'
    },
    {
      date: 'WED • DEC 2', world: 'foundation', topic: 'HTML Customization: Name the World', subtitle: 'HTML tells the player what exists and what the game expects.',
      bell: 'What written information should a player see before pressing the first key?',
      mission: 'I can edit HTML text and symbols while preserving IDs used by JavaScript.', purpose: 'Students need to personalize the visible game without breaking the selectors that connect the code.',
      vocab: [['Element', 'A piece of webpage structure.'], ['ID', 'A unique name used to locate one element.'], ['Content', 'Text or symbols placed inside an element.'], ['Selector', 'Code used to find an element.']],
      model: ['Change the title element’s text without changing its tag.', 'Replace the player emoji while keeping id="player".', 'Replace instructions and feedback language.', 'Demonstrate how changing an ID breaks document.querySelector.'],
      say: 'Change what the element says. Protect the name JavaScript uses to find it.',
      game: choiceGame('ID Protector', 'Choose the safe customization.', 'Students separate visible content from code connections.', ['Change 🚀 to 🐉 inside #player.', 'Rename id="player" to id="dragon" without changing JavaScript.', 'Delete #message.', 'Remove the restart button.'], 0, 'Changing content preserves the ID and the working JavaScript connection.'),
      wedo: 'Edit the class copy: title, instructions, player, collectible, hazard, win message, and lose message. Test after every two changes.',
      youdo: 'Complete the HTML customization checkpoint. Keep every required ID and run a full movement/restart test when finished.', lowTech: 'Rewrite the HTML body on paper, boxing IDs and underlining content that may safely change.',
      codeBuild: codeBuild('CHECKPOINT 03: CUSTOMIZE THE HTML', 'Personalize the game’s identity while preserving every required ID.', ['Change the page title.', 'Change the visible game title.', 'Rewrite instructions.', 'Replace three symbols.', 'Preview and test restart.'], ['Title', 'Instructions', 'Player', 'Collectible', 'Hazard']),
      cfu: { q: 'Which edit is safest?', choices: ['Delete id="score"', 'Change the text inside h1', 'Remove the script', 'Rename every ID'], correct: 1, explain: 'Visible heading text can change without disconnecting JavaScript.' },
      exit: 'What is the difference between an element’s ID and its visible content?', stem: 'The ID is used to ___, while the content…',
      materials: 'Chromebooks, projector, HTML Online Viewer, concept plans.', teacher: 'Require students to point to the matching querySelector before changing any ID.', lookFor: 'Students customize content while retaining all required IDs.'
    },
    {
      date: 'THU • DEC 3', world: 'foundation', topic: 'CSS Customization: Build Visual Hierarchy', subtitle: 'The design should help the player read the game—not hide it.',
      bell: 'What should a player notice first: the title, score, player, background, or restart button? Defend your order.',
      mission: 'I can customize CSS colors, sizing, and spacing while keeping the game readable.', purpose: 'Visual choices must support instructions, status information, and play.',
      vocab: [['Property', 'A CSS feature being changed.'], ['Value', 'The setting assigned to a CSS property.'], ['Contrast', 'The visible difference between colors.'], ['Hierarchy', 'The order in which design draws attention.']],
      model: ['Identify the page, game card, arena, and object CSS rules.', 'Change one color value and preview.', 'Compare readable and unreadable contrast.', 'Keep the player and hazard visually distinct.'],
      say: 'A color is not successful because you like it. It is successful when the player can still read and play.',
      game: buildGame('Readability Mixer', 'Select the design choices that make the game easier to read.', 'Students connect visual design to usability.', ['Strong text contrast', 'Player blends into background', 'Visible focus outline', 'Different player and hazard shapes', 'Tiny instructions'], [0, 2, 3]),
      wedo: 'Create one high-contrast class theme. Test it from the back of the room and with the sound toggle off.',
      youdo: 'Customize at least five CSS values: page background, game card, arena, player, and button. Preserve readable text and object contrast.', lowTech: 'Create a labeled color plan and shade a paper mockup with contrast notes.',
      codeBuild: codeBuild('CHECKPOINT 04: CUSTOMIZE THE CSS', 'Build a clear visual identity without changing the core mechanics.', ['Change the page background.', 'Change the arena background.', 'Style the player.', 'Style the hazard.', 'Check text contrast.'], ['Color palette', 'Borders', 'Player shape', 'Button style', 'Spacing']),
      cfu: { q: 'Which CSS choice creates the largest access problem?', choices: ['Rounded corners', 'Dark gray text on a black background', 'A blue border', 'A larger title'], correct: 1, explain: 'Low contrast can make required information unreadable.' },
      exit: 'Name one CSS choice you made for a player-centered reason.', stem: 'I changed ___ so the player can…',
      materials: 'Chromebooks, projector, HTML Online Viewer, color plan.', teacher: 'Reject themes where required text or objects disappear into the background.', lookFor: 'Customization is visible, coherent, and readable.'
    },
    {
      date: 'FRI • DEC 4', world: 'foundation', topic: 'Foundation Checkpoint: Movement, Bounds, Collection', subtitle: 'A customized game is not ready until the foundation still works.',
      bell: 'After changing HTML and CSS, which five actions should you test before adding a new mechanic?',
      mission: 'I can verify movement, boundaries, collision, scoring, and restart after customization.', purpose: 'A checkpoint protects working systems before the project becomes more complex.',
      vocab: [['Boundary', 'A limit the player cannot move past.'], ['Collision', 'Two game objects touching or overlapping.'], ['State', 'Stored information describing the current game.'], ['Regression', 'A working feature that breaks after a change.']],
      model: ['Test every Arrow key.', 'Hold keys against all four boundaries.', 'Collect an item and watch score, message, and relocation.', 'Restart and confirm the original state returns.'],
      say: '“It looks right” is not evidence. A checkpoint is a list of behaviors you actually performed.',
      game: sequenceGame('Foundation Test Route', 'Arrange the checkpoint in a useful order.', 'Students practice controlled testing instead of random play.', ['Test restart', 'Open preview', 'Test four directions and edges', 'Collect one item', 'Record any failure'], [1, 2, 3, 0, 4]),
      wedo: 'Run a class QA checklist and record PASS, FAIL, and evidence for each behavior.',
      youdo: 'Complete the Foundation Checkpoint. Fix any regression before submitting the customized base for teacher approval.', lowTech: 'Trace movement coordinates and collision outcomes using a paper arena and test table.',
      codeBuild: codeBuild('CHECKPOINT 05: PROVE THE FOUNDATION', 'Do not add mechanics until every base behavior passes.', ['Test four-direction movement.', 'Test four boundaries.', 'Collect and score.', 'Restart.', 'Record and repair failures.'], ['Movement speed', 'Starting position', 'Collectible position', 'Instructions', 'Feedback wording']),
      cfu: { q: 'What is a regression?', choices: ['A new color', 'A feature that worked before but broke after a change', 'A score increase', 'A project reflection'], correct: 1, explain: 'Regression testing protects earlier working behavior.' },
      exit: 'Which test gave you the strongest evidence that your foundation is ready?', stem: 'The strongest test was ___ because…',
      materials: 'Chromebooks, QA checklist, project code, HTML Online Viewer.', teacher: 'Sign off only after seeing movement, bounds, collection, score, and restart.', lookFor: 'Students test systematically and repair failures before continuing.'
    },
    {
      date: 'MON • DEC 7', world: 'mechanics', topic: 'Hazards Create Consequences', subtitle: 'A hazard matters only when the collision produces a clear result.',
      bell: 'What should happen immediately when the player touches danger? Include a code change and player feedback.',
      mission: 'I can trace and customize the hazard collision system.', purpose: 'Consequences create challenge and connect collision detection to state changes.',
      vocab: [['Hazard', 'An object or area that creates a negative consequence.'], ['Consequence', 'What happens because a condition becomes true.'], ['Damage', 'A reduction in lives or health.'], ['Reset position', 'Moving the player to a safe location after damage.']],
      model: ['Locate the hazard HTML and CSS.', 'Trace the hazard branch inside checkCollisions.', 'Identify the lives change, message, and player reset.', 'Change hazard position and test again.'],
      say: 'The flame picture is decoration until the code detects contact and changes the game state.',
      game: choiceGame('Hazard Logic', 'Choose the complete collision consequence.', 'Students connect contact to state and feedback.', ['Lives decrease, message changes, player resets.', 'The hazard changes color only.', 'Nothing happens.', 'The title gets larger.'], 0, 'A complete hazard changes stored state, visible feedback, and player position.'),
      wedo: 'Trace the hazard code using IF TOUCHING → LIVES −1 → MESSAGE → RESET → CHECK LOSE.',
      youdo: 'Customize the hazard appearance and position, then prove it decreases one life, shows feedback, and resets the player safely.', lowTech: 'Write the hazard conditional as an if/then flowchart and simulate three collisions.',
      codeBuild: codeBuild('CHECKPOINT 06: TEST THE HAZARD', 'Make danger visible, testable, and fair.', ['Locate the hazard.', 'Change its appearance.', 'Change its position.', 'Test one collision.', 'Verify lives and reset.'], ['Hazard symbol', 'Hazard color', 'Hazard location', 'Damage message', 'Safe reset point']),
      cfu: { q: 'Which code should run only when the player touches the hazard?', choices: ['Decrease lives', 'Display the page title', 'Create the arena', 'Load CSS'], correct: 0, explain: 'Damage is conditional on the collision.' },
      exit: 'Explain how your hazard gives a fair warning and a clear consequence.', stem: 'My hazard is fair because…',
      materials: 'Chromebooks, projector, flowchart paper, project code.', teacher: 'Watch for hazards placed directly on the starting point or unavoidable paths.', lookFor: 'Hazard collisions consistently decrease lives and return the player to safety.'
    },
    {
      date: 'TUE • DEC 8', world: 'mechanics', topic: 'Lives and Feedback Show Game State', subtitle: 'Stored values matter when the player can see and understand them.',
      bell: 'If the lives variable changes from 3 to 2 but the screen still shows 3, what will the player believe?',
      mission: 'I can keep a JavaScript variable and its visible display synchronized.', purpose: 'Students learn that game state must be updated in code and communicated on screen.',
      vocab: [['Variable', 'A named place that stores a value.'], ['Initialize', 'Give a variable its starting value.'], ['Update', 'Change a stored value.'], ['Synchronize', 'Keep connected values matching.']],
      model: ['Find let lives = 3.', 'Trace lives = lives - 1.', 'Trace livesText.textContent = lives.', 'Demonstrate the bug created when the display update is removed.'],
      say: 'The variable is what the program knows. The HUD is what the player knows. A good game keeps both true.',
      game: { type: 'score', title: 'State Sync', instruction: 'Change the stored score and watch the display report the new state.', purpose: 'The visible display must match the stored variable.', goal: 3 },
      wedo: 'Use a two-column trace table: stored lives value and visible lives text after each collision.',
      youdo: 'Choose a starting lives value from 2–5, update instructions to match, and test every life until the lose condition activates.', lowTech: 'Complete a trace table for lives values and corresponding messages.',
      codeBuild: codeBuild('CHECKPOINT 07: SYNCHRONIZE LIVES', 'Change the starting lives carefully and keep code, text, and testing aligned.', ['Choose 2–5 lives.', 'Change the variable.', 'Change the displayed starting value.', 'Update instructions.', 'Test every collision.'], ['Starting lives', 'Damage message', 'HUD label', 'Player reset', 'Lose message']),
      cfu: { q: 'Which two lines must agree?', choices: ['The CSS border and title', 'The lives variable and lives display', 'The player emoji and page color', 'The arena and button'], correct: 1, explain: 'Stored state and visible feedback must stay synchronized.' },
      exit: 'Describe one bug caused by a variable and display becoming unsynchronized.', stem: 'If the variable says ___ but the screen says ___, then…',
      materials: 'Chromebooks, state trace table, project code.', teacher: 'Have students predict each lives value before touching the hazard.', lookFor: 'Code, HUD, instructions, and lose timing use the same starting lives value.'
    },
    {
      date: 'WED • DEC 9', world: 'mechanics', topic: 'Conditionals Decide When the Player Wins', subtitle: 'A win is a precise condition, not a hopeful message.',
      bell: 'Write a testable win condition using a number and a comparison word.',
      mission: 'I can explain and customize the conditional that ends the game successfully.', purpose: 'A clear win condition turns repeated collection into a complete game.',
      vocab: [['Conditional', 'Code that runs only when a condition is true.'], ['Comparison', 'Checking the relationship between values.'], ['Boolean', 'A true or false result.'], ['Win state', 'The game condition after success.']],
      model: ['Locate if (score >= winScore).', 'Explain the two compared values.', 'Trace what changes when the condition becomes true.', 'Change winScore and update every visible reference.'],
      say: 'The game does not understand “enough crystals.” It understands a comparison that becomes true.',
      game: { type: 'conditional', title: 'Win Condition Engine', instruction: 'Match each condition to the correct game response.', purpose: 'Students practice selecting exact responses for true conditions.', rounds: [{ if: 'score >= winScore', then: 'Show YOU WIN and stop movement', options: ['Show YOU WIN and stop movement', 'Lose one life', 'Change the CSS'] }, { if: 'score < winScore', then: 'Keep the game active', options: ['Delete the player', 'Keep the game active', 'Show GAME OVER'] }] },
      wedo: 'Trace scores 3, 4, and 5 when winScore is 5. Identify exactly when the Boolean changes.',
      youdo: 'Choose a winning score from 4–10. Update the variable, instructions, HUD goal, and tests so every reference agrees.', lowTech: 'Complete a true/false table for six score values.',
      codeBuild: codeBuild('CHECKPOINT 08: CUSTOMIZE THE WIN', 'Set a precise target and prove the game wins at the correct moment.', ['Choose a win score.', 'Update winScore.', 'Update instructions.', 'Update the HUD goal.', 'Test one below and exactly at the target.'], ['Win target', 'Victory message', 'Collectible count', 'Victory symbol', 'Final feedback']),
      cfu: { q: 'If winScore is 6, when does score >= winScore first become true?', choices: ['0', '5', '6', 'Only at 7'], correct: 2, explain: 'Greater than or equal includes the target value itself.' },
      exit: 'Explain how you proved your win condition activates at the correct score.', stem: 'I tested ___ and ___, which showed…',
      materials: 'Chromebooks, conditional trace table, project code.', teacher: 'Require one just-below-target test and one exact-target test.', lookFor: 'All visible and stored goal values match.'
    },
    {
      date: 'THU • DEC 10', world: 'mechanics', topic: 'Lose Logic and Restart Complete the Game Loop', subtitle: 'A finished game handles failure and offers another attempt.',
      bell: 'Why is refreshing the whole webpage weaker than a working restart function?',
      mission: 'I can test the lose condition and verify that restart restores every state value.', purpose: 'Failure, feedback, and replay form a complete game loop.',
      vocab: [['Lose condition', 'The exact condition that ends play unsuccessfully.'], ['Reset', 'Return values and objects to starting states.'], ['Game loop', 'The cycle of start, play, outcome, and replay.'], ['Game over', 'A state that stops normal play.']],
      model: ['Trace if (lives <= 0).', 'Identify gameOver = true.', 'Press keys after losing and observe the guard clause.', 'Trace resetGame through every variable, position, display, and message.'],
      say: 'Restart is not one number changing. It is a promise that the whole system returns to a known beginning.',
      game: sequenceGame('Restart Checklist', 'Arrange the reset actions into a complete verification route.', 'Students identify all state that must be restored.', ['Set score and lives', 'Reset player position', 'Clear gameOver', 'Update displays and message', 'Draw the reset state'], [0, 1, 2, 3, 4]),
      wedo: 'Create a class reset inventory: variables, positions, displays, messages, and object locations.',
      youdo: 'Lose the game, confirm movement stops, press restart, and verify every item on the reset inventory without refreshing.', lowTech: 'Trace the reset function line by line and write the expected state after each line.',
      codeBuild: codeBuild('CHECKPOINT 09: COMPLETE THE GAME LOOP', 'Prove loss stops play and restart creates a true fresh attempt.', ['Lose all lives.', 'Test movement after loss.', 'Press restart.', 'Verify score and lives.', 'Verify positions and messages.'], ['Lose message', 'Restart text', 'Starting position', 'Starting lives', 'Opening message']),
      cfu: { q: 'Which item must reset?', choices: ['Only the title', 'Score, lives, gameOver, positions, and feedback', 'Only the player emoji', 'Only the background'], correct: 1, explain: 'Restart must restore the complete game state.' },
      exit: 'Name one state value that was easy to forget during restart testing.', stem: 'I had to verify ___ because…',
      materials: 'Chromebooks, reset inventory, project code.', teacher: 'Students may not use browser refresh as evidence that restart works.', lookFor: 'Lose state blocks play and the restart button restores a complete clean state.'
    },
    {
      date: 'FRI • DEC 11', world: 'mechanics', topic: 'Functional Alpha Checkpoint', subtitle: 'Alpha means the entire game works before final polish begins.',
      bell: 'What is the difference between “I worked on it” and evidence that a feature passes?',
      mission: 'I can demonstrate every required mechanic in one uninterrupted playtest.', purpose: 'The alpha checkpoint separates functional repair from next week’s polish.',
      vocab: [['Alpha', 'An early complete version with core features working.'], ['Criteria', 'Requirements used to judge completion.'], ['Evidence', 'An observable result supporting a claim.'], ['Blocker', 'A problem preventing important progress.']],
      model: ['Use the rubric as a test script.', 'Demonstrate controls, boundaries, score, hazard, lives, win, lose, and restart.', 'Record PASS or FAIL without defending the code.', 'Choose the highest-priority failure first.'],
      say: 'A feature earns PASS when you demonstrate it—not when you point to code and say it should work.',
      game: buildGame('Alpha Gate', 'Select every behavior required before polish begins.', 'Students review the functional completion criteria.', ['Four-direction controls', 'Score increases', 'Lives decrease', 'Win and lose work', 'Restart works', 'Fancy background only'], [0, 1, 2, 3, 4]),
      wedo: 'Run the alpha rubric on the class game and write specific evidence for each result.',
      youdo: 'Complete the teacher alpha conference. Repair failed mechanics before beginning decorative additions.', lowTech: 'Use the printed code and a trace table to predict each alpha test result.',
      codeBuild: codeBuild('CHECKPOINT 10: PASS THE ALPHA GATE', 'Demonstrate the entire game loop in one continuous test.', ['Start from zero.', 'Collect and score.', 'Take damage.', 'Win once.', 'Lose once and restart.'], ['No new decoration until PASS', 'Repair one blocker', 'Record evidence', 'Save the alpha version', 'Name the next priority']),
      cfu: { q: 'Which is strong evidence?', choices: ['My code looks long', 'I demonstrated a win at exactly the target score', 'I tried hard', 'The colors are cool'], correct: 1, explain: 'The claim is supported by a specific observed test.' },
      exit: 'What is your most important remaining blocker or polish priority?', stem: 'My next priority is ___ because…',
      materials: 'Chromebooks, alpha rubric, project code.', teacher: 'Conference quickly: watch the student demonstrate instead of reading every line.', lookFor: 'All core mechanics work in one continuous session.'
    },
    {
      date: 'MON • DEC 14', world: 'polish', topic: 'Debug With Evidence, Not Guessing', subtitle: 'The fastest fix begins with the smallest reproducible failure.',
      bell: 'A game fails only after the player touches a hazard twice. What exact test should you repeat?',
      mission: 'I can reproduce, isolate, and repair one bug using evidence.', purpose: 'Systematic debugging prevents students from changing random lines and creating new failures.',
      vocab: [['Bug', 'A mismatch between expected and actual behavior.'], ['Reproduce', 'Make the same failure happen again.'], ['Isolate', 'Narrow a problem to one system or line.'], ['Regression test', 'A repeated test confirming the fix did not break earlier work.']],
      model: ['Write expected behavior.', 'Record actual behavior.', 'Repeat the shortest sequence that causes the failure.', 'Change one likely cause and rerun both the bug test and foundation tests.'],
      say: 'Do not fix what you cannot describe. First make the bug predictable.',
      game: { type: 'debug', title: 'Bug Trace', instruction: 'Choose the line that prevents the score display from updating.', purpose: 'Students trace from state change to visible output.', lines: ['score = score + 1;', 'scoreText.textContent = lives;', 'moveCollectible();', 'checkCollisions();'], bug: 1, fix: 'scoreText.textContent = score;' },
      wedo: 'Use EXPECTED / ACTUAL / REPRODUCE / CAUSE / FIX / RETEST on a class bug.',
      youdo: 'Document and repair one reproducible bug. Run the complete alpha checklist after the fix.', lowTech: 'Debug a printed faulty code trace and explain the corrected line.',
      codeBuild: codeBuild('CHECKPOINT 11: REPAIR ONE BUG', 'Use a debugging record before changing code.', ['Describe expected behavior.', 'Describe actual behavior.', 'Repeat the failure.', 'Change one cause.', 'Run regression tests.'], ['Movement bug', 'Score bug', 'Lives bug', 'Condition bug', 'Restart bug']),
      cfu: { q: 'What should happen immediately before editing code?', choices: ['Change several lines', 'Reproduce and describe the bug', 'Add decoration', 'Delete the function'], correct: 1, explain: 'A reproducible failure gives the repair a clear target.' },
      exit: 'What evidence showed your fix solved the cause rather than hiding the symptom?', stem: 'The fix is supported because…',
      materials: 'Chromebooks, debugging log, project code.', teacher: 'Require one written expected/actual pair before helping with a fix.', lookFor: 'Students change one cause and run regression tests afterward.'
    },
    {
      date: 'TUE • DEC 15', world: 'polish', topic: 'Accessibility Is Part of the Build', subtitle: 'A finished game communicates even when sound, color, or a mouse is unavailable.',
      bell: 'How can a player understand damage if the computer is muted and they cannot distinguish red from green?',
      mission: 'I can test and improve keyboard access, contrast, instructions, and non-audio feedback.', purpose: 'Accessibility is a functional design requirement, not a final decoration.',
      vocab: [['Accessibility', 'Designing so more people can use an experience.'], ['Keyboard access', 'Using controls without a mouse.'], ['Focus', 'The element currently selected for keyboard action.'], ['Redundant cue', 'Important information shown in more than one way.']],
      model: ['Play without a mouse.', 'Mute sound and identify every important event.', 'Check text and object contrast.', 'Read instructions as if the player has never seen the code.'],
      say: 'If information disappears when one sense or device is unavailable, the design—not the player—has failed.',
      game: buildGame('Access Audit', 'Select every improvement that removes a real barrier.', 'Students distinguish access from decoration.', ['Arrow-key play', 'Visible focus outline', 'Text damage message', 'Sound-only win cue', 'Readable contrast'], [0, 1, 2, 4]),
      wedo: 'Audit the class game with keyboard only, muted sound, and a distance readability check.',
      youdo: 'Complete the access checklist and make at least two evidence-based improvements.', lowTech: 'Review a screenshot and code printout for contrast, instructions, labels, and redundant cues.',
      codeBuild: codeBuild('CHECKPOINT 12: PASS THE ACCESS AUDIT', 'Make essential information available through controls, text, shape, and contrast.', ['Use keyboard only.', 'Mute sound.', 'Check focus.', 'Check contrast.', 'Revise two barriers.'], ['Instructions', 'Focus style', 'Feedback text', 'Object shape', 'Contrast']),
      cfu: { q: 'Why is a sound-only win cue a barrier?', choices: ['Games cannot use sound', 'Some players may not hear it or may mute audio', 'Text is always prettier', 'Winning should be silent'], correct: 1, explain: 'Essential outcomes need a visible or textual cue too.' },
      exit: 'Which accessibility improvement changed actual gameplay most?', stem: 'The strongest improvement was ___ because…',
      materials: 'Chromebooks, access checklist, project code.', teacher: 'Test students’ games without touching the mouse.', lookFor: 'Every important state has visible feedback and the full game works by keyboard.'
    },
    {
      date: 'WED • DEC 16', world: 'polish', topic: 'Balance Difficulty With Variables', subtitle: 'Difficulty is designed through values the creator can test and revise.',
      bell: 'Which change would make the game harder: faster movement, fewer lives, a larger hazard, or a higher win score? Explain the tradeoff.',
      mission: 'I can adjust variables to create a fair, intentional level of difficulty.', purpose: 'Students use testing evidence to tune the experience rather than calling random frustration “hard.”',
      vocab: [['Balance', 'Adjusting systems so challenge feels intentional.'], ['Difficulty', 'The effort and skill required to succeed.'], ['Tuning', 'Changing values based on test results.'], ['Tradeoff', 'A gain in one area paired with a cost in another.']],
      model: ['Identify speed, lives, winScore, and object size as tunable values.', 'Change one value only.', 'Run three trials.', 'Compare success, time, confusion, and fairness before keeping the change.'],
      say: 'Hard is not the same as unfair. A balanced game gives the player a path to improve.',
      game: choiceGame('Balance Decision', 'Choose the strongest evidence-based revision.', 'Students connect test evidence to one controlled value change.', ['Players always win in five seconds, so increase winScore from 3 to 6.', 'Change every value at once.', 'Hide the instructions.', 'Place the hazard on the starting point.'], 0, 'One targeted value change responds directly to the observed problem.'),
      wedo: 'Compare three versions of the same class game and identify which value changed the challenge.',
      youdo: 'Run three timed trials, change one difficulty value, run three more trials, and keep or reverse the change using evidence.', lowTech: 'Use a paper simulation to compare two value sets and predict the fairer version.',
      codeBuild: codeBuild('CHECKPOINT 13: TUNE ONE VARIABLE', 'Change one difficulty control and compare before/after evidence.', ['Run three baseline trials.', 'Record results.', 'Change one value.', 'Run three new trials.', 'Keep or reverse with evidence.'], ['Speed', 'Lives', 'Win score', 'Hazard size', 'Object position']),
      cfu: { q: 'Why change only one value during a balance test?', choices: ['To make coding slower', 'To identify which change caused the result', 'Because variables cannot work together', 'To avoid playtesting'], correct: 1, explain: 'A controlled change makes cause and effect visible.' },
      exit: 'What value did you tune, and what evidence justified the final setting?', stem: 'I changed ___ from ___ to ___ because…',
      materials: 'Chromebooks, balance trial table, project code.', teacher: 'Challenge vague claims like “it feels better” by asking for trial evidence.', lookFor: 'Students isolate one variable and compare before/after results.'
    },
    {
      date: 'THU • DEC 17', world: 'polish', topic: 'Silent Playtest: Let the Design Speak', subtitle: 'The designer watches; the player reveals what the game actually communicates.',
      bell: 'Why should the designer stay quiet while a new player tries the game?',
      mission: 'I can observe a playtest without coaching and record specific evidence.', purpose: 'Unassisted play reveals unclear instructions, feedback, controls, and difficulty.',
      vocab: [['Playtester', 'A person who tries a design and provides evidence.'], ['Observation', 'A specific action noticed during testing.'], ['Hesitation', 'A pause that may reveal confusion.'], ['Bias', 'A preference that can influence judgment.']],
      model: ['Give only the written instructions.', 'Keep the designer silent.', 'Record actions and quotes instead of defending.', 'Ask three questions after play ends.'],
      say: 'If you explain the game during the test, you are testing your explanation—not the game.',
      game: choiceGame('Evidence Sorter', 'Choose the most useful playtest note.', 'Students distinguish observation from vague opinion.', ['The player pressed Space three times before noticing the Arrow-key directions.', 'It was bad.', 'They should like my colors.', 'I explained how to win.'], 0, 'The note identifies a specific behavior and likely clarity problem.'),
      wedo: 'Observe a volunteer play the class game silently and sort notes into evidence, opinion, and solution.',
      youdo: 'Swap games. Record one success, one hesitation, one error, one player quote, and one suggested priority without coaching.', lowTech: 'Run a paper playtest using a drawn arena and written rules.',
      codeBuild: codeBuild('CHECKPOINT 14: COLLECT PLAYTEST EVIDENCE', 'Do not edit during the test. Watch, record, then decide.', ['Give written instructions only.', 'Stay silent.', 'Record specific actions.', 'Ask follow-up questions.', 'Choose one revision priority.'], ['Instruction clarity', 'Control clarity', 'Feedback', 'Difficulty', 'Restart']),
      cfu: { q: 'Which note is strongest?', choices: ['Fun', 'Confusing', 'The player did not notice the lives display after damage', 'Make it better'], correct: 2, explain: 'It names a specific behavior and the exact information missed.' },
      exit: 'What did the player do that your own testing did not reveal?', stem: 'I observed the player ___, which suggests…',
      materials: 'Chromebooks, playtest evidence form, project code.', teacher: 'Enforce designer silence and stop students from taking over the keyboard.', lookFor: 'Notes describe observable behavior and lead to a focused priority.'
    },
    {
      date: 'FRI • DEC 18', world: 'polish', topic: 'Revision and Release Candidate', subtitle: 'A release candidate earns its name by responding to evidence.',
      bell: 'Which should be fixed first: a broken restart, unclear instructions, an unfair hazard, or a new decorative effect? Explain your order.',
      mission: 'I can prioritize playtest evidence, revise one high-impact issue, and verify the complete release candidate.', purpose: 'Students finish by improving the player experience rather than adding untested extras.',
      vocab: [['Revision', 'A purposeful improvement based on evidence.'], ['Priority', 'The item that should be addressed first.'], ['Release candidate', 'A version believed ready for final testing.'], ['Quality assurance', 'Planned checks used to protect quality.']],
      model: ['Rank function, clarity, access, balance, and decoration.', 'Connect one observation to one revision.', 'Run the test that originally exposed the problem.', 'Run the complete regression checklist.'],
      say: 'A revision is not “I changed something.” It is “evidence showed this problem, so this change improved it.”',
      game: choiceGame('Revision Priority', 'Choose the first issue to repair.', 'Students prioritize high-impact function over decoration.', ['Restart does not restore lives.', 'Add a sparkle animation.', 'Change the title font.', 'Add another emoji.'], 0, 'A broken required system blocks release and outranks decoration.'),
      wedo: 'Rank four class playtest findings and justify the order using function, clarity, access, and fairness.',
      youdo: 'Complete one evidence-based revision, rerun the original test, run the full QA checklist, and save the release candidate.', lowTech: 'Write a revision memo connecting one observation, change, and predicted result.',
      codeBuild: codeBuild('CHECKPOINT 15: BUILD THE RELEASE CANDIDATE', 'Repair the highest-impact issue and prove the complete game remains stable.', ['Select one evidence-based priority.', 'Make one focused revision.', 'Repeat the original test.', 'Run the full QA checklist.', 'Save the release candidate.'], ['Function first', 'Clarity second', 'Access third', 'Balance fourth', 'Decoration last']),
      cfu: { q: 'Which revision claim is strongest?', choices: ['I changed the colors', 'A tester missed the instructions, so I shortened and moved them above the arena; the next tester began without help', 'I worked hard', 'I added more code'], correct: 1, explain: 'It connects evidence, revision, and a new test result.' },
      exit: 'State your revision as evidence → change → result.', stem: 'Because the tester ___, I changed ___, and then…',
      materials: 'Chromebooks, QA checklist, playtest forms, project code.', teacher: 'Freeze new features after the checkpoint; allow only verified fixes and clarity improvements.', lookFor: 'Every student can show a specific revision and a fully tested release candidate.'
    },
    {
      date: 'MON • DEC 21', world: 'showcase', topic: 'Final QA and Submission', subtitle: 'Shipping means another person can open, understand, and play the game.',
      bell: 'What could still go wrong between “works on my Chromebook” and “ready for someone else to play”?',
      mission: 'I can complete final quality assurance and prepare a clean game submission.', purpose: 'Final QA checks the full player experience and protects the submitted version.',
      vocab: [['Submission', 'The version officially turned in.'], ['Version', 'A saved stage of a project.'], ['Launch test', 'Opening the project from a clean start.'], ['Acceptance criteria', 'The requirements used to approve final work.']],
      model: ['Open a clean preview.', 'Read directions without relying on memory.', 'Test keyboard, win, lose, and restart.', 'Confirm the title and creator information are complete.'],
      say: 'Final means the version you tested—not the version you edited after the test.',
      game: sequenceGame('Launch Sequence', 'Arrange the final release process.', 'Students protect the relationship between testing and submission.', ['Open a clean preview', 'Run acceptance tests', 'Fix only blockers', 'Retest', 'Submit the tested version'], [0, 1, 2, 3, 4]),
      wedo: 'Complete the acceptance criteria on the class game and identify what would block submission.',
      youdo: 'Run final QA with a clean preview, add creator information, and submit only the version that passed.', lowTech: 'Complete a paper acceptance review and creator statement draft.',
      codeBuild: codeBuild('CHECKPOINT 16: SHIP THE TESTED VERSION', 'Complete a clean launch test and submit without untested last-minute edits.', ['Open clean preview.', 'Test controls.', 'Test both outcomes.', 'Test restart.', 'Submit the tested version.'], ['Creator credit', 'Game title', 'Instructions', 'Final messages', 'No untested extras']),
      cfu: { q: 'After a last-minute code change, what must happen?', choices: ['Submit immediately', 'Retest the affected feature and regression checklist', 'Change another line', 'Delete the test notes'], correct: 1, explain: 'The final version must be the version that actually passed.' },
      exit: 'What evidence proves your submitted version is ready for a new player?', stem: 'My submitted version is ready because…',
      materials: 'Chromebooks, final QA checklist, submission location.', teacher: 'Require the student to open the submitted or final copied version, not an earlier tab.', lookFor: 'The submitted version opens cleanly and passes every acceptance criterion.'
    },
    {
      date: 'TUE • DEC 22', world: 'showcase', topic: 'Class Arcade: Play, Notice, Celebrate', subtitle: 'A showcase is both an audience experience and a final source of design evidence.',
      bell: 'What makes peer feedback useful instead of simply nice or harsh?',
      mission: 'I can play classmates’ games respectfully and leave specific feedback about design choices.', purpose: 'The arcade makes student work visible while reinforcing evidence-based design language.',
      vocab: [['Showcase', 'A purposeful presentation of completed work.'], ['Audience', 'The people experiencing a design.'], ['Specific feedback', 'A comment naming an exact feature or moment.'], ['Celebration', 'Recognition of a successful choice or growth.']],
      model: ['Read directions before playing.', 'Play long enough to experience one outcome.', 'Name one successful design choice.', 'Offer one question or observation without rewriting the creator’s game.'],
      say: '“Cool game” is friendly. “The lives message made damage immediately clear” is useful and friendly.',
      game: { type: 'story', title: 'Feedback Builder', instruction: 'Choose one feature, one effect, and one evidence phrase to build a specific comment.', purpose: 'Students practice evidence-based celebration.', columns: [['Your instructions', 'Your hazard', 'Your visual theme'], ['made the goal clear', 'created fair challenge', 'helped me track the action'], ['because I noticed…', 'when I tried…', 'after the game showed…']] },
      wedo: 'Improve three vague comments until each names a feature, effect, and moment of evidence.',
      youdo: 'Play at least three classmates’ games. Leave one specific celebration and one player observation for each.', lowTech: 'Use printed screenshots, feature cards, and creator explanations for a gallery walk.',
      cfu: { q: 'Which comment is most useful?', choices: ['Nice', 'Too hard', 'The hazard stood out clearly, but I missed the lives counter after the first collision', 'I like games'], correct: 2, explain: 'It names an effective feature and a specific moment of confusion.' },
      exit: 'What design choice from another game gave you a new idea about game design?', stem: 'I noticed ___ because…',
      materials: 'Chromebooks, arcade rotation chart, peer feedback forms.', teacher: 'Use timed rotations and require students to read directions before asking the creator for help.', lookFor: 'Feedback names specific features and observable player experiences.'
    },
    {
      date: 'WED • DEC 23', world: 'showcase', topic: 'Creator Reflection and Engineering Bridge', subtitle: 'The project ends; the design process travels with us into Engineering.',
      bell: 'What can you do now that you could not confidently do before this Technology unit?',
      mission: 'I can explain my code, defend a design choice, and connect iterative game design to Engineering.', purpose: 'Reflection turns a completed game into transferable design knowledge.',
      vocab: [['Creator statement', 'A short explanation of purpose, choices, process, and evidence.'], ['Iteration', 'A new version created after testing.'], ['Constraint', 'A limit that shapes a solution.'], ['Transfer', 'Using learning in a new context.']],
      model: ['State the game’s goal and audience.', 'Explain one HTML, CSS, and JavaScript contribution.', 'Show one before/after revision.', 'Connect plan-build-test-improve to the Engineering design process.'],
      say: 'You are not leaving Technology behind. You are carrying its habits into physical design: plan, build, test, explain, improve.',
      game: { type: 'story', title: 'Design Process Bridge', instruction: 'Choose one skill, one piece of evidence, and one Engineering transfer.', purpose: 'Students build a specific creator reflection.', columns: [['I can trace a system', 'I can debug with evidence', 'I can revise for a user'], ['because my game shows…', 'because my test revealed…', 'because my revision changed…'], ['In Engineering I will use this to…', 'When building a prototype I will…', 'When a physical test fails I will…']] },
      wedo: 'Practice a 45-second creator statement. Partners repeat back the strongest piece of evidence they heard.',
      youdo: 'Present the final game and submit a reflection naming the goal, three language roles, one challenge, one revision, one accessibility choice, and one Engineering connection.', lowTech: 'Present annotated code, screenshots, concept plan, and testing evidence with the same reflection prompts.',
      cfu: { q: 'Which skill transfers most directly into Engineering?', choices: ['Guessing until something works', 'Planning, testing, recording evidence, and revising', 'Choosing a favorite color', 'Avoiding constraints'], correct: 1, explain: 'Both fields use evidence-driven design cycles.' },
      exit: 'What Technology habit will you carry into our Engineering unit after break?', stem: 'In Engineering, I will ___ because this project taught me…',
      materials: 'Final games, projector, creator reflection form, notebooks.', teacher: 'Celebrate specific growth and explicitly preview the January shift into Engineering.', lookFor: 'Students use project evidence and make a credible transfer connection.'
    }
  ];

  const legacyWorlds = data.WORLDS.slice(0, 3);
  const legacyLessons = data.LESSONS.slice(0, 12);
  data.WORLDS.splice(0, data.WORLDS.length, ...legacyWorlds, ...projectWorlds);
  data.LESSONS.splice(0, data.LESSONS.length, ...legacyLessons, ...projectLessons);

  window.GameLabHTMLProject = { sharedStarter, projectWorlds, projectLessons };
})();
