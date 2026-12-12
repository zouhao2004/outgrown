const research={
  box:{name:'种子收藏盒',cost:2,info:'可将图鉴中带有后天性状的种子带入新局。'},
  spray:{name:'自动灌溉器',cost:3,device:true,info:'每天给中心与四邻补水 1 点，不回血。'},
  honey:{name:'蜜粉花',cost:4,info:'开放蜜粉花、共生性状和「共生花园」委托。'},
  compost:{name:'堆肥箱',cost:4,device:true,info:'每修剪 3 株，范围内生长 +10。每天最多触发一次。'},
  mushroom:{name:'静根菇',cost:5,info:'开放静根菇、抑蔓性状和「有序生长」委托。'},
  pollen:{name:'自动授粉器',cost:5,device:true,info:'每 5 天在范围内复制一种后天性状给无性状成熟株，须有成熟供体，不算嫁接。'},
  tray:{name:'精选种子盘',cost:4,info:'可自选两枚开局种子，另有两枚委托必备种子。'},
  lab:{name:'性状研究台',cost:5,info:'自然变异时从两个不同性状中选择，也可以放弃。'}
};
const basics=['flower','vine','cactus'];
const available=m=>[...basics,...['honey','mushroom'].filter(t=>m.owned.includes(t))];
const sameSeed=(a,b)=>a.type===b.type&&a.trait===b.trait;
function deviceArea(kind,i) { return !kind?[]:kind==='spray'?[i,...near(i)]:area(i); }
function automate(r,notes) {
  const d=r.device;
  if(!d) return;
  const zone=deviceArea(d.kind,d.i).filter(i=>r.cells[i]);
  if(d.kind==='spray') for(const i of zone) r.cells[i].water=Math.min(rules.maxWater,r.cells[i].water+1);
  if(d.kind==='compost'&&d.charge>=3) {
    d.charge-=3;
    for(const i of zone) r.cells[i].growth=Math.min(100,r.cells[i].growth+10);
    notes.push('堆肥生长 +10');
  }
  if(d.kind==='pollen'&&r.day%5===0) {
    const grown=zone.filter(i=>mature(r.cells[i])),pairs=[];
    for(const i of grown) {
      const t=r.cells[i].trait;
      if(t) for(const j of grown) if(!r.cells[j].trait&&!has(r.cells[j],t)) pairs.push([j,t]);
    }
    if(!pairs.length) { notes.push('没有合适的授粉组合'); return; }
    const [j,t]=pick(r,pairs); r.cells[j].trait=t; r.cells[j].cycle=0;
    notes.push(`${coord(j)} 授粉获得${traits[t]}`);
  }
}
function reward(r) { return Math.floor(r.day/10)+(r.result==='培育成功'?2:0)+(r.grafts?1:0); }
function specimens(r) {
  const choices=[];
  for(const p of [...r.cells.filter(mature),...r.bag.filter(s=>s.harvested>0)]) {
    if(!choices.some(s=>sameSeed(s,p))) choices.push({type:p.type,trait:p.trait});
  }
  return choices;
}
