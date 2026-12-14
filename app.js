(function(){
  const {WORLDS,LESSONS,LESSON_SECTIONS}=window.GameLabData;
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  let lessonIndex=0,sectionIndex=0,activeWorld="all",audioCtx=null;
  let constructionAudio=null,constructionTimer=null;
  let timerSeconds=180,timerInitial=180,timerHandle=null;
  const settings=Object.assign({largeText:false,highContrast:false,reducedMotion:false,sound:true},JSON.parse(localStorage.getItem("gameLabSettings")||"{}"));

  const worldFor=id=>WORLDS.find(w=>w.id===id);
  const currentLesson=()=>LESSONS[lessonIndex];
  const announce=text=>{$("#liveRegion").textContent="";setTimeout(()=>$("#liveRegion").textContent=text,20);};

  function sound(kind="click"){
    if(!settings.sound)return;
    try{
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      const profiles={click:{notes:[220,330],type:"triangle",gap:.045,length:.09,gain:.035},success:{notes:[392,523,659],type:"sine",gap:.1,length:.24,gain:.055},error:{notes:[196,147],type:"sawtooth",gap:.12,length:.16,gain:.035},timer:{notes:[392,523,659,784],type:"triangle",gap:.16,length:.38,gain:.075}};
      const profile=profiles[kind]||profiles.click;
      profile.notes.forEach((freq,i)=>{const start=audioCtx.currentTime+i*profile.gap,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=profile.type;o.frequency.setValueAtTime(freq,start);if(kind==="timer")o.frequency.linearRampToValueAtTime(freq*1.04,start+profile.length);g.gain.setValueAtTime(profile.gain,start);g.gain.exponentialRampToValueAtTime(.001,start+profile.length);o.connect(g);g.connect(audioCtx.destination);o.start(start);o.stop(start+profile.length);});
    }catch(e){}
  }
  function constructionTone({frequency=220,length=.12,gain=.03,type='square',delay=0,slide=null}={}){
    if(!audioCtx||!constructionAudio)return;
    const start=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type;o.frequency.setValueAtTime(frequency,start);if(slide)o.frequency.exponentialRampToValueAtTime(slide,start+length);
    g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(gain,start+.015);g.gain.exponentialRampToValueAtTime(.001,start+length);
    o.connect(g);g.connect(constructionAudio.master);o.start(start);o.stop(start+length+.03);
  }
  function scheduleConstructionSounds(){
    if(!constructionAudio)return;
    const pattern=Math.random();
    if(pattern<.52){
      constructionTone({frequency:780,length:.1,gain:.07,type:'square',slide:190});
      constructionTone({frequency:620,length:.08,gain:.05,type:'square',delay:.13,slide:170});
    }else{
      constructionTone({frequency:880,length:.16,gain:.055,type:'sine'});
      constructionTone({frequency:880,length:.16,gain:.055,type:'sine',delay:.3});
    }
    constructionTimer=setTimeout(scheduleConstructionSounds,2300+Math.random()*3000);
  }
  function updateConstructionSoundButton(){
    const button=$("#siteSoundBtn"),status=$("#siteSoundStatus");if(!button)return;
    const playing=Boolean(constructionAudio);button.setAttribute('aria-pressed',String(playing));button.disabled=!settings.sound;
    button.innerHTML=playing?'<span aria-hidden="true">■</span> STOP SITE SOUNDS':'<span aria-hidden="true">▶</span> CONSTRUCTION SOUNDS';
    if(status)status.textContent=!settings.sound?'Sound is off in Access Controls.':playing?'Playing: machinery, hammering, and safety beeps.':'Optional soundscape: machinery, hammering, and safety beeps.';
  }
  async function startConstructionAmbience(){
    if(constructionAudio||!settings.sound)return;
    try{
      const AudioEngine=window.AudioContext||window.webkitAudioContext;if(!AudioEngine)throw new Error('Web Audio is unavailable');
      audioCtx=audioCtx||new AudioEngine();if(audioCtx.state==='suspended')await audioCtx.resume();
      const master=audioCtx.createGain(),rumble=audioCtx.createOscillator(),filter=audioCtx.createBiquadFilter(),rumbleGain=audioCtx.createGain();
      master.gain.value=.82;filter.type='lowpass';filter.frequency.value=180;rumble.type='sawtooth';rumble.frequency.value=58;rumbleGain.gain.value=.055;
      rumble.connect(filter);filter.connect(rumbleGain);rumbleGain.connect(master);master.connect(audioCtx.destination);rumble.start();
      constructionAudio={master,rumble};
      constructionTone({frequency:105,length:.55,gain:.075,type:'sawtooth',slide:240});
      constructionTone({frequency:820,length:.11,gain:.075,type:'square',delay:.62,slide:180});
      constructionTone({frequency:680,length:.09,gain:.055,type:'square',delay:.78,slide:160});
      constructionTimer=setTimeout(scheduleConstructionSounds,1700);updateConstructionSoundButton();announce('Construction soundscape started.');
    }catch(error){stopConstructionAmbience();announce('Construction sounds could not start. Check the browser tab volume and try again.');}
  }
  function stopConstructionAmbience(){
    if(constructionTimer){clearTimeout(constructionTimer);constructionTimer=null;}
    if(constructionAudio){try{constructionAudio.rumble.stop();constructionAudio.master.disconnect();}catch(error){}constructionAudio=null;}
    updateConstructionSoundButton();
  }
  async function toggleConstructionAmbience(){if(constructionAudio){stopConstructionAmbience();announce('Construction soundscape stopped.');}else await startConstructionAmbience();}
  function celebrate(mode="regular"){
    if(settings.reducedMotion)return;const layer=$("#confettiLayer"),timerFinish=mode==="timer",colors=timerFinish?["#ffd400","#171717","#ff7a00","#fffdf2","#43c7e5"]:["#ff6a00","#ffd400","#43c7e5","#f5a000","#9dde45"],count=timerFinish?110:40;
    for(let i=0;i<count;i++){const p=document.createElement("i");p.className=`confetti${timerFinish?' timer-confetti':''}`;p.style.setProperty("--x",`${Math.random()*100}%`);p.style.setProperty("--c",colors[i%colors.length]);p.style.setProperty("--r",`${Math.random()*180-90}deg`);p.style.animationDelay=`${Math.random()*(timerFinish?.8:.45)}s`;layer.appendChild(p);setTimeout(()=>p.remove(),timerFinish?3600:2200);}
  }
  const gameApi={sound,celebrate,announce};

  function showScreen(id){if(id!=='#lessonScreen')window.GameLabGames.reset();$$('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');window.scrollTo({top:0,behavior:settings.reducedMotion?'auto':'smooth'});}
  function applyWorld(id){const w=worldFor(id)||WORLDS[0];document.documentElement.style.setProperty('--world',w.color);document.documentElement.style.setProperty('--world-soft',w.soft);}

  function renderWorldPreview(){
    $("#worldPreview").innerHTML=WORLDS.map((w,i)=>`<button class="world-chip" data-world="${w.id}" style="--chip:${w.soft}"><span class="world-number">WORLD ${String(i+1).padStart(2,'0')} • ${w.dates}</span><span class="world-icon">${w.icon}</span><strong>${w.name}</strong><small>${w.tagline}</small></button>`).join('');
    $$("[data-world]").forEach(b=>b.addEventListener('click',()=>openMap(b.dataset.world)));
  }
  function renderWorldTabs(){
    $("#worldTabs").innerHTML=`<button class="world-tab" data-tab="all" role="tab">ALL DAYS</button>`+WORLDS.map(w=>`<button class="world-tab" data-tab="${w.id}" role="tab">${w.icon} ${w.name}</button>`).join('');
    $$("[data-tab]").forEach(b=>b.addEventListener('click',()=>{activeWorld=b.dataset.tab;renderMap();}));
  }
  function renderMap(){
    $$("[data-tab]").forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===activeWorld)));
    const days=LESSONS.map((d,i)=>({d,i})).filter(x=>activeWorld==='all'||x.d.world===activeWorld);
    $("#dayGrid").innerHTML=days.map(({d,i})=>{const w=worldFor(d.world);return `<button class="day-card" data-day="${i}" style="--world:${w.color};--world-soft:${w.soft}"><span class="day-number">DAY ${String(i+1).padStart(2,'0')} • ${w.icon} ${w.name.toUpperCase()}</span><span class="date">${d.date}</span><strong>${d.topic}</strong><p>${d.subtitle}</p><span class="game-tag">▶ ${d.game.title}</span></button>`;}).join('');
    $$("[data-day]").forEach(b=>b.addEventListener('click',()=>openLesson(Number(b.dataset.day))));
  }
  function openMap(world='all'){activeWorld=world;renderMap();showScreen('#mapScreen');}

  function todayIndex(){const now=new Date();const mon=now.getUTCMonth()===10?'NOV':now.getUTCMonth()===11?'DEC':'';const target=`${mon} ${now.getUTCDate()}`;const i=LESSONS.findIndex(l=>l.date.includes(target));return i>=0?i:0;}
  function openLesson(i){lessonIndex=i;sectionIndex=0;applyWorld(currentLesson().world);renderLesson();showScreen('#lessonScreen');}

  const sectionTitles={bell:"Fire up your engineering brain.",mission:"Today’s mission has a reason.",vocab:"Add the words engineers use.",model:"Watch the evidence—not just the result.",game:"Run a fast simulation before the real build.",wedo:"Crew up and test the thinking.",youdo:"Build it. Break it. Learn from it.",cfu:"Show what the evidence means.",exit:"Log the learning before you leave."};
  sectionTitles.hardgame="Now prove the prototype can survive hard mode.";
  function lessonSections(lesson=currentLesson()){
    if(!lesson.hardGame)return LESSON_SECTIONS;
    const gameIndex=LESSON_SECTIONS.findIndex(section=>section.key==='game');
    return [...LESSON_SECTIONS.slice(0,gameIndex+1),{key:"hardgame",label:"Hard Maze",icon:"☠"},...LESSON_SECTIONS.slice(gameIndex+1)];
  }
  const escapeHTML=value=>String(value).replace(/[&<>]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[char]));
  function formatCSSForDisplay(source){
    return source.trim().split('}').map(rule=>{
      const open=rule.indexOf('{');
      if(open<0)return rule.trim();
      const selector=rule.slice(0,open).trim();
      const declarations=rule.slice(open+1).split(';').map(item=>item.trim()).filter(Boolean);
      return `${selector} {\n${declarations.map(item=>`  ${item.replace(/:\s*/,': ')};`).join('\n')}\n}`;
    }).filter(Boolean).join('\n\n');
  }
  function formatJavaScriptForDisplay(source){
    const lines=[];let current='',indent=0,quote='',escaped=false,parentheses=0;
    const flush=()=>{const text=current.trim().replace(/^}else/,'} else');if(text)lines.push(`${'  '.repeat(indent)}${text}`);current='';};
    for(let i=0;i<source.length;i++){
      const char=source[i];
      if(quote){current+=char;if(escaped){escaped=false;}else if(char==='\\'){escaped=true;}else if(char===quote){quote='';}continue;}
      if(char==="'"||char==='"'||char==='`'){quote=char;current+=char;continue;}
      if(char==='('){parentheses++;current+=char;continue;}
      if(char===')'){parentheses=Math.max(0,parentheses-1);current+=char;continue;}
      if(char==='{'){current=`${current.trimEnd()} {`;flush();indent++;continue;}
      if(char==='}'){flush();indent=Math.max(0,indent-1);current='}';continue;}
      if(char===';'){current+=';';if(parentheses===0)flush();continue;}
      if(/\s/.test(char)){if(current&&!current.endsWith(' '))current+=' ';continue;}
      current+=char;
    }
    flush();
    return lines.join('\n');
  }
  function formatMarkupForDisplay(source){return source.trim().replace(/>\s*</g,'>\n<');}
  function formatCodeForDisplay(source){
    const styleOpen=source.indexOf('<style>'),styleClose=source.indexOf('</style>');
    const scriptOpen=source.indexOf('<script>'),scriptClose=source.indexOf('</script>');
    if(styleOpen<0||styleClose<0||scriptOpen<0||scriptClose<0)return formatMarkupForDisplay(source);
    return [
      formatMarkupForDisplay(source.slice(0,styleOpen)),
      '<style>',
      formatCSSForDisplay(source.slice(styleOpen+7,styleClose)),
      '</style>',
      formatMarkupForDisplay(source.slice(styleClose+8,scriptOpen)),
      '<script>',
      formatJavaScriptForDisplay(source.slice(scriptOpen+8,scriptClose)),
      '</script>',
      formatMarkupForDisplay(source.slice(scriptClose+9))
    ].filter(Boolean).join('\n');
  }
  function codeBuildHTML(build){
    if(!build)return '';
    return `<section class="code-build-card" aria-labelledby="codeBuildTitle">
      <div class="code-build-heading">
        <span class="code-build-kicker">FROM PROTOTYPE → PLAYABLE CODE</span>
        <h3 id="codeBuildTitle">${build.title}</h3>
        <p>${build.intro}</p>
      </div>
      <div class="language-grid">${build.languages.map(language=>`<article class="language-card ${language.className}"><strong>${language.name}</strong><p>${language.role}</p></article>`).join('')}</div>
      <div class="code-build-columns">
        <div><h4>YOUR MISSION</h4><ol>${build.steps.map(step=>`<li>${step}</li>`).join('')}</ol></div>
        <div><h4>MAKE IT YOURS</h4><ul>${build.customize.map(item=>`<li>${item}</li>`).join('')}</ul></div>
      </div>
      <div class="code-build-actions">
        <a class="viewer-link" href="${build.toolUrl}" target="_blank" rel="noopener noreferrer">${build.toolName} ↗</a>
        <button class="copy-code-btn" type="button" data-copy-code>COPY STARTER CODE</button>
      </div>
      <details class="starter-code"><summary>View the complete starter code</summary><pre><code>${escapeHTML(build.starter)}</code></pre></details>
      <p class="playtest-callout"><strong>PARTNER PLAYTEST:</strong> Switch Chromebooks. The designer stays quiet while the partner plays. Record one success, one confusion, and one revision.</p>
    </section>`;
  }
  function codeDemoHTML(build){
    if(!build)return '';
    const examples=build.beginnerExamples||[
      {label:'1. HTML: BUILD IT',explain:'HTML creates something the player can see or click.',code:'<h1>My First Game</h1>\n<button id="play">PLAY</button>',className:'html'},
      {label:'2. CSS: STYLE IT',explain:'CSS changes how that piece looks.',code:'button {\n  background: purple;\n  color: white;\n}',className:'css'},
      {label:'3. JAVASCRIPT: MAKE IT RESPOND',explain:'JavaScript tells the browser what to do after a click.',code:"document.querySelector('#play').addEventListener('click', () => {\n  alert('The button works!');\n});",className:'js'}
    ];
    return `<section class="teacher-code-demo" aria-label="Teacher code demonstration">
      <details>
        <summary>⌄ OPEN TODAY’S CODE LESSON</summary>
        <div class="beginner-code-intro"><strong>START SMALL.</strong> Explain one box at a time. Students predict what it will do before you reveal the next box.</div>
        <div class="beginner-code-grid">${examples.map(example=>`<article class="beginner-example-card ${example.className}"><div><h4>${example.label}</h4><p>${example.explain}</p></div><pre><code>${escapeHTML(example.code)}</code></pre></article>`).join('')}</div>
        <details class="full-game-code">
          <summary>4. READY? OPEN TODAY’S COMPLETE CODE</summary>
          <div class="demo-code-toolbar">
            <div><strong>READ IT IN LAYERS</strong><span>HTML first • CSS second • JavaScript last</span></div>
            <button class="copy-code-btn" type="button" data-copy-code>COPY COMPLETE CODE</button>
          </div>
          <pre><code>${escapeHTML(formatCodeForDisplay(build.starter))}</code></pre>
        </details>
      </details>
    </section>`;
  }
  function sectionHTML(key,l){
    if(key==='bell')return `<div class="prompt-card"><p>${l.bell}</p><span class="sentence-stem">Write first. Then be ready to share the evidence behind your answer.</span></div>`;
    if(key==='mission')return `<div class="mission-card"><div><b>I CAN</b><p>${l.mission.replace(/^I can /i,'')}</p></div><div><b>WHY IT MATTERS</b><p>${l.purpose}</p></div></div>`;
    if(key==='vocab')return `<div class="vocab-grid">${l.vocab.map(([term,def])=>`<div class="vocab-card"><strong>${term}</strong><span>${def}</span></div>`).join('')}</div><div class="notebook-alt"><strong>Notebook move:</strong> Rephrase each definition in your own words and add one example or non-example.</div>`;
    if(key==='model')return `<div class="model-card"><ol>${l.model.map(x=>`<li>${x}</li>`).join('')}</ol><div class="say-line">TEACHER THINK-ALOUD: “${l.say}”</div></div>${codeDemoHTML(l.codeBuild)}`;
    if(key==='game')return '';
    if(key==='wedo')return `<div class="partner-strip"><div><strong>CLASS CHALLENGE</strong><p>${l.wedo}</p></div><div><strong>WATCH • TRY • EXPLAIN</strong><p>Watch one round. Try one decision. Explain what changed and why.</p></div></div>`;
    if(key==='youdo')return `<div class="task-card"><p>${l.youdo}</p><div class="notebook-alt"><strong>NO CHROMEBOOK? STILL REAL WORK.</strong><br>${l.lowTech}</div></div>${codeBuildHTML(l.codeBuild)}`;
    if(key==='cfu')return `<div class="cfu-card"><p><strong>${l.cfu.q}</strong></p><div class="response-buttons">${l.cfu.choices.map((c,i)=>`<button data-cfu="${i}">${c}</button>`).join('')}</div><div class="reveal" data-cfu-reveal hidden></div></div>`;
    if(key==='exit')return `<div class="exit-card"><p><strong>${l.exit}</strong></p><span class="sentence-stem">${l.stem}</span></div>`;
    return '';
  }
  function renderLesson(){
    const l=currentLesson(),sections=lessonSections(l),s=sections[sectionIndex],w=worldFor(l.world);applyWorld(l.world);
    $("#lessonDate").textContent=`DAY ${String(lessonIndex+1).padStart(2,'0')} • ${l.date} • ${w.name}`;$("#lessonTopic").textContent=l.topic;
    $("#progressTrack").innerHTML=sections.map((x,i)=>`<button class="progress-step ${i<sectionIndex?'complete':''} ${i===sectionIndex?'active':''}" data-section="${i}" aria-current="${i===sectionIndex?'step':'false'}"><span>${x.icon}</span>${x.label}</button>`).join('');
    $$("[data-section]").forEach(b=>b.addEventListener('click',()=>{sectionIndex=Number(b.dataset.section);renderLesson();}));
    $("#sectionLabel").textContent=`${s.icon} ${s.label.toUpperCase()}`;$("#lessonTitle").textContent=sectionTitles[s.key];$("#lessonContent").innerHTML=sectionHTML(s.key,l);
    const gameMount=$("#gameMount"),isGame=s.key==='game'||s.key==='hardgame';window.GameLabGames.reset();gameMount.hidden=!isGame;if(s.key==='game')window.GameLabGames.render(l.game,gameMount,gameApi);if(s.key==='hardgame')window.GameLabGames.render(l.hardGame,gameMount,gameApi);
    $("#prevSectionBtn").disabled=sectionIndex===0;$("#nextSectionBtn").textContent=sectionIndex===sections.length-1?'COMPLETE DAY ✦':'NEXT →';$("#sectionCount").textContent=`${sectionIndex+1} / ${sections.length}`;
    $("#lessonStage").className=`lesson-stage section-${s.key}`;renderTeacher();wireCFU(l);wireCodeBuild(l);announce(`${s.label}: ${sectionTitles[s.key]}`);
  }
  function wireCFU(l){
    $$("[data-cfu]").forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.cfu),reveal=$("[data-cfu-reveal]");reveal.hidden=false;if(i===l.cfu.correct){reveal.textContent=`Yes. ${l.cfu.explain}`;sound('success');celebrate();}else{reveal.textContent='Not yet. Point to a word in the question that your choice does not fully address, then try again.';sound('error');}}));
  }
  function wireCodeBuild(l){
    const button=$("[data-copy-code]");
    if(!button||!l.codeBuild)return;
    button.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(l.codeBuild.starter);
        button.textContent='COPIED! PASTE IT INTO THE VIEWER';
        sound('success');announce('Starter game code copied.');
      }catch(error){
        const code=button.closest('.full-game-code,.code-build-card')?.querySelector('code');
        if(!code)return;
        const range=document.createRange();range.selectNode(code);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        button.textContent='CODE SELECTED — PRESS CTRL + C';
        announce('Starter code selected. Press Control C to copy.');
      }
    });
  }
  function nextSection(){const sections=lessonSections();if(sectionIndex<sections.length-1){sectionIndex++;renderLesson();window.scrollTo({top:0,behavior:settings.reducedMotion?'auto':'smooth'});}else{celebrate();sound('success');openMap(currentLesson().world);}}
  function prevSection(){if(sectionIndex>0){sectionIndex--;renderLesson();}}

  function renderTeacher(){
    const l=currentLesson();$("#teacherContent").innerHTML=`<div class="teacher-section standards-panel"><h3>Board-ready</h3><p><strong>EQ:</strong> How do engineers use science, creativity, and evidence to solve real problems?</p><p><strong>I CAN:</strong> ${l.mission.replace(/^I can /i,'')}</p><p><strong>STANDARDS:</strong> MS-ETS1-1–4 • 8.2.8.ED.1–7</p></div><div class="teacher-section"><h3>Today at a glance</h3><p><strong>${l.date}: ${l.topic}</strong></p><p>${l.purpose}</p></div><div class="teacher-section"><h3>Materials</h3><p>${l.materials}</p></div><div class="teacher-section"><h3>Teacher move</h3><p>${l.teacher}</p></div><div class="teacher-section"><h3>Listen and look for</h3><p>${l.lookFor}</p></div><div class="teacher-section"><h3>Accessible fallback</h3><p>${l.lowTech}</p></div>`;
  }
  function openDrawer(id){closeDrawers();const d=$(id);d.classList.add('open');d.setAttribute('aria-hidden','false');$("#drawerScrim").hidden=false;setTimeout(()=>d.querySelector('button').focus(),30);}
  function closeDrawers(){$$('.drawer').forEach(d=>{d.classList.remove('open');d.setAttribute('aria-hidden','true');});$("#drawerScrim").hidden=true;}

  function applySettings(){
    document.body.classList.toggle('large-text',settings.largeText);document.body.classList.toggle('high-contrast',settings.highContrast);document.body.classList.toggle('reduced-motion',settings.reducedMotion);
    $$('.toggle-control').forEach(b=>b.setAttribute('aria-pressed',String(settings[b.dataset.setting])));updateConstructionSoundButton();localStorage.setItem('gameLabSettings',JSON.stringify(settings));
  }
  function toggleSetting(key){settings[key]=!settings[key];if(key==='sound'&&!settings.sound)stopConstructionAmbience();applySettings();sound('click');}
  function togglePresentation(){document.body.classList.toggle('presentation');if(document.body.classList.contains('presentation')){document.documentElement.requestFullscreen?.().catch(()=>{});}else if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});}}

  function formatTime(sec){return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}
  function renderTimer(){$("#timerDisplay").textContent=formatTime(timerSeconds);$("#timerBtn").textContent=`◷ ${formatTime(timerSeconds)}`;}
  function openTimer(){$("#timerOverlay").hidden=false;renderTimer();$("#timerStartBtn").focus();}
  function closeTimer(){$("#timerOverlay").hidden=true;}
  function startTimer(){if(timerHandle)return;$("#timerTitle").textContent='Time to make something happen.';$("#timerDisplay").classList.remove('timer-done');$("#timerStartBtn").textContent='PAUSE';timerHandle=setInterval(()=>{timerSeconds--;renderTimer();if(timerSeconds<=0){clearInterval(timerHandle);timerHandle=null;$("#timerStartBtn").textContent='START';$("#timerTitle").textContent="TIME’S UP — TOOLS DOWN!";$("#timerDisplay").classList.add('timer-done');sound('timer');celebrate('timer');announce('Time is up. Tools down.');}},1000);}
  function pauseTimer(){clearInterval(timerHandle);timerHandle=null;$("#timerStartBtn").textContent='START';}
  function resetTimer(){pauseTimer();timerSeconds=timerInitial;$("#timerTitle").textContent='Time to make something happen.';$("#timerDisplay").classList.remove('timer-done');renderTimer();}

  function bind(){
    $("#homeBtn").addEventListener('click',()=>showScreen('#homeScreen'));$("#enterLabBtn").addEventListener('click',()=>openMap('all'));$("#todayBtn").addEventListener('click',()=>openLesson(todayIndex()));$("#siteSoundBtn").addEventListener('click',toggleConstructionAmbience);$("#mapHomeBtn").addEventListener('click',()=>showScreen('#homeScreen'));$("#backToMapBtn").addEventListener('click',()=>openMap(currentLesson().world));
    $("#nextSectionBtn").addEventListener('click',nextSection);$("#prevSectionBtn").addEventListener('click',prevSection);$("#resetGameBtn").addEventListener('click',()=>{const key=lessonSections()[sectionIndex].key;if(key==='game')window.GameLabGames.render(currentLesson().game,$("#gameMount"),gameApi);if(key==='hardgame')window.GameLabGames.render(currentLesson().hardGame,$("#gameMount"),gameApi);});
    $("#teacherBtn").addEventListener('click',()=>openDrawer('#teacherDrawer'));$("#accessBtn").addEventListener('click',()=>openDrawer('#accessDrawer'));$("#presentBtn").addEventListener('click',togglePresentation);$("#drawerScrim").addEventListener('click',closeDrawers);$$('.close-drawer').forEach(b=>b.addEventListener('click',closeDrawers));$$('.toggle-control').forEach(b=>b.addEventListener('click',()=>toggleSetting(b.dataset.setting)));
    $("#timerBtn").addEventListener('click',openTimer);$("#timerCloseBtn").addEventListener('click',closeTimer);$("#timerStartBtn").addEventListener('click',()=>timerHandle?pauseTimer():startTimer());$("#timerResetBtn").addEventListener('click',resetTimer);$$('[data-minutes]').forEach(b=>b.addEventListener('click',()=>{timerInitial=timerSeconds=Number(b.dataset.minutes)*60;resetTimer();}));
    document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key==='Escape'){closeDrawers();closeTimer();}else if(e.key==='ArrowRight'&&$('#lessonScreen').classList.contains('active'))nextSection();else if(e.key==='ArrowLeft'&&$('#lessonScreen').classList.contains('active'))prevSection();else if(e.key.toLowerCase()==='t')openDrawer('#teacherDrawer');else if(e.key.toLowerCase()==='a')openDrawer('#accessDrawer');else if(e.key.toLowerCase()==='f')togglePresentation();else if(e.key.toLowerCase()==='r'){const key=lessonSections()[sectionIndex].key;if(key==='game')window.GameLabGames.render(currentLesson().game,$("#gameMount"),gameApi);if(key==='hardgame')window.GameLabGames.render(currentLesson().hardGame,$("#gameMount"),gameApi);}});
    document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('presentation');});
    window.addEventListener('beforeunload',stopConstructionAmbience);
  }
  window.GameLabCode={formatCodeForDisplay,codeDemoHTML};
  function init(){renderWorldPreview();renderWorldTabs();renderMap();applySettings();applyWorld('arcade');renderTeacher();bind();renderTimer();}
  document.addEventListener('DOMContentLoaded',init);
})();

