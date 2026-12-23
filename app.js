(function(){
  const {WORLDS,LESSONS,LESSON_SECTIONS}=window.GameLabData;
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  let lessonIndex=0,sectionIndex=0,activeWorld="all",audioCtx=null;
  let constructionAudio=null,constructionTimer=null,activeSoundWorld="battle";
  let timerSeconds=180,timerInitial=180,timerHandle=null;
  const settings=Object.assign({largeText:false,highContrast:false,reducedMotion:false,sound:true},JSON.parse(localStorage.getItem("gameLabSettings")||"{}"));

  const worldFor=id=>WORLDS.find(w=>w.id===id);
  const currentLesson=()=>LESSONS[lessonIndex];
  const announce=text=>{$("#liveRegion").textContent="";setTimeout(()=>$("#liveRegion").textContent=text,20);};
  const fieldSoundProfiles={
    spark:{base:92,wave:"sine",gain:.025,filter:420},forces:{base:48,wave:"square",gain:.038,filter:145},bridges:{base:72,wave:"sine",gain:.022,filter:230},battle:{base:58,wave:"sawtooth",gain:.055,filter:180},invent:{base:110,wave:"triangle",gain:.022,filter:520},prototype:{base:84,wave:"sine",gain:.02,filter:680},expo:{base:43,wave:"sawtooth",gain:.04,filter:150}
  };

  function sound(kind="click"){
    if(!settings.sound)return;
    try{
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
      const profiles={click:{notes:[220,330],type:"triangle",gap:.045,length:.09,gain:.035},success:{notes:[392,523,659],type:"sine",gap:.1,length:.24,gain:.055},error:{notes:[196,147],type:"sawtooth",gap:.12,length:.16,gain:.035},timer:{notes:[392,523,659,784],type:"triangle",gap:.16,length:.38,gain:.075}};
      const profile=profiles[kind]||profiles.click;
      profile.notes.forEach((freq,i)=>{const start=audioCtx.currentTime+i*profile.gap,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=profile.type;o.frequency.setValueAtTime(freq,start);if(kind==="timer")o.frequency.linearRampToValueAtTime(freq*1.04,start+profile.length);g.gain.setValueAtTime(profile.gain,start);g.gain.exponentialRampToValueAtTime(.001,start+profile.length);o.connect(g);g.connect(audioCtx.destination);o.start(start);o.stop(start+profile.length);});
    }catch(e){}
  }
  function constructionTone({frequency=220,length=.12,gain=.03,type='square',delay=0,slide=null}={}){
    if(!audioCtx||!constructionAudio?.master)return;
    const start=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type;o.frequency.setValueAtTime(frequency,start);if(slide)o.frequency.exponentialRampToValueAtTime(slide,start+length);
    g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(gain,start+.015);g.gain.exponentialRampToValueAtTime(.001,start+length);
    o.connect(g);g.connect(constructionAudio.master);o.start(start);o.stop(start+length+.03);
  }
  function fieldNoise({length=.2,gain=.018,frequency=500,delay=0}={}){
    if(!audioCtx||!constructionAudio?.master)return;
    const frames=Math.max(1,Math.floor(audioCtx.sampleRate*length)),buffer=audioCtx.createBuffer(1,frames,audioCtx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<frames;i++)data[i]=(Math.random()*2-1)*(1-i/frames);
    const source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),level=audioCtx.createGain(),start=audioCtx.currentTime+delay;
    source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;level.gain.value=gain;source.connect(filter);filter.connect(level);level.connect(constructionAudio.master);source.start(start);
  }
  function scheduleConstructionSounds(){
    if(!constructionAudio)return;
    const field=constructionAudio.world;
    const knock=(delay=0)=>{fieldNoise({length:.09,gain:.13,frequency:1800,delay});constructionTone({frequency:150,length:.08,gain:.09,type:'triangle',delay,slide:65});};
    const motor=(delay=0)=>{constructionTone({frequency:85,length:.8,gain:.045,type:'sawtooth',delay,slide:170});fieldNoise({length:.8,gain:.065,frequency:380,delay});};
    if(field==='battle'){knock();knock(.23);knock(.48);if(Math.random()>.5)motor(.7);}
    else if(field==='forces'){motor();knock(.85);knock(1.1);}
    else if(field==='bridges'){fieldNoise({length:1.8,gain:.10,frequency:420});fieldNoise({length:1.2,gain:.06,frequency:950,delay:.2});motor(.4);}
    else if(field==='invent'){fieldNoise({length:.4,gain:.09,frequency:2600});knock(.5);motor(.8);}
    else if(field==='prototype'){fieldNoise({length:.65,gain:.07,frequency:1200});constructionTone({frequency:900,length:.12,gain:.07,type:'sine',delay:.6});}
    else if(field==='expo'){fieldNoise({length:2,gain:.12,frequency:180});constructionTone({frequency:65,length:1.5,gain:.05,type:'sawtooth',slide:110});}
    else{motor();constructionTone({frequency:700,length:.12,gain:.06,type:'sine',delay:.9});}
    constructionTimer=setTimeout(scheduleConstructionSounds,2400+Math.random()*1700);
  }
  function updateConstructionSoundButton(){
    const world=worldFor(activeSoundWorld)||WORLDS[3],playing=Boolean(constructionAudio),status=$("#siteSoundStatus");
    [["#siteSoundBtn",'ENGINEERING SOUNDS'],["#lessonSoundBtn",'WEEK SOUNDS']].forEach(([selector,fallback])=>{const button=$(selector);if(!button)return;button.setAttribute('aria-pressed',String(playing));button.disabled=!settings.sound;button.innerHTML=playing?`<span aria-hidden="true">■</span> STOP ${world.soundName}`:`<span aria-hidden="true">▶</span> ${world.soundName||fallback}`;});
    if(status)status.textContent=!settings.sound?'Sound is off in Access Controls.':playing?`Playing ${world.soundName.toLowerCase()}: ${world.soundDetail}.`:`Optional ${world.soundName.toLowerCase()} soundscape: ${world.soundDetail}.`;
  }
  const recordedSounds={home:['homepage'],spark:['aircraft'],forces:['industrial','Industrial'],bridges:['cars_passing','homepage'],battle:['jackhammers','power_tools','homepage'],invent:['power_tools'],prototype:['labs','prototype'],expo:['rocket']};
  async function startConstructionAmbience(worldId=activeSoundWorld){
    if(constructionAudio||!settings.sound)return;
    const key=worldId==='home'||($('#homeScreen')?.classList.contains('active')&&worldId===activeSoundWorld)?'home':worldId;
    const names=recordedSounds[key]||recordedSounds.home;
    const audio=new Audio();audio.loop=true;audio.volume=.45;
    const session={audio,world:key};constructionAudio=session;
    const paths=[...names,...(names.includes('homepage')?[]:['homepage'])].flatMap(n=>['mp3','wav','flac','aiff','aif'].map(ext=>'sounds/'+n+'.'+ext));
    for(const path of paths){
      if(constructionAudio!==session)return;
      audio.src=path;
      try{await audio.play();if(constructionAudio!==session){audio.pause();return;}updateConstructionSoundButton();announce('Recorded engineering ambience playing.');return;}catch(error){if(error.name==='NotAllowedError')break;}
    }
    if(constructionAudio===session){stopConstructionAmbience();announce('Recorded sound unavailable. Check the sounds folder or click the sound button again.');}
  }
  function stopConstructionAmbience(){
    if(constructionTimer){clearTimeout(constructionTimer);constructionTimer=null;}
    if(constructionAudio){constructionAudio.audio?.pause();constructionAudio=null;}
    updateConstructionSoundButton();
  }
  async function toggleConstructionAmbience(){if(constructionAudio){const label=worldFor(activeSoundWorld)?.soundName||'Engineering';stopConstructionAmbience();announce(`${label} soundscape stopped.`);}else await startConstructionAmbience();}
  function celebrate(mode="regular"){
    if(settings.reducedMotion)return;const layer=$("#confettiLayer"),timerFinish=mode==="timer",colors=timerFinish?["#ffd400","#171717","#ff7a00","#fffdf2","#43c7e5"]:["#ff6a00","#ffd400","#43c7e5","#f5a000","#9dde45"],count=timerFinish?110:40;
    for(let i=0;i<count;i++){const p=document.createElement("i");p.className=`confetti${timerFinish?' timer-confetti':''}`;p.style.setProperty("--x",`${Math.random()*100}%`);p.style.setProperty("--c",colors[i%colors.length]);p.style.setProperty("--r",`${Math.random()*180-90}deg`);p.style.animationDelay=`${Math.random()*(timerFinish?.8:.45)}s`;layer.appendChild(p);setTimeout(()=>p.remove(),timerFinish?3600:2200);}
  }
  const gameApi={sound,celebrate,announce};

  function showScreen(id){if(id!=='#lessonScreen')window.GameLabGames.reset();$$('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');if(constructionAudio){const key=id==='#homeScreen'?'home':activeSoundWorld;if(constructionAudio.world!==key){stopConstructionAmbience();startConstructionAmbience(key);}}window.scrollTo({top:0,behavior:settings.reducedMotion?'auto':'smooth'});}
  function fieldSceneHTML(w,compact=false){
    if(!w)return '<div class="field-scene-copy"><span>SEVEN ENGINEERING ZONES</span><strong>Pick a field. Enter its world.</strong><small>Choose your next adventure below.</small></div><div class="zone-sign">BUILD • TEST • REDESIGN</div>';
    const scenes={
      spark:['#a9efff','#77dba0','<path d="M0 145H360V180H0Z" fill="#77dba0"/><g fill="#ffb733"><rect x="20" y="65" width="65" height="80"/><rect x="100" y="40" width="75" height="105"/><rect x="190" y="80" width="65" height="65"/></g><g fill="#fff"><path d="M30 80H75V95H30ZM110 55H165V70H110ZM200 95H245V110H200Z"/></g><g class="cart-float"><path d="M260 35L335 55L260 75L275 55Z" fill="#ff6d88"/></g>','CAREER CITY'],
      forces:['#e0d4ff','#a99cff','<rect x="12" y="110" width="336" height="42" rx="10" fill="#45445c"/><path class="cart-flow" d="M20 131H340" stroke="#fff" stroke-dasharray="15 12"/><g class="cart-spin" style="transform-origin:90px 70px"><circle cx="90" cy="70" r="40" fill="#ffb733" stroke-dasharray="10 5" stroke-width="9"/><circle cx="90" cy="70" r="14" fill="#fff"/></g><g class="cart-spin" style="transform-origin:160px 80px;animation-direction:reverse"><circle cx="160" cy="80" r="28" fill="#76d8ef" stroke-dasharray="8 4" stroke-width="8"/><circle cx="160" cy="80" r="9" fill="#fff"/></g><g class="cart-press"><rect x="235" y="15" width="50" height="65" fill="#ff8051"/><path d="M260 80V110" stroke-width="12"/></g>','FORCE FACTORY'],
      bridges:['#9de4ff','#37b9dc','<path d="M0 120H360V180H0Z" fill="#37b9dc"/><path class="cart-flow" d="M0 150H360M0 165H360" stroke="#fff" stroke-dasharray="22 12"/><path d="M0 110H360" stroke-width="16"/><path d="M65 130V35H80V130M280 130V35H295V130" fill="#ffb733"/><path d="M0 110Q40 80 72 35Q180 165 288 35Q320 80 360 110" fill="none"/><g class="cart-drive"><rect x="0" y="88" width="35" height="15" rx="4" fill="#ff7755"/><circle cx="8" cy="105" r="5"/><circle cx="27" cy="105" r="5"/></g>','BRIDGE WATERFRONT'],
      battle:['#ffe9a0','#e5a451','<path d="M0 145H360V180H0Z" fill="#e5a451"/><path d="M35 145V20H260L35 45M35 20L55 145M35 45L55 70L35 95L55 120" fill="none" stroke="#d77900" stroke-width="6"/><g class="cart-press"><path d="M230 25V75"/><rect x="210" y="75" width="40" height="24" fill="#ff9a28"/></g><path d="M90 145L160 95L230 145Z" fill="#ffb733"/><rect x="260" y="120" width="65" height="25" rx="5" fill="#ffd400"/><circle cx="275" cy="148" r="10"/><circle cx="310" cy="148" r="10"/>','CONSTRUCTION SITE'],
      invent:['#ffd6ed','#ffb9d8','<rect x="20" y="20" width="150" height="110" rx="5" fill="#fff"/><path d="M40 45H150M40 65H110M40 85H140" stroke="#e23d8f"/><path d="M0 145H360" stroke-width="14"/><g class="cart-float"><path d="M220 50Q180 5 260 5Q310 25 270 65L265 85H235L230 65Z" fill="#ffd400"/><path d="M235 90H265M240 100H260"/></g><rect x="180" y="115" width="90" height="30" fill="#a9eaff"/>','INVENTION GARAGE'],
      prototype:['#c5f7ed','#7ed8d0','<rect x="20" y="25" width="120" height="100" rx="8" fill="#fff"/><path d="M30 80H50L65 45L80 100L95 65H130" stroke="#e23d8f" fill="none"/><path d="M0 145H360" stroke-width="12"/><path d="M190 25H230V75L260 130H160L190 75Z" fill="#fff"/><path d="M180 95H240L260 130H160Z" fill="#6bd9b7"/><g class="cart-float" fill="#fff"><circle cx="200" cy="100" r="7"/><circle cx="220" cy="80" r="5"/></g>','PROTOTYPE LAB'],
      expo:['#d8d0ff','#a69ad8','<circle cx="300" cy="40" r="25" fill="#ffdc55"/><path d="M0 150H360V180H0Z" fill="#a69ad8"/><g class="cart-float"><path d="M180 15Q140 55 155 115H205Q220 55 180 15Z" fill="#fff"/><circle cx="180" cy="60" r="14" fill="#76d8ef"/><path d="M155 90L135 125H155M205 90L225 125H205" fill="#ff7755"/><path d="M165 118L180 150L195 118" fill="#ffb733"/></g><path d="M30 150V85H50V150M310 150V85H330V150" fill="#ffb733"/>','LAUNCH EXPO']
    };
    const scenery = {
spark:['#b5edff','#78c879','ENGINEERING CITY','AIRFIELD','<path d="M0 132H360V180H0Z" fill="#77bd70"/><path d="M0 158H360" stroke="#51566a" stroke-width="30"/><path d="M0 158H360" stroke="#fff" stroke-dasharray="14 12"/><g fill="#f7bc4b"><path d="M18 130V65H75V130M85 130V40H145V130M155 130V80H205V130"/></g><g fill="#eaf9ff">'+Array.from({length:12},(_,i)=>'<rect x="'+(26+(i%3)*15+Math.floor(i/6)*67)+'" y="'+(76+Math.floor(i%6/3)*22)+'" width="10" height="13"/>').join('')+'</g><g class="zone-aircraft"><path d="M220 60L285 65L310 55L315 65L285 78L220 74L205 85L197 80L205 67L197 55L205 50Z" fill="#fff"/><path d="M250 65L235 42L245 40L270 65M250 74L235 94L245 96L270 74" fill="#ff8051"/></g>'],
forces:['#d9d3f7','#777b91','MACHINE WORKS','ASSEMBLY LINE','<path d="M0 0H360V180H0Z" fill="#d9d3f7"/><path d="M0 25H360M0 40H360" stroke="#777b91" stroke-width="6"/><path d="M25 40V130M335 40V130" stroke="#777b91" stroke-width="9"/><rect x="10" y="125" width="340" height="28" rx="9" fill="#4a5061"/>'+Array.from({length:12},(_,i)=>'<circle cx="'+(23+i*28)+'" cy="139" r="8" fill="#aab1c3"/>').join('')+'<g class="zone-moving"><rect x="15" y="104" width="28" height="20" fill="#ffb733"/><rect x="60" y="104" width="28" height="20" fill="#70d8e8"/></g><g class="cart-spin" style="transform-origin:115px 79px"><circle cx="115" cy="79" r="34" fill="#ffb733" stroke-dasharray="8 4" stroke-width="10"/><circle cx="115" cy="79" r="12" fill="#fff"/></g><g class="cart-press"><rect x="225" y="42" width="55" height="40" fill="#ff8051"/><path d="M252 82V110" stroke-width="12"/></g>'],
bridges:['#a5e8ff','#30a7d1','RIVER CROSSING','LOAD TEST','<path d="M0 115H360V180H0Z" fill="#30a7d1"/><path class="cart-flow" d="M0 150H360M0 166H360" stroke="#d9faff" stroke-dasharray="18 10"/><path d="M0 112H360" stroke-width="18"/><path d="M65 155V35H78V155M280 155V35H293V155" fill="#ffb733"/><path d="M0 112Q40 75 72 35Q180 175 286 35Q320 75 360 112" fill="none"/>'+[90,115,140,165,190,215,240,265].map((v,i)=>'<path d="M'+v+' '+(56+Math.min(i,7-i)*13)+'V112" stroke-width="2"/>').join('')+'<g class="zone-moving"><rect x="5" y="91" width="40" height="14" fill="#ffd400"/><path d="M45 105V91H55L62 105Z" fill="#fff"/><circle cx="15" cy="108" r="5"/><circle cx="50" cy="108" r="5"/></g>'],
battle:['#ffe6a0','#d6a363','BUILD SITE','CRANE CREW','<path d="M0 140H360V180H0Z" fill="#d6a363"/><path d="M25 140V22H255L25 48M25 22L45 140M25 48L45 70L25 92L45 115" fill="none" stroke="#d77900" stroke-width="7"/><g class="cart-press"><path d="M225 25V75"/><rect x="205" y="75" width="40" height="23" fill="#ff9a28"/></g><path d="M85 140L145 95L205 140Z" fill="#e7b45e"/><g fill="#c78346">'+Array.from({length:6},(_,i)=>'<rect x="'+(100+i%3*23)+'" y="'+(125-Math.floor(i/3)*15)+'" width="22" height="14"/>').join('')+'</g><g fill="#ffd400"><path d="M260 140V108H288V120H325V140Z"/><circle cx="272" cy="145" r="10" fill="#444"/><circle cx="312" cy="145" r="10" fill="#444"/></g><g class="zone-sparks" fill="#fff"><path d="M185 95L190 75L195 95L210 90L200 105Z"/></g>'],
invent:['#ffdaeb','#d78bb4','MAKER GARAGE','PRINT STATION','<path d="M0 135H360V180H0Z" fill="#d78bb4"/><rect x="15" y="18" width="120" height="80" rx="4" fill="#fff"/><path d="M30 40H120M30 55H100M30 70H115" stroke="#b64b86"/><path d="M10 135H350" stroke="#775044" stroke-width="13"/><rect x="170" y="35" width="150" height="100" rx="8" fill="#b8e8ef"/><rect x="182" y="48" width="126" height="75" fill="#fff"/><path d="M190 60H300" stroke="#555" stroke-width="5"/><g class="cart-press"><rect x="235" y="58" width="22" height="20" fill="#ff8051"/><path d="M246 78V90"/></g><g class="zone-sparks"><path d="M218 120V102H275V120Z" fill="#ffb733"/></g><path d="M40 125L70 100M85 125L110 105" stroke="#555" stroke-width="7"/>'],
prototype:['#c7f5e8','#75c8bb','TEST LAB','SAMPLE STATION','<path d="M0 140H360V180H0Z" fill="#75c8bb"/><rect x="15" y="20" width="125" height="90" rx="8" fill="#fff"/><path d="M25 70H45L60 40L80 90L95 60H130" fill="none" stroke="#e23d8f"/><path d="M0 140H360" stroke-width="12"/><path d="M180 25H220V75L250 130H150L180 75Z" fill="#fff"/><path d="M165 100H235L250 130H150Z" fill="#6bd9b7"/><g class="zone-sparks" fill="#fff"><circle cx="195" cy="100" r="6"/><circle cx="215" cy="85" r="5"/><circle cx="200" cy="65" r="4"/></g><rect x="275" y="35" width="65" height="95" rx="6" fill="#fff"/><path d="M285 75H330M285 90H330M285 105H330" stroke="#59aeb8"/>'],
expo:['#bcb5f2','#8a86c5','SPACEPORT','LAUNCH PAD','<path d="M0 150H360V180H0Z" fill="#8a86c5"/><g fill="#fff" stroke="none">'+Array.from({length:18},(_,i)=>'<circle cx="'+(i*67%350+5)+'" cy="'+(i*31%100+5)+'" r="2"/>').join('')+'</g><path d="M60 150V25H110V150M60 25L110 50L60 75L110 100L60 125" fill="none" stroke="#555" stroke-width="5"/><path d="M110 70H165" stroke="#555" stroke-width="8"/><g class="cart-float"><path d="M180 12Q145 45 155 115H205Q215 45 180 12Z" fill="#fff"/><circle cx="180" cy="60" r="14" fill="#76d8ef"/><path d="M155 90L135 125H155M205 90L225 125H205" fill="#ff7755"/><path d="M165 118L180 150L195 118" fill="#ffb733"/></g><g class="zone-sparks" fill="#fff"><ellipse cx="150" cy="155" rx="35" ry="12"/><ellipse cx="210" cy="155" rx="35" ry="12"/></g>']
    };
    const s=scenery[w.id]||scenery.spark;
    const actions={spark:['FLY TEST PLANE','Flight test complete'],forces:['START PRODUCTION','Production cycle complete'],bridges:['SEND TEST TRUCK','Load test complete'],battle:['LIFT MATERIALS','Lift complete'],invent:['PRINT PROTOTYPE','Prototype printed'],prototype:['RUN MATERIAL TEST','Sample tested'],expo:['LAUNCH ROCKET','Launch complete']};
    const act=actions[w.id]||actions.spark;
    return `<div class="field-scene-copy"><span>${w.dates} • ${w.field}</span><strong>${w.name}</strong><small>${w.tagline}</small><div class="zone-sign">FIELD CREW • ${s[2]}</div><div class="zone-mission-note">OPERATOR ASSIGNMENT <b>${s[3]}</b></div></div><div class="cartoon-field interactive-zone" data-zone="${w.id}"><div class="zone-marquee"><i></i> ${s[2]} <span>● READY</span></div><svg viewBox="0 0 360 180" stroke="#24243b" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><rect width="360" height="180" fill="${s[0]}" stroke="none"/>${s[4]}</svg><div class="zone-controls"><button type="button" data-zone-action="${act[1]}">${act[0]} ▶</button><output aria-live="polite">Awaiting operator</output></div></div>`;
  }
  document.addEventListener('click',e=>{const btn=e.target.closest('[data-zone-action]');if(!btn)return;const zone=btn.closest('.interactive-zone');if(zone.classList.contains('running'))return;zone.classList.add('running');btn.disabled=true;const out=zone.querySelector('output');out.textContent='Operation in progress…';if(constructionAudio){try{fieldNoise({length:.7,gain:.12,frequency:500});}catch(err){}}setTimeout(()=>{zone.classList.remove('running');btn.disabled=false;out.textContent=btn.dataset.zoneAction;},2600);});
  function renderFieldScenes(w){const mapScene=$("#mapFieldScene"),lessonScene=$("#lessonFieldScene");if(mapScene)mapScene.innerHTML=fieldSceneHTML(w);if(lessonScene&&w)lessonScene.innerHTML=fieldSceneHTML(w,true);}
  function applyWorld(id){
    const w=worldFor(id)||WORLDS[0],wasPlaying=Boolean(constructionAudio),changed=activeSoundWorld!==w.id;
    document.documentElement.style.setProperty('--world',w.color);document.documentElement.style.setProperty('--world-soft',w.soft);document.body.dataset.field=w.id;activeSoundWorld=w.id;renderFieldScenes(w);
    if(changed&&wasPlaying){stopConstructionAmbience();startConstructionAmbience(w.id);}else updateConstructionSoundButton();
  }

  function renderWorldPreview(){
    $("#worldPreview").innerHTML=WORLDS.map((w,i)=>`<button class="world-chip field-chip-${w.id}" data-world="${w.id}" style="--chip:${w.soft}"><span class="world-number">ZONE ${String(i+1).padStart(2,'0')} • ${w.dates}</span><span class="world-icon">${w.icon}</span><strong>${w.name}</strong><em>${w.field}</em><small>${w.tagline}</small></button>`).join('');
    $$("[data-world]").forEach(b=>b.addEventListener('click',()=>openMap(b.dataset.world)));
  }
  function renderWorldTabs(){
    $("#worldTabs").innerHTML=`<button class="world-tab" data-tab="all" role="tab">ALL DAYS</button>`+WORLDS.map(w=>`<button class="world-tab" data-tab="${w.id}" role="tab">${w.icon} ${w.name}</button>`).join('');
    $$("[data-tab]").forEach(b=>b.addEventListener('click',()=>{activeWorld=b.dataset.tab;if(activeWorld!=='all')applyWorld(activeWorld);else{document.body.dataset.field='all';renderFieldScenes(null);}renderMap();}));
  }
  function renderMap(){
    $$("[data-tab]").forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===activeWorld)));
    renderFieldScenes(activeWorld==='all'?null:worldFor(activeWorld));
    const days=LESSONS.map((d,i)=>({d,i})).filter(x=>activeWorld==='all'||x.d.world===activeWorld);
    $("#dayGrid").innerHTML=days.map(({d,i})=>{const w=worldFor(d.world);return `<button class="day-card" data-day="${i}" style="--world:${w.color};--world-soft:${w.soft}"><span class="day-number">DAY ${String(i+1).padStart(2,'0')} • ${w.icon} ${w.name.toUpperCase()}</span><span class="date">${d.date}</span><strong>${d.topic}</strong><p>${d.subtitle}</p><span class="game-tag">▶ ${d.game.title}</span></button>`;}).join('');
    $$("[data-day]").forEach(b=>b.addEventListener('click',()=>openLesson(Number(b.dataset.day))));
  }
  function openMap(world='all'){activeWorld=world;if(world!=='all')applyWorld(world);else{document.body.dataset.field='all';renderFieldScenes(null);}renderMap();showScreen('#mapScreen');}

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
    $("#lessonStage").className=`lesson-stage section-${s.key}`;$("#lessonStage").dataset.mission=`${w.field} / DAY ${String(lessonIndex+1).padStart(2,"0")} / PHASE ${sectionIndex+1}`;renderTeacher();wireCFU(l);wireCodeBuild(l);announce(`${s.label}: ${sectionTitles[s.key]}`);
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
    document.addEventListener('click',e=>{if(!settings.sound||constructionAudio||!e.target.closest('#enterLabBtn,#todayBtn,[data-world],[data-tab]'))return;startConstructionAmbience();});
    $("#homeBtn").addEventListener('click',()=>{applyWorld('battle');showScreen('#homeScreen');});$("#enterLabBtn").addEventListener('click',()=>openMap('all'));$("#todayBtn").addEventListener('click',()=>openLesson(todayIndex()));$("#siteSoundBtn").addEventListener('click',toggleConstructionAmbience);$("#lessonSoundBtn").addEventListener('click',toggleConstructionAmbience);$("#mapHomeBtn").addEventListener('click',()=>{applyWorld('battle');showScreen('#homeScreen');});$("#backToMapBtn").addEventListener('click',()=>openMap(currentLesson().world));
    $("#nextSectionBtn").addEventListener('click',nextSection);$("#prevSectionBtn").addEventListener('click',prevSection);$("#resetGameBtn").addEventListener('click',()=>{const key=lessonSections()[sectionIndex].key;if(key==='game')window.GameLabGames.render(currentLesson().game,$("#gameMount"),gameApi);if(key==='hardgame')window.GameLabGames.render(currentLesson().hardGame,$("#gameMount"),gameApi);});
    $("#teacherBtn").addEventListener('click',()=>openDrawer('#teacherDrawer'));$("#accessBtn").addEventListener('click',()=>openDrawer('#accessDrawer'));$("#presentBtn").addEventListener('click',togglePresentation);$("#drawerScrim").addEventListener('click',closeDrawers);$$('.close-drawer').forEach(b=>b.addEventListener('click',closeDrawers));$$('.toggle-control').forEach(b=>b.addEventListener('click',()=>toggleSetting(b.dataset.setting)));
    $("#timerBtn").addEventListener('click',openTimer);$("#timerCloseBtn").addEventListener('click',closeTimer);$("#timerStartBtn").addEventListener('click',()=>timerHandle?pauseTimer():startTimer());$("#timerResetBtn").addEventListener('click',resetTimer);$$('[data-minutes]').forEach(b=>b.addEventListener('click',()=>{timerInitial=timerSeconds=Number(b.dataset.minutes)*60;resetTimer();}));
    document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key==='Escape'){closeDrawers();closeTimer();}else if(e.key==='ArrowRight'&&$('#lessonScreen').classList.contains('active'))nextSection();else if(e.key==='ArrowLeft'&&$('#lessonScreen').classList.contains('active'))prevSection();else if(e.key.toLowerCase()==='t')openDrawer('#teacherDrawer');else if(e.key.toLowerCase()==='a')openDrawer('#accessDrawer');else if(e.key.toLowerCase()==='f')togglePresentation();else if(e.key.toLowerCase()==='r'){const key=lessonSections()[sectionIndex].key;if(key==='game')window.GameLabGames.render(currentLesson().game,$("#gameMount"),gameApi);if(key==='hardgame')window.GameLabGames.render(currentLesson().hardGame,$("#gameMount"),gameApi);}});
    document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('presentation');});
    window.addEventListener('beforeunload',stopConstructionAmbience);
  }
  window.GameLabCode={formatCodeForDisplay,codeDemoHTML};
  function init(){renderWorldPreview();renderWorldTabs();renderMap();applySettings();applyWorld('battle');renderTeacher();bind();renderTimer();}
  document.addEventListener('DOMContentLoaded',init);
})();

