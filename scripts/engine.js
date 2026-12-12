function plant(type,trait=null,water=3) {
  return {type,trait,water,growth:10,hp:rules.maxHp,cycle:0,grafted:false,left:species[type].spread};
}
function collect(run,p,harvested=false) {
  const seed = run.bag.find(s=>s.type===p.type && s.trait===p.trait);
  if (seed) { seed.count++; if(harvested) seed.harvested++; }
  else run.bag.push({type:p.type,trait:p.trait,count:1,harvested:Number(harvested)});
}
function coord(i) { return String.fromCharCode(65+i%rules.cols)+(1+Math.floor(i/rules.cols)); }
function area(i,cross=false) {
  if (!Number.isInteger(i)||i<0||i>=rules.cols*rules.rows) return [];
  const cells=[];
  for(let j=0;j<rules.rows*rules.cols;j++) {
    const x=Math.abs(i%rules.cols-j%rules.cols), y=Math.abs(Math.floor(i/rules.cols)-Math.floor(j/rules.cols));
    if(cross ? x+y===1 : Math.max(x,y)<=1) cells.push(j);
  }
  return cells;
}
const near=i=>area(i,true);
const mature=p=>!!p && p.growth>=rules.mature;
const has=(p,t)=>species[p.type].native===t || p.trait===t;
function stage(p) { return p.growth===100?'盛放期':mature(p)?'成熟期':p.growth>=30?'生长期':'幼苗'; }
function graftOptions(r,i,j) {
  const a=r.cells[i],b=r.cells[j];
  if(!mature(a)||!mature(b)||a.type===b.type||!near(i).includes(j)) return [];
  return [species[b.type].native,b.trait].filter(t=>t&&!has(a,t));
}
// Shared by previews and settlement, so invalid commands never spend a day.
function valid(r,a) {
  if(r.ended||r.pending) return false;
  const {mode,i,picks,seed,trait}=a;
  if(mode==='wait') return true;
  if(!area(i).length) return false;
  if(mode==='water') return area(i).some(j=>r.cells[j]);
  if(mode==='sow') return !r.cells[i] && r.bag[seed]?.count>0;
  if(mode==='prune') return !!r.cells[i] && picks.length<rules.pruneLimit && new Set(picks).size===picks.length && picks.every(j=>near(i).includes(j)&&r.cells[j]);
  if(mode==='graft') return graftOptions(r,i,picks[0]).includes(trait);
  return false;
}
function apply(r,{mode,i,picks,seed,trait}) {
  const cells=r.cells;
  if(mode==='water') {
    const targets=area(i).filter(j=>cells[j]);
    for(const j of targets) {
      const p=cells[j];
      p.water=Math.min(rules.maxWater,p.water+rules.watering);
      p.hp=Math.min(rules.maxHp,p.hp+1);
    }
    return `浇灌 ${targets.length} 株`;
  }
  if(mode==='sow') {
    const s=r.bag[seed];
    cells[i]=plant(s.type,s.trait);
    s.count--; s.harvested=Math.min(s.harvested,s.count);
    if(!s.count) r.bag.splice(seed,1);
    return `${coord(i)} 播种${species[s.type].name}`;
  }
  if(mode==='prune') {
    let n=0;
    for(const j of [i,...picks]) {
      if(mature(cells[j])) { collect(r,cells[j],true); n++; }
      cells[j]=null; r.pruned++;
    }
    if(r.device?.kind==='compost') r.device.charge+=1+picks.length;
    return `修剪 ${1+picks.length} 株，收种 ${n} 枚`;
  }
  if(mode==='graft') {
    const p=cells[i];
    p.trait=trait; p.grafted=true; p.cycle=0; p.growth-=rules.graftCost;
    cells[picks[0]]=null; r.grafts++;
    return `${coord(i)} 获得${traits[trait]}，消耗 ${coord(picks[0])}`;
  }
  return '静观一天';
}
function draw(r,n) {
  r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0;
  return Math.floor(r.seed/2**32*n);
}
function spread(r,ready) {
  // Only the precomputed parent list may spread. A blocked parent stays ready.
  let born=0;
  while(ready.length) {
    const [i]=ready.splice(draw(r,ready.length),1);
    const free=near(i).filter(j=>!r.cells[j]);
    if(!free.length) continue;
    const p=r.cells[i];
    r.cells[free[draw(r,free.length)]]=plant(p.type,null,2);
    p.left=species[p.type].spread; p.delayed=false; born++;
  }
  return born;
}
function advance(r,a) {
  if(!valid(r,a)) return false;
  const notes=[apply(r,a)],ready=[],lost=[];
  const key=r.days[r.day-1],w=weather[key];
  for(const p of r.cells) if(p) p.water=Math.min(rules.maxWater,p.water+(w.water||0));
  automate(r,notes);
  const aura=r.cells.map((p,i)=>{
    const adjacent=near(i).map(j=>r.cells[j]).filter(mature);
    return {boost:adjacent.some(q=>has(q,'boost')),slow:adjacent.some(q=>has(q,'slow'))};
  });
  let dry=0;
  r.cells.forEach((p,i)=>{
    if(!p) return;
    const period=has(p,'dry')?2:1;
    p.cycle=(p.cycle+1)%period;
    const cost=(p.cycle?0:1)+(w.cost||0);
    if(p.water<cost) {
      p.water=0;
      if(!--p.hp) { r.cells[i]=null; lost.push(coord(i)); } else dry++;
      return;
    }
    p.water-=cost;
    const wasMature=mature(p);
    p.growth=Math.min(100,p.growth+species[p.type].growth+(key==='sun'&&has(p,'sun')?5:0)+(w.growth||0)+(aura[i].boost?5:0)+(has(p,'fast')?5:0));
    if(wasMature) {
      if(aura[i].slow&&!p.delayed&&p.left>0) { p.left++; p.delayed=true; }
      p.left=Math.max(0,p.left-1);
      if(!p.left) ready.push(i);
    }
  });
  const born=spread(r,ready);
  if(born) notes.push(`新生 ${born} 株`);
  if(dry) notes.push(`${dry} 株缺水受损`);
  if(lost.length) notes.push(`${lost.join('、')} 枯萎`);
  r.log=`第 ${r.day} 天 · ${notes.join('，')}。`;
  if(!mutate(r)) finishDay(r);
  return true;
}
function finishDay(r) {
  r.full=r.cells.every(Boolean)?r.full+1:0;
  if(r.full>=2) r.result='温室失控';
  else if(!r.cells.some(Boolean)&&!r.bag.length) r.result='植物灭绝';
  else if(r.day===rules.days) r.result=achieved(r)?'培育成功':'培育期限已到';
  r.ended=!!r.result;
  if(!r.ended) r.day++;
  return true;
}
