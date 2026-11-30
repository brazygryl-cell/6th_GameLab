const fs = require('fs');
const vm = require('vm');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync('lessons.js', 'utf8'), sandbox);
vm.runInNewContext(fs.readFileSync('html-project.js', 'utf8'), sandbox);

const project = sandbox.window.GameLabHTMLProject;
if (!project || !project.sharedStarter) throw new Error('Shared student starter is missing.');
const starter = project.sharedStarter;

for (const id of ['arena', 'player', 'collectible', 'hazard', 'score', 'lives', 'message', 'restart']) {
  if (!starter.includes(`id="${id}"`)) throw new Error(`Starter is missing #${id}.`);
}
for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) {
  if (!starter.includes(key)) throw new Error(`Starter is missing ${key} controls.`);
}
for (const feature of ['event.preventDefault()', 'Math.max', 'Math.min', 'checkCollisions()', 'resetGame()', 'YOU WIN', 'GAME OVER']) {
  if (!starter.includes(feature)) throw new Error(`Starter is missing ${feature}.`);
}
if (!starter.includes("player.style.left = x + 'px';\n        player.style.top = y + 'px';\n        message.textContent = lives > 0")) {
  throw new Error('Hazard collision must immediately redraw the player at the safe reset position.');
}

const codeLessons = project.projectLessons.filter(lesson => lesson.codeBuild);
if (codeLessons.length < 15) throw new Error('Most project lessons must expose the shared code build.');
codeLessons.forEach(lesson => {
  if (lesson.codeBuild.starter !== starter) throw new Error(`${lesson.date} does not use the shared starter.`);
  if (lesson.codeBuild.toolUrl !== 'https://html.onlineviewer.net/') throw new Error(`${lesson.date} uses the wrong coding tool.`);
});

console.log('PASS: every project checkpoint uses the same complete browser-game skeleton.');
