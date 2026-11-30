const fs = require('fs');

const index = fs.readFileSync('index.html', 'utf8');
const readme = fs.readFileSync('README.md', 'utf8');

const lessonsPosition = index.indexOf('<script src="lessons.js"></script>');
const projectPosition = index.indexOf('<script src="html-project.js"></script>');
const appPosition = index.indexOf('<script src="app.js"></script>');

if (projectPosition < 0) throw new Error('index.html does not load html-project.js.');
if (!(lessonsPosition < projectPosition && projectPosition < appPosition)) {
  throw new Error('html-project.js must load after lessons.js and before app.js.');
}

if (!/browser game/i.test(index)) throw new Error('Home hero does not describe the browser-game project.');
if (/turn the whole thing into a story that moves/i.test(index)) throw new Error('Home hero still promises the old animation sequence.');

for (const phrase of ['November 30', 'December 23', 'shared skeleton', 'HTML Online Viewer', 'Engineering']) {
  if (!readme.toLowerCase().includes(phrase.toLowerCase())) throw new Error(`README is missing ${phrase}.`);
}
if (/Scratch storytelling|clay stop-motion/i.test(readme)) throw new Error('README still describes the retired project ending.');

console.log('PASS: the site loads and documents the cumulative HTML game project.');
