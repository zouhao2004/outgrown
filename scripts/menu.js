let db=load(),draft=null,center=17;
const owned=k=>db.owned.includes(k);
const previewPlant=s=>art({...s,growth:95});
function screenView(view) {
  for(const id of ['game','home','library','prep']) $(id).hidden=view!==id;
  $('reset').hidden=view==='home';
  if(view==='home') {
    const r=db.current;
    $('record').innerHTML=`<span>研究点 <b>${db.points}</b></span><span>完成 <b>${db.played}</b></span><span>胜利 <b>${db.wins}</b></span>`;
    $('resume').hidden=!r;
    $('resume').innerHTML=icon('sprout')+(r?.ended?'领取结算奖励':r?.pending?'继续选择变异':'继续经营');
    $('summary').textContent=r?`第 ${r.day} 天　${goals[r.goal].name}　·　${r.result||'进度已保留'}`:db.played?'已收藏 '+db.collection.length+' 种种子，已解锁 '+db.owned.length+' / 8 项研究。':'第一局：先让微光花与仙人掌一起成熟，再把耐旱性状嫁接给微光花。右上角可查阅园艺手册。';
    $('newGame').disabled=!!r?.ended;
  }
  window.scrollTo(0,0);
}
function resume() {
  if(!db.current) return;
  run=db.current;
  selected=run.pending?.i??Math.max(0,run.cells.findIndex(Boolean));
  screenView('game'); afterTurn(false);
}
function library(isLab) {
  screenView('library');
  $('libName').textContent=isLab?'永久研究':'种子图鉴';
  $('balance').textContent=`研究点 ${db.points}`;
  $('tabLab').setAttribute('aria-pressed',String(isLab));
  $('tabAtlas').setAttribute('aria-pressed',String(!isLab));
  $('libInfo').textContent=isLab?'每完成 10 天 +1 点，首次嫁接 +1 点，胜利 +2 点。新研究从下一局生效。':`已收藏 ${db.collection.length} 种。每局结算可保留一种成熟植株或收获种子。特殊种子需研究「种子收藏盒」才能携带。`;
  const cards=$('cards'); cards.replaceChildren(); cards.classList.toggle('catalog',!isLab);
  if(isLab) for(const [k,item] of Object.entries(research)) {
    const row=document.createElement('article');
    row.innerHTML=`${species[k]?previewPlant({type:k}):icon(k)}<h3>${item.name}</h3><p>${item.info}</p>`;
    const btn=document.createElement('button');
    btn.id='unlock-'+k; btn.disabled=owned(k)||db.points<item.cost;
    btn.textContent=owned(k)?'✓ 已解锁':`解锁 · ${item.cost} 点`;
    btn.onclick=()=>{
      if(owned(k)||db.points<item.cost) return;
      db.points-=item.cost; db.owned.push(k); save(); library(true);
    };
    row.append(btn); cards.append(row);
  } else for(const [k,p] of Object.entries(species)) {
    const row=document.createElement('article'),open=available(db).includes(k);
    row.classList.toggle('locked',!open);
    row.innerHTML=`${previewPlant({type:k})}<h3>${p.name}</h3><p>${open?traits[p.native]+' · '+effects[p.native]+'，成熟后每 '+p.spread+' 天繁殖。':'尚未解锁，前往永久研究。'}</p>`;
    for(const s of db.collection.filter(s=>s.type===k)) {
      const label=document.createElement('b'); label.textContent='✓ '+nameOf(s); row.append(label);
    }
    cards.append(row);
  }
}
function seedPool() {
  const seeds=available(db).map(type=>({type,trait:null}));
  if(owned('box')) seeds.push(...db.collection.filter(s=>s.trait));
  return seeds;
}
function prepare() {
  if(db.current?.ended) return resume();
  const opts={types:available(db),previous:db.previous,double:owned('lab'),extra:[]};
  if(!db.played) opts.goal=0;
  draft=startRun(undefined,opts); center=17;
  const g=goals[draft.goal];
  $('brief').textContent=g.name;
  $('requirement').textContent=g.text+'。每天只执行一次操作；连续两天满格会失控。';
  $('required').textContent=`必备：微光花、${species[g.donor].name}各一枚。再自选 ${owned('tray')?2:1} 枚。`;
  $('extra').replaceChildren();
  for(let n=0;n<(owned('tray')?2:1);n++) {
    const sel=document.createElement('select'); sel.setAttribute('aria-label','额外种子 '+(n+1));
    seedPool().forEach((s,i)=>sel.add(new Option(nameOf(s),i)));
    sel.value=n?'0':'1'; $('extra').append(sel);
  }
  $('equip').replaceChildren(new Option('不携带设备',''));
  for(const k of db.owned) if(research[k].device) $('equip').add(new Option(research[k].name,k));
  screenView('prep'); deploy();
}
function deploy() {
  const kind=$('equip').value,zone=deviceArea(kind,center);
  $('description').textContent=kind?research[kind].info:'可从已研究的设备中选择一台。点击右侧布局设置范围，部署不占用行动。';
  $('position').textContent=kind?'点击地块部署 · '+coord(center):'初始布局';
  $('map').replaceChildren();
  draft.cells.forEach((p,i)=>{
    const b=document.createElement('button'); b.className='tile'+(zone.includes(i)?' cover':'')+(kind&&center===i?' selected':'');
    b.title=coord(i)+' '+(p?nameOf(p):'空地'); b.setAttribute('aria-label',b.title);
    b.innerHTML=p?art(p):''; b.onclick=()=>{ if(kind) {center=i; deploy();} }; $('map').append(b);
  });
}
function begin() {
  if(!draft) return;
  if(db.current&&!confirm('开始新局将放弃当前进度，不获得研究点或种子。确定吗？')) return;
  const pool=seedPool();
  for(const sel of $('extra').children) collect(draft,pool[sel.value]);
  const kind=$('equip').value;
  draft.device=kind?{kind,i:center,charge:0}:null;
  draft.uid=Date.now()+'-'+draft.id;
  db.current=draft; draft=null; save(); resume();
}
function renderReward() {
  const choices=specimens(run);
  $('again').textContent='领取并返回';
  $('rewards').innerHTML=`<b>研究点 +${reward(run)}</b><p>${choices.length?'选择永久保留的一种种子':'没有成熟植株或本局收获的种子。'}</p>`;
  if(choices.length) {
    const sel=document.createElement('select'); sel.id='keep'; sel.setAttribute('aria-label','永久保留种子');
    let best=-1;
    choices.forEach((s,i)=>{
      const seen=db.collection.some(p=>sameSeed(s,p));
      const score=(seen?0:2)+(s.trait?1:0);
      sel.add(new Option(nameOf(s)+(seen?' · 已收藏':' · 新品种'),i));
      if(score>best) { sel.value=String(i); best=score; }
    }); $('rewards').append(sel);
  }
}
function claim() {
  if(!run?.ended||db.current!==run||db.lastClaim===run.uid) return;
  const specimen=specimens(run)[$('keep')?.value];
  if(specimen&&!db.collection.some(p=>sameSeed(p,specimen))) db.collection.push(specimen);
  db.points+=reward(run); db.played++; if(run.result==='培育成功') db.wins++;
  db.previous=run.goal; db.lastClaim=run.uid; db.current=null; run=null;
  save(true); $('modal').close(); screenView('home');
}
$('newGame').onclick=prepare; $('resume').onclick=resume;
$('lab').onclick=$('tabLab').onclick=()=>library(true);
$('atlas').onclick=$('tabAtlas').onclick=()=>library(false);
$('equip').onchange=deploy; $('begin').onclick=begin;
$('export').onclick=exportSave;
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0]; e.target.value=''; if(!file) return;
  try {
    if(file.size>1000000) throw Error();
    const data=decode(await file.text());
    if(!confirm(`用所选存档覆盖本地进度？该存档完成 ${data.played} 局，拥有 ${data.points} 研究点。`)) return;
    db=data; run=draft=null; save(true); screenView('home');
  } catch { notify('无法导入：文件损坏、版本不符或格式错误。原进度未替换。'); }
};
$('wipe').onclick=()=>{
  if(!confirm('清空图鉴、研究与当前游戏？建议先导出备份。')||!confirm('此操作不可撤销。再次确认彻底重置？')) return;
  db=fresh(); run=draft=null; save(true); screenView('home');
};
screenView('home');
if(db.current?.ended||db.current?.pending) resume();
