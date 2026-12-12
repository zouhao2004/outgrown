function pick(r,items) { return items[draw(r,items.length)]; }
function forecast(r) {
  const days=[];
  let hot=0,dry=0;
  while(days.length<rules.days) {
    const pool=Object.keys(weather).filter(k=>{
      if(dry>=6 && !weather[k].water) return false;
      if(k==='heat'&&(days.length<3||hot>=6||days.slice(-2).every(t=>t==='heat'))) return false;
      return k!=='rush'||days.at(-1)!=='rush';
    });
    let roll=draw(r,pool.reduce((n,k)=>n+weather[k].weight,0));
    const key=pool.find(k=>(roll-=weather[k].weight)<0);
    days.push(key); dry=weather[key].water?0:dry+1;
    if(key==='heat') hot++;
  }
  return days;
}
function startRun(seed=Math.floor(Math.random()*2**32),options={}) {
  const r={seed,id:seed,day:1,bag:[],cells:Array(rules.rows*rules.cols).fill(null),full:0,ended:false,result:'',grafts:0,pruned:0,
    types:options.types||Object.keys(species),mutations:0,misses:0,pending:null,double:!!options.double};
  // Mix neighboring numeric seeds before the first weighted choice.
  for(let i=0;i<4;i++) draw(r,1);
  const pool=goals.map((g,i)=>i).filter(i=>r.types.includes(goals[i].donor)&&i!==options.previous);
  r.goal=options.goal??pick(r,pool);
  const g=goals[r.goal];
  r.days=forecast(r);
  // Place one guaranteed pair and reserve a free neighbor for the second mother.
  const first=pick(r,[8,9,11,12,22,23,25,26]);
  const donor=pick(r,near(first));
  const second=pick(r,[8,9,11,12,22,23,25,26].filter(i=>Math.abs(first%7-i%7)>=3));
  const reserved=pick(r,near(second));
  r.cells[first]=plant('flower'); r.cells[donor]=plant(g.donor); r.cells[second]=plant('flower');
  for(const type of [g.donor,r.goal===2?'vine':pick(r,r.types)]) {
    const free=r.cells.flatMap((p,i)=>!p&&i!==reserved?[i]:[]);
    r.cells[pick(r,free)]=plant(type);
  }
  for(const type of ['flower',g.donor]) collect(r,plant(type));
  for(const s of options.extra||[{type:'vine'}]) collect(r,plant(s.type,s.trait));
  r.log=`${coord(first)} 微光花和 ${coord(donor)} ${species[g.donor].name}已相邻。成熟后试试嫁接。`;
  return r;
}
function matches(r,i) {
  const p=r.cells[i],g=goals[r.goal];
  if(!mature(p)) return false;
  if(!g.trait) return p.grafted;
  return (!g.type||p.type===g.type)&&p.trait===g.trait&&(!g.neighbors||near(i).filter(j=>r.cells[j]).length>=g.neighbors);
}
const progress=r=>r.cells.filter((_,i)=>matches(r,i)).length;
const variety=r=>new Set(r.cells.filter(p=>mature(p)&&p.grafted).map(p=>p.trait)).size;
function achieved(r) {
  const g=goals[r.goal];
  return progress(r)>=g.amount && (g.trait||variety(r)>=2) && (!g.space||r.cells.filter(p=>!p).length>=g.space);
}
function mutate(r) {
  if(r.day<5||r.mutations>=6) return false;
  const pool=r.cells.flatMap((p,i)=>mature(p)&&!p.trait?[i]:[]);
  if(!pool.length) return false;
  if(r.misses<7&&draw(r,100)>=20) { r.misses++; return false; }
  const i=pick(r,pool),choices=r.types.map(k=>species[k].native).filter(t=>!has(r.cells[i],t));
  const list=[choices.splice(draw(r,choices.length),1)[0]];
  if(r.double&&choices.length) list.push(pick(r,choices));
  r.pending={i,list}; r.misses=0; r.mutations++;
  return true;
}
function decide(r,t) {
  if(!r.pending||(t!==null&&!r.pending.list.includes(t))) return false;
  const p=r.cells[r.pending.i];
  if(t) { p.trait=t; p.cycle=0; r.log+=` ${coord(r.pending.i)} 获得${traits[t]}。`; }
  r.pending=null; finishDay(r); return true;
}
