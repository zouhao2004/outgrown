const $ = id => document.getElementById(id);
let run = null, selected = 0, mode = null, base = null, picks = [], seed = 0, trait = null, error = "";

const tools={water:'浇水',prune:'修剪',graft:'嫁接',sow:'播种',wait:'观察'};
const nameOf=p=>(traits[p.trait]||'')+species[p.type].name;
const command=()=>({mode,i:['prune','graft'].includes(mode)?base:selected,picks,seed,trait});
function changeTool(next) {
  mode=next; base=null; picks=[]; seed=0; trait=null; error='';
  render();
}
function candidates() {
  if(mode==='water') return area(selected);
  if(mode==='prune'||mode==='graft') {
    if(base===null) return run.cells.flatMap((p,i)=>p&&(mode==='prune'||mature(p))?[i]:[]);
    return near(base).filter(i=>mode==='prune'?run.cells[i]:graftOptions(run,base,i).length);
  }
  return [];
}
function choose(i) {
  selected=i; error='';
  if(mode==='prune'||mode==='graft') {
    if(base===i) { base=null; picks=[]; trait=null; }
    else if(base===null) {
      if(candidates().includes(i)) base=i;
      else error=mode==='prune'?'请选择一株植物。':'母株必须成熟（生长 ≥ 70）。';
    } else if(!candidates().includes(i)) {
      error=mode==='prune'?'只能加选主株上下左右的植物。':'供体必须是四邻的异种成熟植物，且能提供新性状。';
    } else if(mode==='graft') {
      picks=[i]; trait=graftOptions(run,base,i)[0];
    } else if(picks.includes(i)) picks=picks.filter(j=>j!==i);
    else if(picks.length<rules.pruneLimit-1) picks.push(i);
    else error='最多修剪 3 株，点击已选邻株可取消。';
  }
  render();
}
// Estimate only passive water loss; a tool choice can still rescue these plants.
function urgentCells() {
  const w=weather[run.days[run.day-1]],d=run.device;
  const zone=d?.kind==='spray'?deviceArea(d.kind,d.i):[];
  return run.cells.flatMap((p,i)=>{
    if(!p||p.hp!==1) return [];
    const need=(has(p,'dry')&&!p.cycle?0:1)+(w.cost||0);
    return p.water+(w.water||0)+Number(zone.includes(i))<need?[i]:[];
  });
}
function preview() {
  if(error) return error+(base===null?'':' 点击主株可重选。');
  if(run.ended) return run.result+'。可以查看地块或重新开始。';
  const cells=run.cells;
  if(mode==='water') {
    const n=area(selected).filter(i=>cells[i]).length;
    return n?`浇灌 ${n} 株，水分 +4、生命 +1。注意：附近成熟植株也会恢复繁殖。`:'范围内没有植物，请另选中心。';
  }
  if(!mode||mode==='wait') {
    const danger=urgentCells();
    if(danger.length) return `若不干预，${danger.slice(0,3).map(coord).join('、')}${danger.length>3?'等 '+danger.length+' 株':''} 今天将因缺水枯萎。`;
    if(mode==='wait') return '不采取行动。植物照常耗水、生长和蔓延。';
  }
  if(mode==='sow') return !run.bag.length?'没有种子。修剪成熟植株可收种。':cells[selected]?'选择一块空地。将供体种在母株上下左右。':`${coord(selected)} 播种${nameOf(run.bag[seed])}，消耗 1 枚种子。`;
  if(mode==='prune') {
    if(base===null) return '点选主株，再加选最多两株四邻。仅成熟植株能收种。';
    const list=[base,...picks];
    return `清除 ${list.map(coord).join('、')}，收种 ${list.filter(i=>mature(cells[i])).length} 枚。`+(list.some(i=>matches(run,i))?'注意：包含达标花！':'再点主株可重选。');
  }
  if(mode==='graft') {
    if(base===null) return '先选成熟母株，再选上下左右的异种成熟供体。生长达到 70 即成熟。';
    if(!picks.length) return candidates().length?`${coord(base)} 为母株。点选高亮供体，供体会被消耗。`:'四邻没有合适的成熟供体。再点母株重选，或先在旁边播种。';
    return `消耗 ${coord(picks[0])}，${coord(base)} 变为${traits[trait]}${species[cells[base].type].name}，生长 −20。${cells[base].trait?'覆盖原性状！':''}`;
  }
  if(run.full) return '优先清除即将繁殖的植株。修剪后的空地可能会被其他母株重新占据。';
  if(achieved(run)) return '保护标有金星的植株。留意即将繁殖的邻株，别让温室连续两天满格。';
  if(run.goal===2) return '用不同物种作供体，培育至少两种性状。自然变异不算嫁接。';
  const g=goals[run.goal];
  if(run.goal===4&&progress(run)>=g.amount) return '抑蔓植株已足够，修剪出至少 8 格空地，留心当天的新苗。';
  if(run.goal===3&&cells.some((p,i)=>mature(p)&&p.trait===g.trait&&!matches(run,i))) return '在共生植株的上下左右补种，让每株至少有两株邻居。';
  return '微光花作母株，'+species[g.donor].name+'作供体。两株须成熟且四邻相接。';
}
function stat(name,value,max,color) {
  return `<div class="stat">${name}<span class="meter"><i style="width:${100*value/max}%;background:${color}"></i></span><b>${value} / ${max}</b></div>`;
}
function render() {
  const goal=goals[run.goal];
  showWeather(run);
  $('mission').textContent=goal.name;
  const total=run.cells.filter(Boolean).length, score=progress(run);
  $('day').textContent=String(run.day).padStart(2,'0');
  $('progress').style.width=`${100*run.day/rules.days}%`;
  $('score').textContent=`${score} / ${goal.amount}`;
  $('count').textContent=`占用 ${total} / ${run.cells.length}　空地 ${run.cells.length-total}`;
  $('goal').textContent=run.ended?run.result:run.full?'温室已满！今天结束仍满格即失败。尽量多清出空地。':(achieved(run)?'✓ 维持至第 30 天：':'第 30 天：')+goal.text+(run.goal===2?'（已有 '+variety(run)+' 种）':'');
  $('goal').className=run.full?'danger':'';
  $('count').className=total>=28?'risk':'';
  $('log').textContent=run.log;
  const device=run.device,zone=device?deviceArea(device.kind,device.i):[];
  $('machine').textContent=device?research[device.kind].name+' · '+coord(device.i)+(device.kind==='compost'?' 堆肥 '+device.charge+'/3':''):'未携带设备';
  const cover=candidates();
  run.cells.forEach((p,i)=>{
    const cell=$('grid').children[i];
    cell.className=['tile',p&&!p.water?'thirsty':'',p?.hp===1?'fragile':'',zone.includes(i)?'zone':'',device?.i===i?'anchor':'',cover.includes(i)?'cover':'',i===selected?'selected':'',i===base?'base':'',picks.includes(i)||mode==='prune'&&i===base?'cut':''].join(' ');
    cell.title=coord(i)+' · '+(p?`${nameOf(p)} · ${stage(p)} · 水分 ${p.water} · 生命 ${p.hp}`:'空地');
    cell.setAttribute('aria-label',cell.title);
    const tag=matches(run,i)?'★':p?.trait?'◆':'';
    cell.innerHTML=p?`${art(p)}<span class="waterbar"><i style="width:${100*p.water/rules.maxWater}%"></i></span>${!p.water||p.hp===1?'<span class="alert">!</span>':''}${tag?`<span class="badge ${tag==='◆'?'trait':''}">${tag}</span>`:''}${mature(p)&&p.left<=1?'<span class="soon">↗</span>':''}`:'';
  });
  const p=run.cells[selected];
  $('details').innerHTML=`<h2>地块档案　<small>${coord(selected)}</small></h2>`+(p?`
    <div class="spec">${art(p)}<div><b>${nameOf(p)}</b><br><small>${stage(p)} · ${mature(p)?(p.left?`繁殖倒计时 ${p.left}`:'等待空位'):`${species[p.type].spread} 天繁殖一次`}</small></div></div>
    ${stat('生长',p.growth,100,'#7eac4f')}${stat('水分',p.water,rules.maxWater,'#53b0d0')}${stat('生命',p.hp,rules.maxHp,'#d67a59')}
    <p class="note">${traits[species[p.type].native]+' · '+effects[species[p.type].native]}${p.trait?' / '+traits[p.trait]+' · '+effects[p.trait]:''}</p>`:'<div class="spec"><span class="empty">◇</span><b>空地</b></div><p class="note">可播种或作为浇水中心。成熟植物会向上下左右的空地蔓延。</p>');
  $('bag').textContent=`种子 ${run.bag.reduce((n,s)=>n+s.count,0)} 枚`;
  for(const id of Object.keys(tools)) {
    $(id).setAttribute('aria-pressed',String(mode===id)); $(id).disabled=run.ended;
  }
  const opts=$('options');
  const choices=mode==='sow'?run.bag.map((s,i)=>[i,`${nameOf(s)} × ${s.count}`]):mode==='graft'&&picks.length?graftOptions(run,base,picks[0]).map(t=>[t,traits[t]]):[];
  opts.hidden=!choices.length || (mode==='graft'&&choices.length===1);
  opts.replaceChildren(...choices.map(([v,text])=>new Option(text,v)));
  opts.value=mode==='sow'?seed:trait;
  $('hint').textContent=preview();
  const danger=(!mode||mode==='wait')&&!run.ended&&urgentCells().length;
  $('hint').className=error||danger||mode==='prune'&&[base,...picks].some(i=>matches(run,i))?'danger':'';
  $('commit').disabled=!run.ended&&(!!error||!valid(run,command()));
  $('commit').textContent=run.ended?'查看结算':mode?`确认${tools[mode]} →`:'确认操作 →';
}
function afterTurn(persist=true) {
  if(persist) save();
  changeTool(null);
  if(run.pending) {
    const {i,list}=run.pending;
    $('mutArt').innerHTML=art(run.cells[i]);
    $('mutant').textContent=coord(i)+' · '+nameOf(run.cells[i])+' 可获得新性状，不消耗额外天数。';
    $('mutChoices').replaceChildren();
    for(const t of [...list,null]) {
      const b=document.createElement('button');
      b.textContent=t?traits[t]+' · '+effects[t]:'放弃本次变异';
      b.onclick=()=>{ const before=beforeAction(run); if(decide(run,t)) { $('mutation').close(); afterTurn(); feedback(before,{mode:'mutation'}); } };
      $('mutChoices').append(b);
    }
    $('mutation').showModal();
  } else if(run.ended) showModal(true);
}
$('mutation').oncancel=e=>e.preventDefault();
function showModal(summary) {
  const goal=goals[run.goal];
  const reasons={'温室失控':'连续两天满格。下次提前修剪即将繁殖的母株。','植物灭绝':'没有存活植物，也没有备用种子。','培育期限已到':'第 30 天未能满足所有委托条件。','培育成功':'你成功完成了本次培育委托。'};
  $('heading').textContent=summary?run.result:'重新开始本局？';
  $('message').textContent=summary?`${reasons[run.result]}\n第 ${run.day} 天 · 达标 ${progress(run)} / ${goal.amount} 株\n嫁接 ${run.grafts} 次 · 修剪 ${run.pruned} 株\n${run.log}`:'当前进度将清空，温室恢复到第 1 天。';
  renderReward();
  $('cancel').textContent=summary?'查看温室':'取消';
  $('modal').showModal(); $('cancel').focus();
}
Array.from({length:rules.rows*rules.cols}).forEach((_,i)=>{
  const cell=document.createElement('button');
  cell.onclick=()=>choose(i); $('grid').append(cell);
});
for(const id of Object.keys(tools)) $(id).onclick=()=>changeTool(mode===id?null:id);
$('options').onchange=e=>{ if(mode==='sow') seed=Number(e.target.value); else trait=e.target.value; render(); };
$('commit').onclick=()=>{
  if(run.ended) return showModal(true);
  const before=beforeAction(run),action=command();
  if(error||!advance(run,action)) return;
  afterTurn(); feedback(before,action);
};
$('reset').onclick=()=>screenView('home');
$('cancel').onclick=()=>$('modal').close();
$('again').onclick=()=>claim();
function cancel() { if(!$('game').hidden&&!document.querySelector('dialog[open]')&&mode) changeTool(null); }
document.addEventListener('keydown',e=>{if(e.key==='Escape') cancel();});
document.addEventListener('contextmenu',e=>{if(mode&&!$('game').hidden&&!document.querySelector('dialog[open]')){e.preventDefault();cancel();}});

$('help').onclick=()=>{fieldGuide(0);$('guide').showModal();};
$('closeGuide').onclick=()=>$('guide').close();
[...$('chapters').children].forEach((btn,i)=>btn.onclick=()=>fieldGuide(i));
