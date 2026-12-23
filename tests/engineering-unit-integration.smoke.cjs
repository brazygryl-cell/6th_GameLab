const fs = require('fs');
const vm = require('vm');

const index = fs.readFileSync('index.html', 'utf8');
const readme = fs.readFileSync('README.md', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const source = fs.readFileSync('engineering-data.js', 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(source, sandbox);

const data = sandbox.window.GameLabData;
if (!data) throw new Error('engineering-data.js did not expose GameLabData.');
if (data.WORLDS.length !== 7) throw new Error(`Expected 7 engineering weeks, found ${data.WORLDS.length}.`);
if (data.LESSONS.length !== 35) throw new Error(`Expected 35 engineering days, found ${data.LESSONS.length}.`);

for (const world of data.WORLDS) {
  const days = data.LESSONS.filter(lesson => lesson.world === world.id);
  if (days.length !== 5) throw new Error(`${world.name} should have 5 daily lessons.`);
  for (const field of ['field','soundName','soundDetail','scene']) {
    if (!world[field]) throw new Error(`${world.name} is missing its ${field} identity.`);
  }
}

for (const lesson of data.LESSONS) {
  for (const field of ['topic','mission','youdo','materials','teacher','lookFor','game']) {
    if (!lesson[field]) throw new Error(`${lesson.topic || 'Unknown lesson'} is missing ${field}.`);
  }
  if (!lesson.game.type || !lesson.game.title) throw new Error(`${lesson.topic} has an incomplete simulation.`);
}

const requiredScripts = ['engineering-data.js','engineering-games.js','app.js'];
let previous = -1;
for (const script of requiredScripts) {
  const position = index.indexOf(`<script src="${script}`);
  if (position < 0) throw new Error(`index.html does not load ${script}.`);
  if (position <= previous) throw new Error(`${script} loads in the wrong order.`);
  previous = position;
}

for (const retiredScript of ['lessons.js','html-project.js','games.js','showcase-week1.js','prototype-friday.js','showcase-week2.js']) {
  if (index.includes(`<script src="${retiredScript}"></script>`)) throw new Error(`Engineering branch still loads retired script ${retiredScript}.`);
}

for (const phrase of ['Engineering Lab','Break it. Test it. Make it better.','Bridge Battle','independent project','seven flexible weeks']) {
  const haystack = phrase === 'seven flexible weeks' ? readme : `${index}\n${readme}`;
  if (!haystack.toLowerCase().includes(phrase.toLowerCase())) throw new Error(`Engineering site is missing: ${phrase}`);
}

for (const animatedFeature of ['engineering-city','city-bridge','city-car','skyline','crane','city-wind','wind-turbine','bridge-water']) {
  if (!index.includes(animatedFeature)) throw new Error(`Animated homepage is missing ${animatedFeature}.`);
}
if (!css.includes('scaleX(-1)')) throw new Error('Vehicles should face the direction they travel.');
if (!css.includes('waterMoveReverse')) throw new Error('Water should use layered opposing movement.');
if (!app.includes("celebrate('timer')")) throw new Error('Timer completion should launch its full confetti burst.');
if (!app.includes("sound('timer')")) throw new Error('Timer completion should play its dedicated sound.');
if (!app.includes("TIME’S UP — TOOLS DOWN!")) throw new Error('Timer should show a clear completion message.');
if (!index.includes('id="siteSoundBtn"')) throw new Error('Homepage should include a construction soundscape control.');
if (!app.includes('startConstructionAmbience')) throw new Error('Construction soundscape should have a start routine.');
if (!app.includes('scheduleConstructionSounds')) throw new Error('Construction soundscape should include repeating work-site sounds.');
if (!app.includes("key==='sound'&&!settings.sound")) throw new Error('Access sound toggle should stop the construction soundscape.');
for (const field of ['spark','forces','bridges','battle','invent','prototype','expo']) {
  if (!css.includes(`data-field="${field}"`)) throw new Error(`${field} is missing its visual field theme.`);
  if (!app.includes(`field==='${field}'`)) throw new Error(`${field} is missing its soundscape pattern.`);
}
if (!index.includes('id="mapFieldScene"') || !index.includes('id="lessonFieldScene"')) throw new Error('Field scenes should appear on the map and lesson screens.');
if (!index.includes('id="lessonSoundBtn"')) throw new Error('Lessons should include a field soundscape control.');

console.log('PASS: the site launches a complete seven-week Grade 6 engineering unit.');
