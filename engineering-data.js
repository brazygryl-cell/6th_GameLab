(function(){
  const WORLDS=[
    {id:"spark",name:"Engineer Energy",dates:"WEEK 1",icon:"⚡",color:"#ff4f91",soft:"#ffe5f0",tagline:"Meet the people who solve the impossible.",field:"ALL-FIELDS CAREER CITY",soundName:"CAREER CITY",soundDetail:"electric grid hum, computer pings, and field-change signals",scene:"⚡|⚙️|🧬|🌱|✈️"},
    {id:"forces",name:"Force Factory",dates:"WEEK 2",icon:"💥",color:"#7657ff",soft:"#eee9ff",tagline:"Bend it, crush it, twist it, test it.",field:"MECHANICAL ENGINEERING",soundName:"MACHINE SHOP",soundDetail:"motors, gear clicks, pistons, and pressure alarms",scene:"⚙️|↔|▣|↕|🔩"},
    {id:"bridges",name:"Bridge Bootcamp",dates:"WEEK 3",icon:"🌉",color:"#ff9357",soft:"#fff0e6",tagline:"Decode structures before the team build.",field:"CIVIL ENGINEERING",soundName:"WATERFRONT",soundDetail:"traffic, wind across cables, water, and survey beeps",scene:"🏙️|🌉|🚗|🌊|📐"},
    {id:"battle",name:"Bridge Battle",dates:"WEEK 4",icon:"🏗️",color:"#00a88f",soft:"#defbf5",tagline:"Build together. Test honestly. Redesign boldly.",field:"STRUCTURAL ENGINEERING",soundName:"BUILD SITE",soundDetail:"cranes, hammering, load alarms, and heavy machinery",scene:"🏗️|⚠️|🔨|▦|🚧"},
    {id:"invent",name:"Invention Launch",dates:"WEEK 5",icon:"💡",color:"#e23d8f",soft:"#ffe3f1",tagline:"Choose a problem worth solving.",field:"INDUSTRIAL + PRODUCT ENGINEERING",soundName:"INVENTION GARAGE",soundDetail:"marker scribbles, tool clicks, idea chimes, and printer motion",scene:"💡|✏️|🧰|🌀|📦"},
    {id:"prototype",name:"Prototype Trials",dates:"WEEK 6",icon:"🧪",color:"#2878d0",soft:"#e1f0ff",tagline:"Turn opinions into measurements.",field:"BIOMEDICAL + MATERIALS ENGINEERING",soundName:"TEST LAB",soundDetail:"scanner sweeps, data pulses, bubbles, and clean-room tones",scene:"🧪|🫀|📊|◉|🧬"},
    {id:"expo",name:"Engineering Expo",dates:"WEEK 7",icon:"🚀",color:"#9a6500",soft:"#fff2c8",tagline:"Prove what changed and why it matters.",field:"AEROSPACE ENGINEERING",soundName:"LAUNCH EXPO",soundDetail:"countdown pulses, crowd energy, stage chimes, and rocket rumble",scene:"🚀|🛰️|★|🎤|🌎"}
  ];

  const weekContent={
    spark:{
      fields:["civil/structural","mechanical","biomedical","environmental","aerospace","electrical","computer","chemical/materials","industrial"],
      days:[
        ["Engineering Is a Verb","Paper Tower Blast","Build the tallest freestanding tower from 10 sheets of paper and 30 cm of tape.","criteria","What a solution must do","constraint","A limit such as time, cost, size, or materials","tower",5],
        ["Career Speed-Dating","Engineering Field Match","Match real problems to nine engineering fields, then make an Engineer Trading Card.","engineer","A person who uses evidence and creativity to solve problems","system","Connected parts working together","career",6],
        ["Aerospace Drop Lab","Parachute Pilot","Change canopy size, keep the payload constant, and average three fall-time trials.","drag","A force that resists motion through air","variable","A factor that can change in a test","drop",3],
        ["Biomedical Helping Hand","Grip Lab","Build a cardboard finger or grabber and test it on three differently shaped objects.","assistive device","A tool that helps a person complete a task","mechanism","Parts that work together to create motion","grip",3],
        ["Environmental Filter Investigation","Filter Flow","Compare two filter-layer orders for clarity and flow time. Classroom water is never for drinking.","filtration","Separating particles using a material barrier","limitation","Something an investigation cannot prove","filter",70]
      ]
    },
    forces:{days:[
      ["The Four Forces Arena","Force Face-Off","Rotate through tension, compression, torsion, and shear stations; sketch force arrows.","tension","A pulling force","compression","A pushing or squeezing force","forces",4],
      ["Material Mystery Lab","Material Matchmaker","Test stiffness, flexibility, texture, and water resistance for five materials.","property","A characteristic of a material","stiffness","Resistance to bending","material",5],
      ["Shape Showdown","Shape Shake","Compare a square, triangle, and braced square under the same sideways push.","deformation","A change in shape caused by force","brace","A support that strengthens a structure","shape",4],
      ["Index-Card Beam Lab","Beam Boss","Fold identical cards into beams and graph fold shape versus maximum load.","beam","A member carrying load across a span","capacity","The largest safe load","beam",8],
      ["One-Sheet Bridge Sprint","Bridge Sprint Simulator","Span 20 cm with one sheet of paper and 20 cm of tape; test, mark failure, redesign.","failure point","The first place a design stops meeting criteria","redesign","A purposeful evidence-based change","bridge",12]
    ]},
    bridges:{days:[
      ["Bridge Type Detective","Bridge Detective","Identify beam, arch, truss, and suspension systems by tracing their force paths.","truss","A framework of connected triangles","force path","The route force takes through a structure","bridgeType",6],
      ["Beam vs. Arch Duel","Arch Architect","Build equal-span beam and arch models and compare center-load behavior.","abutment","A support at the end of a bridge","buckling","Sudden bending under compression","arch",75],
      ["Truss Pattern Tournament","Truss Tournament","Compare two truss patterns and calculate load-per-material efficiency.","member","One piece in a structural framework","efficiency","Performance compared with resources used","truss",2],
      ["Blueprint Studio","Blueprint Decoder","Create top and side views with dimensions, joints, materials, and a marked load point.","blueprint","A detailed technical plan","scale","A consistent drawing-to-object relationship","blueprint",5],
      ["Bridge Pitch Day","Pitch Power-Up","Deliver a 90-second proposal using criteria, constraints, force evidence, and one tradeoff.","proposal","A plan offered for review","tradeoff","A benefit gained while another quality may decrease","pitch",4]
    ]},
    battle:{days:[
      ["Bridge Battle: Build Day 1","Team Role Relay","Rotate project manager, structural engineer, materials manager, tester, and recorder roles.","tolerance","An allowed amount of variation","fabrication","Making the planned parts","team",6],
      ["Bridge Battle: Build Day 2","Joint Rescue","Connect the bridge systems, quality-check alignment, and reinforce only high-risk joints.","gusset","A plate that strengthens a joint","alignment","Parts positioned correctly","joint",80],
      ["Bridge Battle: First Test","Load Test Live","Add equal load steps, measure deflection, and record the first warning sign.","deflection","How far a structure bends under load","baseline","A result used for later comparison","load",12],
      ["Bridge Battle: Redesign Day","Failure Detective","Complete a failure autopsy, choose one root cause, and make one targeted redesign.","root cause","The underlying reason a failure occurred","optimization","Improving performance within limits","redesign",5],
      ["Bridge Battle: Championship","Bridge Championship","Final test, load-to-mass score, two-minute evidence defense, and multiple team awards.","performance","How well a design meets criteria","reliability","How consistently a design performs","champion",4]
    ]},
    invent:{days:[
      ["Problem Hunt","Problem Hunter","Record ten school-life frustrations, interview one peer, and shortlist three buildable problems.","user","The person who experiences a solution","problem statement","Who needs what and why","problem",6],
      ["User Research Lab","Interview Upgrade","Ask two users neutral questions about current behavior, needs, and frustrations.","bias","A preference that can distort evidence","insight","A useful understanding gained from evidence","interview",5],
      ["Criteria + Constraint Remix","Make It Measurable","Write four measurable criteria and four realistic constraints for the independent project.","metric","A measurement used to judge performance","scope","The size and boundaries of a project","criteria",6],
      ["Idea Storm Tournament","Idea Remix Machine","Sketch eight distinct concepts, combine features, and use a decision matrix.","concept","A possible solution direction","decision matrix","A tool for comparing ideas against criteria","ideas",4],
      ["Blueprint + Test Plan","Test Plan Rescue","Finish a build-ready drawing, materials list, risk check, procedure, and blank data table.","procedure","Ordered steps for a repeatable test","controlled variable","A factor kept the same","testplan",5]
    ]},
    prototype:{days:[
      ["Prototype V1 Build","Prototype Priorities","Build the smallest version that can test the riskiest part of the idea.","proof of concept","A model showing whether a key idea can work","uncertainty","Something not yet known","prototype",100],
      ["Controlled Test Stations","Data Dash","Run at least three numerical trials plus observation notes and user feedback when useful.","quantitative","Data expressed with numbers","reliability","Consistency across repeated tests","trials",3],
      ["Data Story Day","Graph Detective","Graph Version 1 results and write a claim-evidence-reasoning paragraph.","claim","An answer to the design question","trend","A general pattern in data","graph",5],
      ["Redesign Studio","Redesign Reactor","Identify the largest performance gap, trace a cause, and change one main variable.","iteration","A revised version informed by evidence","prediction","A testable expected outcome","redesign",5],
      ["Version 2 A/B Test","A/B Test Lab","Retest with the original procedure and compare averages, observations, and user evidence.","A/B test","A comparison of two versions under the same conditions","evaluation","Judging performance against criteria","ab",4]
    ]},
    expo:{days:[
      ["Optimization Challenge","Optimization Arcade","Spend only three material tokens and ten minutes on one final evidence-based improvement.","optimize","Improve a design within its limits","priority","Something treated as especially important","optimize",85],
      ["Technical Communication Lab","Display Rescue","Build a display with the user, blueprint, graph, Version 1/2 evidence, and next step.","annotation","A label explaining a feature","hierarchy","An order showing what information matters most","display",6],
      ["Pitch Practice Lab","Pitch Builder","Practice a 90-second story: problem, decision, exact result, redesign, and impact.","pitch","A concise persuasive presentation","visual evidence","A diagram, prototype, table, or graph supporting a point","pitch",4],
      ["Engineering Expo","Expo Quest","Host, demonstrate, answer honestly, and collect one warm and one cool feedback note.","feedback","Information used to understand strengths and opportunities","impact","The effect on people or systems","expo",4],
      ["Failure Museum + Reflection","Failure Museum Curator","Exhibit one glorious failure and explain the evidence it produced for future designs.","reflection","Careful thinking about learning and decisions","transfer","Using learning in a new situation","museum",5]
    ]}
  };

  const dayNames=["MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY"];
  const weekPurpose={
    spark:"Engineering includes many fields, but every field uses empathy, evidence, creativity, and iteration.",
    forces:"Structures and products improve when material and shape decisions follow force evidence.",
    bridges:"Bridge types are responses to loads, spans, sites, materials, and budgets.",
    battle:"Teamwork, controlled testing, and honest failure analysis turn a bridge into an engineering argument.",
    invent:"Independent projects begin with a real user and measurable need—not a favorite product idea.",
    prototype:"Repeated tests and one-variable redesigns turn opinions into defendable evidence.",
    expo:"Technical communication makes the learning, evidence, and impact visible to others."
  };
  const weekMaterials={
    spark:"Paper, tape, rulers, career cards, tissue/plastic, string, washers, cardboard, straws, filter materials",
    forces:"Foam, paper strips, craft sticks, putty, index cards, assorted materials, rulers, equal weights",
    bridges:"Bridge photos, cardstock, sticks/straws, graph paper, rulers, decision matrices, project brief",
    battle:"Approved bridge materials, adhesives, rulers, test rig, equal load units, scale, build logs",
    invent:"Sticky notes, interview sheets, graph paper, rulers, project packets, classroom material menu",
    prototype:"Approved project materials, rulers, timers, masses, graph paper, calculators, test-station supplies",
    expo:"Projects, test tools, chart paper/display boards, markers, feedback notes, portfolio folders"
  };

  function makeLesson(world,row,index){
    const [topic,gameTitle,experiment,t1,d1,t2,d2,type,goal]=row;
    const bridgeProject=world==="battle";
    const independent=["invent","prototype","expo"].includes(world);
    return {
      world,
      date:`WEEK ${WORLDS.findIndex(w=>w.id===world)+1} • ${dayNames[index]}`,
      topic,
      subtitle:experiment,
      bell:index===0?"What do you notice, and what evidence would help you explain it?":"What would you predict before today’s test? Defend your prediction.",
      mission:`I can ${bridgeProject?"work with my team to":independent?"use independent project evidence to":"use an engineering experiment to"} ${topic.toLowerCase()} and explain what the results mean.`,
      purpose:weekPurpose[world],
      vocab:[[t1,d1],[t2,d2],["criterion","A measurable feature of success."],["constraint","A fixed limit on a design."]],
      model:["Name the user, need, or scientific question.","Identify the criterion and constraints.","Change one main variable and keep the test fair.","Record evidence, locate failure, and choose a purposeful next step."],
      say:"If it failed, congratulations—you collected data. Now use it.",
      wedo:`Crew warm-up: predict the result of ${experiment.toLowerCase()} and name one variable the class must control.`,
      youdo:experiment,
      lowTech:"This is a hands-on engineering day. Use the paper design notebook for sketches, measurements, evidence, and redesign decisions.",
      cfu:{q:"Which response sounds most like an engineer?",choices:["It failed, so it was bad.","It worked because I am lucky.","The evidence shows where to revise and retest.","I will change everything at once."],correct:2,explain:"Engineers use evidence to select a focused revision and test again."},
      exit:"What did today’s evidence make you think, notice, or change?",
      stem:"We observed ___. This suggests ___. Our next step is ___.",
      materials:weekMaterials[world],
      teacher:`Run ${gameTitle} as a quick simulation, then protect at least 25 minutes for the physical investigation or project work.`,
      lookFor:"Measurements, controlled variables, specific failure evidence, safe tool use, and reasoning that connects the result to the next decision.",
      game:{type,title:gameTitle,instruction:experiment,purpose:weekPurpose[world],goal}
    };
  }

  const LESSONS=[];
  WORLDS.forEach(world=>weekContent[world.id].days.forEach((row,index)=>LESSONS.push(makeLesson(world.id,row,index))));
  const LESSON_SECTIONS=[
    {key:"bell",label:"Ignition",icon:"⚡"},{key:"mission",label:"Mission",icon:"🎯"},{key:"vocab",label:"Toolkit",icon:"🧰"},{key:"model",label:"Demo",icon:"👀"},{key:"game",label:"Sim Lab",icon:"🎮"},{key:"wedo",label:"Crew Test",icon:"🤝"},{key:"youdo",label:"Build",icon:"🛠️"},{key:"cfu",label:"Check",icon:"🔎"},{key:"exit",label:"Data Log",icon:"📓"}
  ];
  window.GameLabData={WORLDS,LESSONS,LESSON_SECTIONS,ENGINEERING_FIELDS:weekContent.spark.fields};
})();
