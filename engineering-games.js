(function(){
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  let cleanup=null;
  function shell(game,inner){
    return `<div class="game-shell engineering-game"><div class="game-board">${inner}</div><aside class="game-side"><p class="eyebrow">RIVET'S SIM LAB</p><h3>${esc(game.title)}</h3><p>${esc(game.instruction)}</p><div class="purpose-box"><strong>ENGINEERING WHY</strong><br>${esc(game.purpose)}</div><div class="game-status" data-game-status>Ready. Make a prediction before you touch a control.</div><div class="game-controls"><button data-game-restart>↻ New test</button></div></aside></div>`;
  }
  function status(root,text,kind=""){const el=root.querySelector("[data-game-status]");if(el){el.textContent=text;el.dataset.kind=kind;}}
  function win(root,api,text){status(root,text,"success");api.sound("success");api.celebrate();api.announce(text);}
  function miss(root,api,text){status(root,text,"try");api.sound("error");api.announce(text);}
  const button=(label,attrs="")=>`<button ${attrs}>${esc(label)}</button>`;

  function tower(game,root,api){
    let level=0,stability=100;
    root.innerHTML=shell(game,`<div class="tower-lab"><div class="tower-sky" data-tower></div><div class="lab-readout"><b>HEIGHT <span data-height>0</span> / ${game.goal}</b><b>STABILITY <span data-stability>100</span>%</b></div></div><div class="game-controls"><button data-piece="wide">ADD WIDE BASE</button><button data-piece="tall">ADD TALL SECTION</button><button data-piece="brace">ADD BRACE</button></div>`);
    const towerEl=root.querySelector("[data-tower]");
    root.querySelectorAll("[data-piece]").forEach(btn=>btn.addEventListener("click",()=>{
      const type=btn.dataset.piece;
      if(type==="brace"){stability=Math.min(100,stability+22);status(root,"Brace added. Stability improved, but height stayed the same.");}
      else {level++;stability-=type==="tall"?24:12;const block=document.createElement("i");block.className=`tower-block ${type}`;towerEl.appendChild(block);}
      root.querySelector("[data-height]").textContent=level;root.querySelector("[data-stability]").textContent=Math.max(0,stability);
      towerEl.style.setProperty("--wobble",`${Math.max(0,100-stability)/14}deg`);
      if(stability<=0){towerEl.classList.add("collapsed");miss(root,api,"TUMBLE! Your height increased faster than your stability. Restart and brace before the failure point.");root.querySelectorAll("[data-piece]").forEach(b=>b.disabled=true);}
      else if(level>=game.goal)win(root,api,`Target reached with ${stability}% stability. Explain the tradeoff your choices created.`);
      else api.sound("click");
    }));
  }

  const matchSets={
    career:[
      ["Earthquake-safe school","Civil / structural"],["Prosthetic hand","Biomedical"],["Cleaner stream","Environmental"],["Rocket heat shield","Aerospace"],["Robot arm","Mechanical"],["Safer navigation app","Computer"]
    ],
    bridgeType:[
      ["Repeated triangles","Truss"],["Curved compression path","Arch"],["Deck on simple supports","Beam"],["Deck hangs from cables","Suspension"],["Long span with towers","Suspension"],["Short, inexpensive crossing","Beam"]
    ],
    material:[
      ["Rain shelter","Water-resistant plastic"],["Flexible hinge","Fabric"],["Stiff bridge deck","Folded card"],["Soft impact pad","Foam"],["Transparent window","Clear plastic"]
    ],
    team:[
      ["Keep the group on schedule","Project manager"],["Check force paths","Structural engineer"],["Track the material budget","Materials manager"],["Run the same procedure","Testing engineer"],["Document every change","Recorder"]
    ],
    museum:[
      ["Joint peeled first","Strengthen the connection"],["Tower tipped","Widen or brace the base"],["Filter clogged","Balance flow and particle trapping"],["Parachute spun","Improve symmetry"],["Prototype confused users","Revise from user feedback"]
    ]
  };
  function matching(game,root,api){
    const pairs=matchSets[game.type]||matchSets.career;let solved=0,current=0;
    root.innerHTML=shell(game,`<div class="match-lab"><div class="challenge-card"><span>CHALLENGE ${current+1}/${pairs.length}</span><strong data-prompt>${esc(pairs[0][0])}</strong></div><div class="choice-grid" data-choices></div><div class="badge-row" data-badges></div></div>`);
    const choices=root.querySelector("[data-choices]"),prompt=root.querySelector("[data-prompt]");
    function draw(){
      const answers=[...new Set(pairs.map(p=>p[1]))].sort(()=>Math.random()-.5);
      prompt.textContent=pairs[current][0];choices.innerHTML=answers.map(a=>button(a,`data-answer="${esc(a)}"`)).join("");
      choices.querySelectorAll("[data-answer]").forEach(btn=>btn.addEventListener("click",()=>{
        if(btn.dataset.answer===pairs[current][1]){solved++;current++;api.sound("click");root.querySelector("[data-badges]").innerHTML="⚙️".repeat(solved);if(current===pairs.length)win(root,api,"All matches solved. Real engineering problems often need several fields working together.");else draw();}
        else miss(root,api,"That team could help, but another match fits the main system or property more directly. Try again.");
      }));
    }draw();
  }

  function tuner(game,root,api){
    let a=50,b=50,tests=0;
    const labels={drop:["CANOPY","PAYLOAD"],grip:["FINGER LENGTH","PULL FORCE"],filter:["CLARITY","FLOW"],arch:["CURVE","ABUTMENT"],joint:["GUSSETS","ALIGNMENT"],prototype:["FUNCTION","FINISH"],optimize:["PERFORMANCE","COST"]};
    const [la,lb]=labels[game.type]||["DESIGN A","DESIGN B"];
    root.innerHTML=shell(game,`<div class="tune-lab"><div class="tune-visual"><span>⚙️</span><b data-score>—</b></div><label>${la}<input data-a type="range" min="0" max="100" value="50"></label><label>${lb}<input data-b type="range" min="0" max="100" value="50"></label><button data-test>TAP TO TEST</button><div class="test-history" data-history></div></div>`);
    const run=()=>{
      a=Number(root.querySelector("[data-a]").value);b=Number(root.querySelector("[data-b]").value);tests++;
      let score=Math.round(100-Math.abs(a-68)*.65-Math.abs(b-72)*.55-Math.abs(a-b)*.15+Math.random()*5);score=Math.max(0,Math.min(100,score));
      root.querySelector("[data-score]").textContent=`${score}%`;root.querySelector("[data-history]").innerHTML+=`<span>TEST ${tests}: ${score}</span>`;
      if(score>=game.goal)win(root,api,`Target met at ${score}%. Now name which variable you changed and what stayed controlled.`);else{status(root,`Result: ${score}%. Change one slider—not both—so the next test reveals more.`);api.sound("click");}
    };
    root.querySelector("[data-test]").addEventListener("click",run);
  }

  function forceLab(game,root,api){
    const forces=["TENSION","COMPRESSION","TORSION","SHEAR"];let index=0;
    root.innerHTML=shell(game,`<div class="force-lab"><div class="force-object" data-object>▰</div><div class="force-arrows" data-arrows></div></div><div class="choice-grid">${forces.map(f=>button(f,`data-force="${f}"`)).join("")}</div>`);
    const scenarios=[{a:"↔",r:"TENSION"},{a:"→ ←",r:"COMPRESSION"},{a:"↻",r:"TORSION"},{a:"⇄",r:"SHEAR"}];
    function draw(){root.querySelector("[data-arrows]").textContent=scenarios[index].a;root.querySelector("[data-object]").dataset.force=scenarios[index].r.toLowerCase();}
    root.querySelectorAll("[data-force]").forEach(btn=>btn.addEventListener("click",()=>{if(btn.dataset.force===scenarios[index].r){index++;api.sound("click");if(index===scenarios.length)win(root,api,"Four forces identified. Trace where each force would travel through a bridge.");else draw();}else miss(root,api,"Watch the direction of the arrows and how the object changes shape.");}));draw();
  }

  function buildLab(game,root,api){
    const config={
      shape:[["SQUARE",2,18],["TRIANGLE",3,35],["DIAGONAL BRACE",2,28],["FLEX JOINT",1,-12]],
      beam:[["FLAT DECK",1,8],["V-FOLD",2,22],["BOX BEAM",4,38],["ACCORDION",3,32]],
      bridge:[["FOLDED DECK",3,28],["TRIANGLE TRUSS",4,42],["TAPE JOINTS",2,18],["DECORATION",2,0]],
      truss:[["WARREN TRIANGLES",5,55],["PRATT DIAGONALS",5,58],["EXTRA RANDOM STICKS",4,12],["GUSSETS",2,24]]
    }[game.type]||[["STRONG BASE",3,30],["BRACE",2,24],["LIGHT DECK",2,20],["DECORATION",2,0]];
    let budget=10,strength=0;
    root.innerHTML=shell(game,`<div class="builder-lab"><div class="bridge-scene"><div class="mini-bridge" data-build>?</div><div class="load-stack" data-load></div></div><div class="lab-readout"><b>BUDGET <span data-budget>${budget}</span></b><b>STRENGTH <span data-strength>0</span></b></div><div class="build-grid">${config.map((p,i)=>button(`${p[0]} · ${p[1]}💰`,`data-part="${i}"`)).join("")}</div><button data-test>RUN LOAD TEST</button></div>`);
    root.querySelectorAll("[data-part]").forEach(btn=>btn.addEventListener("click",()=>{const p=config[Number(btn.dataset.part)];if(budget<p[1]){miss(root,api,"Budget limit reached. Optimize instead of adding everything.");return;}budget-=p[1];strength+=p[2];btn.disabled=true;btn.classList.add("done");root.querySelector("[data-budget]").textContent=budget;root.querySelector("[data-strength]").textContent=strength;root.querySelector("[data-build]").textContent+="▲";api.sound("click");}));
    root.querySelector("[data-test]").addEventListener("click",()=>{const target={shape:45,beam:55,bridge:60,truss:70}[game.type]||60;root.querySelector("[data-load]").textContent="▣".repeat(Math.min(8,Math.ceil(strength/12)));if(strength>=target)win(root,api,`Load test passed with strength ${strength} and ${budget} budget left. Calculate your efficiency.`);else miss(root,api,`The structure reached ${strength}, below the ${target} target. Restart and spend for force-path value.`);});
  }

  const packs={
    blueprint:[["Two labeled views","Dimensions","Materials","Joints","Load point"]],
    pitch:[["User problem","Design claim","Exact evidence","Tradeoff"]],
    testplan:[["One changed variable","Controlled conditions","Repeated trials","Measurement units","Safety check"]],
    display:[["User + problem","Labeled blueprint","Readable graph","V1 → V2 evidence","Redesign reason","Next step"]],
    expo:[["Welcome","Safe demonstration","Evidence answer","Curious question"]],
    champion:[["Strength","Efficiency","Teamwork","Evidence"]]
  };
  function checklist(game,root,api){
    const required=(packs[game.type]||packs.pitch)[0];const decoys=["Extra glitter","Say ‘trust me’","Change everything","Hide weak data"];const all=[...required,...decoys].sort(()=>Math.random()-.5),picked=new Set();
    root.innerHTML=shell(game,`<div class="check-lab"><div class="build-grid">${all.map((x,i)=>button(x,`data-item="${i}"`)).join("")}</div><button data-submit>LOCK THE PLAN</button></div>`);
    root.querySelectorAll("[data-item]").forEach(btn=>btn.addEventListener("click",()=>{const value=all[Number(btn.dataset.item)];picked.has(value)?picked.delete(value):picked.add(value);btn.classList.toggle("on",picked.has(value));api.sound("click");}));
    root.querySelector("[data-submit]").addEventListener("click",()=>{const complete=required.every(x=>picked.has(x))&&[...picked].every(x=>required.includes(x));complete?win(root,api,"Complete and evidence-ready. Every selected piece helps the audience build, test, or understand."):miss(root,api,"The plan is missing useful engineering information or includes a distracting decoy.");});
  }

  const decisionSets={
    problem:[["A student needs a way to keep tiny tools visible because setup time is limited",1],["Students are messy",0],["Make a cool box",0],["Buy more supplies",0]],
    interview:[["Show me what happens when you do this now",1],["Wouldn’t a bigger handle be better?",0],["You like my design, right?",0],["My idea is easy, correct?",0]],
    criteria:[["A user can open it in under 5 seconds",1],["It looks amazing",0],["It works well",0],["Everyone loves it",0]],
    redesign:[["Brace the joint where peeling began",1],["Add random tape everywhere",0],["Change the color",0],["Hide the damaged side",0]],
    ab:[["Use the original procedure for both versions",1],["Give Version 2 an easier test",0],["Keep only the best trial",0],["Change three variables",0]],
    graph:[["Use labeled axes, units, and all trials",1],["Graph only the winning result",0],["Skip units",0],["Use a picture with no scale",0]]
  };
  function decisions(game,root,api){
    const set=decisionSets[game.type]||decisionSets.redesign;
    root.innerHTML=shell(game,`<div class="decision-lab"><div class="choice-grid">${set.map((x,i)=>button(x[0],`data-choice="${i}"`)).join("")}</div></div>`);
    root.querySelectorAll("[data-choice]").forEach(btn=>btn.addEventListener("click",()=>{const item=set[Number(btn.dataset.choice)];item[1]?win(root,api,"That choice is specific, measurable, and connected to evidence."):miss(root,api,"That choice relies on opinion, bias, or an unfair test. Try the option an engineer could defend.");}));
  }

  function ideaSpinner(game,root,api){
    const users=["a student with one free hand","a younger child","a custodian","a person wearing gloves"],actions=["organize","carry","signal","protect"],limits=["using only paper","in under 10 seconds","without sound","with three moving parts"];
    let spins=0;
    root.innerHTML=shell(game,`<div class="spinner-lab"><div class="idea-slot" data-user>USER</div><div class="idea-slot" data-action>ACTION</div><div class="idea-slot" data-limit>CONSTRAINT</div><button data-spin>SPIN THE WEIRD IDEA</button><div class="badge-row" data-badges></div></div>`);
    root.querySelector("[data-spin]").addEventListener("click",()=>{spins++;root.querySelector("[data-user]").textContent=users[Math.floor(Math.random()*users.length)];root.querySelector("[data-action]").textContent=actions[Math.floor(Math.random()*actions.length)];root.querySelector("[data-limit]").textContent=limits[Math.floor(Math.random()*limits.length)];root.querySelector("[data-badges]").textContent="💡".repeat(spins);api.sound("click");if(spins>=game.goal)win(root,api,"Four wild combinations generated. Pick one feature worth stealing for a serious design.");});
  }

  function trialLab(game,root,api){
    let trials=[];
    root.innerHTML=shell(game,`<div class="trial-lab"><div class="data-dots" data-dots></div><div class="lab-readout"><b>TRIALS <span data-count>0</span></b><b>AVERAGE <span data-average>—</span></b></div><button data-run>RUN SAME TEST</button></div>`);
    root.querySelector("[data-run]").addEventListener("click",()=>{const value=8+Math.round((Math.random()*2-1)*10)/10;trials.push(value);root.querySelector("[data-dots]").innerHTML+=`<i style="--v:${value}">${value}</i>`;root.querySelector("[data-count]").textContent=trials.length;root.querySelector("[data-average]").textContent=(trials.reduce((a,b)=>a+b,0)/trials.length).toFixed(1);if(trials.length>=game.goal)win(root,api,"Repeated trials collected. The average is stronger evidence than the luckiest result.");else status(root,"One result is not a pattern. Keep the procedure the same and repeat.");});
  }

  function loadTest(game,root,api){
    let load=0,deflection=0,ended=false;
    root.innerHTML=shell(game,`<div class="load-lab"><div class="bridge-scene"><div class="mini-bridge" data-span>▲━━▲</div><div class="load-stack" data-load>—</div></div><div class="lab-readout"><b>LOAD <span data-weight>0</span></b><b>DEFLECTION <span data-bend>0</span> mm</b></div><div class="game-controls"><button data-step>+ 2 LOAD UNITS</button><button data-measure>MEASURE + LOG</button><button data-stop>STOP TEST</button></div><div class="test-history" data-history></div></div>`);
    root.querySelector("[data-step]").addEventListener("click",()=>{if(ended)return;load+=2;deflection=Math.round((load*load/18+Math.random())*10)/10;root.querySelector("[data-weight]").textContent=load;root.querySelector("[data-bend]").textContent=deflection;root.querySelector("[data-load]").textContent="▣".repeat(load/2);root.querySelector("[data-span]").style.transform=`scaleY(${Math.max(.65,1-deflection/40)})`;if(load>=game.goal){ended=true;win(root,api,`Test target reached at load ${load}. Your useful evidence includes the deflection pattern—not only the final number.`);}else status(root,`Load ${load}: observe, measure, and log before adding more.`);});
    root.querySelector("[data-measure]").addEventListener("click",()=>{root.querySelector("[data-history]").innerHTML+=`<span>${load} → ${deflection} mm</span>`;api.sound("click");});
    root.querySelector("[data-stop]").addEventListener("click",()=>{ended=true;status(root,`Test stopped safely at ${load} load units and ${deflection} mm deflection. Explain why you stopped.`,`success`);});
  }

  function generic(game,root,api){
    const methods={tower,career:matching,bridgeType:matching,material:matching,team:matching,museum:matching,drop:tuner,grip:tuner,filter:tuner,arch:tuner,joint:tuner,prototype:tuner,optimize:tuner,forces:forceLab,shape:buildLab,beam:buildLab,bridge:buildLab,truss:buildLab,load:loadTest,blueprint:checklist,pitch:checklist,testplan:checklist,display:checklist,expo:checklist,champion:checklist,problem:decisions,interview:decisions,criteria:decisions,redesign:decisions,ab:decisions,graph:decisions,ideas:ideaSpinner,trials:trialLab};
    (methods[game.type]||checklist)(game,root,api);
  }
  function render(game,mount,api){if(cleanup)cleanup();cleanup=null;generic(game,mount,api);const restart=mount.querySelector("[data-game-restart]");if(restart)restart.addEventListener("click",()=>render(game,mount,api));}
  function reset(){if(cleanup)cleanup();cleanup=null;}
  window.GameLabGames={render,reset};
})();
