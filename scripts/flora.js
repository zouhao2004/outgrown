/* Botanical plates for the greenhouse. One in-document sprite, twenty scenes.
   All local coordinates use the 100 × 100 tile; stems meet the soil at y=81. */
var art = (() => {
  'use strict';
  const prefix = 'ogfl6-';
  const rootId = prefix + 'atlas';
  const ink = '#30432b', bark = '#543629', plum = '#462e49';
  const paint = id => `url(#${prefix}paint-${id})`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const place = (x,y,a,s,body) => group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,body);
  const use = (id,x=0,y=0,a=0,s=1) => place(x,y,a,s,`<use href="#${prefix}${id}"/>`);
  const path = (d,fill='none',stroke='none',w=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d,c,w=1.5) => path(d,'none',c,w);
  const oval = (x,y,rx,ry,c,stroke='none',w=1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const stem = (d,width=5) => line(d,ink,width+2.8)+line(d,'#729542',width)+group('translate(-.75 -.3)',line(d,'#d3df78',width*.32));
  const leaves = (...specs) => specs.map(([id,...p])=>use(id,...p)).join('');
  const dew = (x,y) => use('dew',x,y);
  const glow = (x,y,s=1) => use('glint',x,y,0,s);

  // Shared gradients: broad, high-contrast masses first, fine etched veins on top.
  function pigments() {
    const palettes = {
      sun:['#fff9ac','#ffcb3f','#e98316'], butter:['#fffde5','#ffdf69','#ef9d24'],
      pollen:['#ffd553','#b9631a','#743716'], bud:['#ffffc4','#ffcd44','#ec7d20'],
      lime:['#deef85','#89bd48','#36713e'], moss:['#c1e77b','#62a541','#285832'],
      fern:['#82dfa3','#329967','#1c563f'], mint:['#ccf0aa','#6cb773','#25634d'],
      pad:['#b3ebac','#539f72','#245646'], padDark:['#80ce94','#3d8860','#1d533d'],
      rose:['#fff0d8','#ff93a3','#c94367'], coral:['#ffbd96','#f56650','#b22d51'],
      lip:['#ffd4ac','#c04e66','#832a56'], fruit:['#ffea7d','#f99129','#ba4624'],
      cap:['#d8a6ed','#9166bf','#54366f'], capBaby:['#efc6ff','#af7ad6','#69408b'],
      gills:['#ffe7c8','#e6ac98','#b57b83'], stipe:['#fffadf','#ffdfa9','#b67d66']
    };
    return Object.entries(palettes).map(([name,c])=>
      `<linearGradient id="${prefix}paint-${name}" x1="15%" y1="0%" x2="79%" y2="93%"><stop stop-color="${c[0]}"/><stop offset=".52" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`
    ).join('')+`<radialGradient id="${prefix}paint-soil"><stop stop-color="#32180e" stop-opacity=".82"/><stop offset=".63" stop-color="#462215" stop-opacity=".47"/><stop offset="1" stop-color="#492418" stop-opacity="0"/></radialGradient>`;
  }
  function leaf(color,heart=false) {
    const edge=heart?'M0 0C-17 6-21-11-14-19Q-8-26 0-35Q4-29 12-25C28-9 14 7 0 0Z':'M0 0Q-14-4-11-17Q-10-25 1-33Q12-26 12-15Q13-5 0 0Z';
    return path(edge,paint(color),ink,2.5)+
      path(heart?'M0-1Q6-15 1-31Q6-22 12-20Q21-5 0-1':'M0-2Q5-13 1-30Q20-11 0-2','#25493455')+
      line(heart?'M0 0Q3-19 0-31M1-7L-11-13M2-12L12-18M1-16L-7-21':'M0 0Q2-12 1-29M1-7L-6-14M1-12L8-20M1-16L-5-21','#e2f39b',1.45)+
      line(heart?'M-12-17L-6-23':'M-8-15Q-8-21-3-25','#f1ffbd',1.8);
  }
  function daisy() {
    const ring=(n,a,petal)=>repeat(n,i=>group(`rotate(${a+i*360/n})`,petal));
    return ring(10,18,path('M-3-4Q-14-24-3-27L0-25Q10-30 8-16L3-4Z',paint('sun'),'#88431d',2.3))+
      ring(10,0,path('M-2-4Q-11-17-4-24Q0-28 5-24Q10-16 3-4Z',paint('butter'),'#a65718',1.3)+line('M0-7L0-20','#f39e1a',1.35))+
      oval(0,0,11.2,10.6,paint('pollen'),bark,2.2)+ring(9,10,oval(0,-7.5,1.3,1.6,'#ffdd65'))+
      oval(-2,-2,4,3,'#a54b21')+oval(-4,-4,2,1.5,'#ffec81');
  }
  function pad(color) {
    const spines=[[-7,-11],[6,-14],[-11,-24],[0,-29],[11,-27],[-7,-38],[6,-41]];
    return path('M0 1C-15 1-22-25-16-40C-9-59 13-57 17-36C21-18 12 1 0 1Z',paint(color),'#254537',2.7)+
      path('M2-2Q14-20 10-43C21-31 14-5 2-2','#174f4266')+
      line('M-14-27Q-15-43-5-47','#dcf7ae',2.7)+
      spines.map(([x,y])=>place(x,y,0,1,oval(0,1,2.6,2.2,'#325c3e')+line('M0 1L-2-2M0 1L2-2','#ffefaf',1.55))).join('')+
      line('M-10-48L-13-52M1-52L2-56M11-47L14-51','#f9db8b',1.7);
  }
  function parts() {
    const parts={
      leaf:leaf('lime'),dark:leaf('moss'),heart:leaf('fern',true),lightHeart:leaf('mint',true),
      dew:oval(0,0,3,3.6,'#82d6cf','#2d6754',1.2)+oval(-1,-1,1.2,1.5,'#fff'),
      glint:path('M0-7L1.8-2L6 0L1.8 2L0 7L-1.8 2L-6 0L-1.8-2Z','#fff6ac','#a4662d',.9),
      daisy:daisy(),
      closed:path('M0 0C-17-5-15-23-5-22L0-26L4-22C18-22 16-4 0 0Z',paint('bud'),bark,2.5)+
        line('M-3-4Q-8-14-4-20M3-4Q10-12 5-19','#e48b21',1.9)+line('M-9-14L-7-18','#fffacf',2.5)+
        path('M0 3Q-9 0-13-8L-3-5L0-11L4-5L13-9Q10 0 0 3Z',paint('lime'),ink,2),
      berry:oval(0,0,6,7,paint('fruit'),bark,2)+oval(-2,-3,1.8,2,'#fff2b1')+path('M-5-5L0-6L1-10L3-6L6-6L1-2Z','#6f9f4d',ink,1.2),
      pad:pad('pad'),sidePad:pad('padDark'),
      plume:path('M0 2Q-16-2-15-15L-7-11Q-8-20 0-22Q8-20 7-11L15-15Q16-2 0 2Z',paint('coral'),'#7e3641',2.2)+
        path('M0 0Q-7-5-5-13L0-9L5-14Q6-5 0 0','#ffb567')+oval(0,-6,2.8,2,'#fff58b'),
      pinkBud:path('M0 0C-17 4-10 23 0 26C10 23 16 4 0 0Z',paint('rose'),'#753346',2.5)+
        line('M-4 7Q-7 12-2 19','#ffebd8',2.4)+path('M0-3L-10 6L-2 4L3 8L5 4L11 6Z',paint('lime'),ink,1.8),
      bell:path('M0 0C-17 0-10 14-18 20Q-15 28-6 25Q1 32 7 25Q17 28 18 20C10 14 16 1 0 0Z',paint('rose'),'#693444',2.4)+
        path('M-16 21Q0 13 16 21Q12 27 6 23Q0 29-6 23Q-13 27-16 21Z',paint('lip'),'#a9455b',1.3)+
        line('M-7 16Q-7 9-4 6M0 15L1 6','#ffe8ce',2.2)+line('M6 16L4 7','#d95272',1.6)+
        line('M-3 22L-4 29M3 21L4 28','#ffde78',2)+oval(-4,29,2.4,2.6,'#ffbf29',bark,1)+oval(4,28,2.3,2.4,'#ffe374',bark,1)+
        path('M0-4L-10 4L-3 3L1 7L4 3L10 5Z',paint('moss'),ink,1.7),
      button:path('M-7-19Q-5-7-10-2Q1 3 10-2L6-19Z',paint('stipe'),bark,2.3)+
        path('M-17-14C-19-42 18-46 18-14Q1-7-17-14Z',paint('capBaby'),plum,2.5)+
        oval(-6,-26,4.7,3.1,'#ffe5cc')+oval(7,-20,3.5,2.7,'#fff3d7')+line('M-12-20L-11-22','#f2caff',2)
    };
    return Object.entries(parts).map(([k,body])=>`<g id="${prefix}${k}">${body}</g>`).join('');
  }

  function flower(n) {
    if(!n) return stem('M49 82Q43 68 51 54',4)+leaves(['dark',48,77,-65,.88],['leaf',48,75,56,.86])+use('closed',51,56,12,.66);
    if(n===1) return stem('M51 81Q39 53 53 42')+leaves(['dark',47,63,-48,1],['leaf',47,70,42,1.09],['dark',50,81,-81,.83])+use('closed',52,45,11,1.05)+dew(28,68);
    const branches=n===3?stem('M47 80Q68 74 75 50',3)+use('daisy',76,46,8,.49):'';
    return branches+stem('M52 82Q41 61 48 35',6)+leaves(['dark',46,73,-54,1.16],['leaf',49,75,51,1.14],['leaf',52,82,-81,.87],['dark',51,82,85,.91])+
      use('daisy',n===3?43:48,34,n===3?-9:8,n===3?1.08:.88)+(n===3?dew(27,65)+glow(77,19)+glow(11,45,.7):'');
  }
  function vine(n) {
    const curl=(x,y,a,s)=>place(x,y,a,s,stem('M0 0C11-7 19-34 3-30C-7-28-2-15 4-21',2.6));
    if(!n) return stem('M51 82Q39 68 44 61',4)+curl(44,63,18,.83)+leaves(['heart',47,77,-49,.87],['lightHeart',49,77,58,.68]);
    if(n===1) return stem('M51 82C24 53 64 55 47 38')+curl(47,40,8,.78)+leaves(['heart',50,60,-45,.87],['lightHeart',45,64,48,1.03],['heart',46,78,-76,.78]);
    const full=n===3;
    return stem('M44 83C15 57 78 46 49 28M39 72Q73 89 77 53',5)+curl(51,32,-14,.78)+curl(76,55,18,.76)+
      (full?curl(27,55,-56,.95)+stem('M51 41Q76 27 70 20',3)+use('lightHeart',69,24,62,.68):'')+
      leaves(['heart',50,47,-49,1.03],['lightHeart',51,54,39,.89],['lightHeart',39,69,-65,.91],['heart',52,77,31,1.02],['heart',73,69,58,.62],['lightHeart',48,82,-88,.68])+
      (full?use('berry',30,51,-10,.91)+use('berry',38,59,5,.97)+use('berry',27,64,10,.89)+dew(64,54)+glow(13,32,.65):'');
  }
  function cactus(n) {
    if(!n) return use('sidePad',47,73,-48,.42)+use('pad',51,82,4,.73)+use('plume',54,46,14,.43);
    if(n===1) return use('sidePad',44,69,-47,.65)+use('pad',51,82,2,.92)+use('pad',60,62,45,.54)+use('plume',52,36,2,.56);
    return use('sidePad',42,71,-40,.83)+use('sidePad',56,66,43,.9)+use('pad',49,44,-10,.65)+use('pad',50,83,-2,1.01)+
      (n===3?use('plume',22,42,-32,.82)+use('plume',82,36,26,.81)+use('plume',45,18,-7,.66)+use('pad',41,82,-43,.46)+glow(69,13,.7):use('plume',79,37,28,.57));
  }
  function honey(n) {
    if(!n) return stem('M47 83Q42 30 61 46',3.7)+use('pinkBud',61,45,-22,.72)+leaves(['leaf',48,77,-45,.88],['dark',48,80,65,.81]);
    if(n===1) return stem('M46 82Q48 11 68 28M49 52Q35 24 26 41',4)+use('pinkBud',68,27,-16,.93)+use('pinkBud',26,40,15,.68)+leaves(['dark',47,77,50,1.1],['leaf',48,81,-61,.97]);
    return stem('M48 82Q45 4 26 24M48 82Q60 10 75 32M47 63Q44 2 54 13',4)+
      (n===3?use('bell',52,13,-10,.88)+use('bell',24,25,12,.93)+use('bell',76,32,-8,.94):use('pinkBud',53,14,4,.77)+use('bell',24,25,12,.84)+use('bell',73,32,-8,.81))+
      leaves(['dark',48,80,-30,1.05],['leaf',49,80,33,1.12],['leaf',49,83,-74,.85],['dark',50,83,77,.79])+
      (n===3?stem('M48 74Q47 37 38 49',3)+use('bell',38,49,5,.73)+glow(10,14,.78)+glow(83,15,.62):'');
  }
  function mushroom(n) {
    if(!n) return use('button',49,82,-7,1.17)+use('leaf',56,82,53,.52);
    if(n===1) return use('button',51,82,5,1.56)+use('button',30,84,-14,.6)+use('dark',62,83,60,.55);
    const matureCap=path('M37 45Q43 64 31 78Q38 87 62 81Q67 78 62 72Q55 64 58 45Z',paint('stipe'),bark,2.8)+
      path('M37 47Q43 59 39 67L47 64L50 61L58 65L57 46Z','#a16b6f77')+
      line('M44 63L40 76M52 69L53 77','#fcf3c5',2.7)+
      oval(48,44,39,12,paint('gills'),plum,2.6)+
      repeat(13,i=>line(`M48 44L${12+6*i} ${45+9*Math.sin(Math.PI*i/12)}`,'#ae6a70',1.2))+
      path('M9 44C12 30 23 11 45 10C64 7 72 26 86 37Q92 44 84 46Q68 50 52 46Q37 42 17 47Q9 49 9 44Z',paint('cap'),plum,2.8)+
      path('M17 43Q47 31 68 38L83 42Q73 46 55 43Q34 40 17 43Z','#53336d66')+
      oval(31,27,6.2,4.3,'#fff0cb')+oval(53,20,5.4,3.2,'#ffdfb8')+oval(58,35,4.8,3.8,'#fff0cb')+oval(73,35,3,2.5,'#ffdfb8')+oval(19,38,3,2.3,'#ffdfb8')+
      line('M30 19Q37 13 46 14','#f7d2ea',2.3);
    return (n===3?use('button',23,80,-13,.79):'')+matureCap+(n===3?use('button',72,85,11,.99)+use('leaf',27,84,-47,.55)+glow(77,17,.86)+glow(12,24,.55):use('dark',59,83,57,.64));
  }

  const plates={flower,vine,cactus,honey,mushroom};
  const frames=new Map();
  function mount() {
    const existing=document.getElementById(rootId);
    const atlas=document.createElementNS('http://www.w3.org/2000/svg','svg');
    atlas.id=rootId;
    atlas.setAttribute('aria-hidden','true');
    atlas.style.cssText='position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none';
    const symbols=Object.entries(plates).map(([type,draw])=>repeat(4,n=>{
      const id=prefix+type+'-'+n;
      const shadow=oval(50,81,[24,31,38,43][n],8.5,paint('soil'))+oval(50,81,12+n*3,2.8,'#341e1659');
      frames.set(id,`<svg class="plant" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#${id}" width="100" height="100" fill="none" stroke="none"/></svg>`);
      // Keep broad canopies and thorn tips clear of the viewport edge.
      const body=n<2 ? draw(n) : group('translate(4 5) scale(.92 .94)',draw(n));
      return `<symbol id="${id}" viewBox="0 0 100 100"><g fill="none" stroke="none" stroke-linecap="round" stroke-linejoin="round">${shadow}${body}</g></symbol>`;
    })).join('');
    if(existing) return;
    atlas.innerHTML=`<defs>${pigments()}${parts()}${symbols}</defs>`;
    document.body.appendChild(atlas);
  }
  mount();
  return function art(p) {
    const n=p.growth<30?0:p.growth<70?1:p.growth<100?2:3;
    return frames.get(prefix+p.type+'-'+n)||'';
  };
})();
