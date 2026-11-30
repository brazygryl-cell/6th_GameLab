const fs = require('fs');
const vm = require('vm');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync('lessons.js', 'utf8'), sandbox);
vm.runInNewContext(fs.readFileSync('html-project.js', 'utf8'), sandbox);

if (Object.prototype.hasOwnProperty.call(sandbox, 'storyGame')) {
  throw new Error('Project data leaked a storyGame assignment into the global scope.');
}

const { WORLDS, LESSONS } = sandbox.window.GameLabData;
const expectedLegacy = [
  ['MON • NOV 9', 'What Makes a Game?'],
  ['TUE • NOV 10', 'Rules Create Possibility'],
  ['WED • NOV 11', 'Sequence: What Happens Next?'],
  ['THU • NOV 12', 'Feedback Makes Actions Feel Real'],
  ['FRI • NOV 13', 'Paper Prototype Day'],
  ['MON • NOV 16', 'HTML Builds the Game Screen'],
  ['TUE • NOV 17', 'JavaScript Events Make Games Respond'],
  ['WED • NOV 18', 'JavaScript Loops Build Repeating Game Parts'],
  ['THU • NOV 19', 'Conditionals Create Win and Lose Decisions'],
  ['FRI • NOV 20', 'Variables Turn Code Into a Complete Game'],
  ['MON • NOV 23', 'Debugging Is Detective Work'],
  ['TUE • NOV 24', 'Design So More People Can Play']
];

if (LESSONS.length !== 30) throw new Error(`Expected 30 lessons, found ${LESSONS.length}.`);
expectedLegacy.forEach(([date, topic], index) => {
  const lesson = LESSONS[index];
  if (lesson.date !== date || lesson.topic !== topic) {
    throw new Error(`Legacy lesson ${index + 1} changed: ${lesson.date} | ${lesson.topic}`);
  }
});

const projectLessons = LESSONS.slice(12);
if (projectLessons[0].date !== 'MON • NOV 30') throw new Error('Project must begin Monday, November 30.');
if (projectLessons.at(-1).date !== 'WED • DEC 23') throw new Error('Project must end Wednesday, December 23.');

const expectedWorlds = ['foundation', 'mechanics', 'polish', 'showcase'];
const activeWorlds = WORLDS.slice(3).map(world => world.id);
if (JSON.stringify(activeWorlds) !== JSON.stringify(expectedWorlds)) {
  throw new Error(`Unexpected project worlds: ${activeWorlds.join(', ')}`);
}

if (/Scratch|clay/i.test(JSON.stringify(projectLessons))) {
  throw new Error('Replacement lessons still reference Scratch or clay.');
}

const required = ['bell', 'mission', 'vocab', 'model', 'game', 'wedo', 'youdo', 'cfu', 'exit', 'materials', 'teacher', 'lookFor'];
projectLessons.forEach(lesson => {
  required.forEach(field => {
    if (!lesson[field]) throw new Error(`${lesson.date} is missing ${field}.`);
  });
});

console.log('PASS: post-Thanksgiving lessons are a complete 18-day HTML game project.');
