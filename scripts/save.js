const slot='outgrown.v1',backup=slot+'.backup';
function fresh() {
  return {version:1,points:0,owned:[],collection:[],played:0,wins:0,previous:null,lastClaim:null,current:null};
}
function checkSave(s) {
  const num=(x,max=1e9,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
  if(!s||s.version!==1||!num(s.points)||!num(s.played)||!num(s.wins,s.played)||!unique(s.owned)||
    !s.owned.every(k=>typeof k==='string'&&Object.hasOwn(research,k))||!(s.previous===null||num(s.previous,4))||
    !(s.lastClaim===null||typeof s.lastClaim==='string')) return false;
  const types=available(s),legal=t=>types.some(k=>species[k].native===t);
  const specimen=p=>p&&types.includes(p.type)&&(p.trait===null||legal(p.trait)&&p.trait!==species[p.type].native);
  if(!Array.isArray(s.collection)||s.collection.length>25||!s.collection.every(specimen)) return false;
  const r=s.current;
  if(r===null) return true;
  if(!r||typeof r.uid!=='string'||r.uid===s.lastClaim||!num(r.id,4294967295)||!num(r.seed,4294967295)||!num(r.day,30,1)||!num(r.goal,4)||
    !unique(r.types)||!r.types.every(t=>types.includes(t))||!basics.every(t=>r.types.includes(t))||!r.types.includes(goals[r.goal].donor)||typeof r.log!=='string'||typeof r.double!=='boolean'||
    !num(r.full,2)||!num(r.grafts,30)||!num(r.pruned,90)||!num(r.mutations,6)||!num(r.misses,7)||
    !['','温室失控','植物灭绝','培育成功','培育期限已到'].includes(r.result)||r.ended!==!!r.result) return false;
  if(!Array.isArray(r.cells)||r.cells.length!==35||!r.cells.every(p=>p===null||specimen(p)&&num(p.hp,3,1)&&num(p.water,5)&&num(p.growth,100)&&num(p.cycle,1)&&num(p.left,7)&&typeof p.grafted==='boolean')) return false;
  if(!Array.isArray(r.bag)||!r.bag.every(p=>specimen(p)&&num(p.count,100,1)&&num(p.harvested,p.count))) return false;
  if(!Array.isArray(r.days)||r.days.length!==30||!r.days.every(d=>typeof d==='string'&&Object.hasOwn(weather,d))) return false;
  if(r.device&&(!s.owned.includes(r.device.kind)||!research[r.device.kind].device||!num(r.device.i,34)||!num(r.device.charge,90))) return false;
  const a=r.pending;
  return a===null||!!(a&&!r.ended&&num(a.i,34)&&mature(r.cells[a.i])&&!r.cells[a.i].trait&&unique(a.list)&&num(a.list.length,2,1)&&a.list.every(t=>legal(t)&&!has(r.cells[a.i],t)));
}
function decode(text) {
  const obj=JSON.parse(text);
  if(!checkSave(obj)) throw Error('存档格式不符');
  return obj;
}
let lastRaw=null,restored=false;
function notify(text) { $('notice').textContent=text; $('notice').hidden=!text; }
function load() {
  try {
    lastRaw=localStorage.getItem(slot);
    if(lastRaw) { try { return decode(lastRaw); } catch {} }
    const copy=localStorage.getItem(backup);
    if(copy) {
      const data=decode(copy); restored=true;
      notify('已从备份恢复。请核对最近一次行动，建议导出存档。'); return data;
    }
    if(lastRaw) throw Error();
  } catch { notify('本地存档不可用或已损坏。可导入备份，或在退出前手动导出。'); }
  return fresh();
}
function save(syncBackup=false) {
  try {
    if(localStorage.getItem(slot)!==lastRaw) {notify('其他窗口已更新存档。为防覆盖，已暂停自动保存。请导出当前进度或刷新。'); return false;}
    const raw=JSON.stringify(db);
    if(!checkSave(db)) throw Error();
    if(lastRaw&&!restored&&!syncBackup) localStorage.setItem(backup,lastRaw);
    localStorage.setItem(slot,raw); lastRaw=raw;
    if(restored||syncBackup||!localStorage.getItem(backup)) localStorage.setItem(backup,raw);
    restored=false; notify(''); return true;
  } catch { notify('自动保存失败。当前仍可游玩，请从主菜单导出存档。'); return false; }
}
function exportSave() {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));
  a.download=`失控温室-${Date.now()}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
