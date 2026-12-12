// Small line illustrations share the same ink weight as the glasshouse mark.
const marks={
 house:'<path d="M2 21V11L12 3l10 8v10ZM6 21V10l6-7 6 7v11M2 11h20M12 1v2m0 18v-4m0 1q-4 0-4-4 4 0 4 4Zm0-1q4 0 4-4-4 0-4 4Z"/>',
 back:'<path d="m10 5-7 7 7 7M3 12h18"/>',
 book:'<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15M6 9h2m-2 4h2m8-4h2m-2 4h2"/>',
 lab:'<path d="M8 3h8M10 3v7l-7 10q0 1 2 1h14q2 0 2-1l-7-10V3M7 15q3-2 6 0t5 0m-6 2h.2"/>',
 drop:'<path d="M12 2C9 7 5 10 5 15a7 7 0 1 0 14 0c0-5-4-8-7-13ZM8 15q0 3 3 3"/>',
 cut:'<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M8.6 14.4 20 3M15.4 14.4 4 3"/>',
 graft:'<path d="M11 22V12L5 6m6 11 8-8M8 17h6m-6 3h6M4 3q7 0 6 6-6 1-6-6Zm16 0q-6 0-6 6 6 0 6-6Z"/>',
 sprout:'<path d="M3 21q9-3 18 0m-9-2v-5M3 8q9 0 9 8-9 0-9-8Zm9 5q0-10 9-10 0 10-9 10Z"/>',
 eye:'<path d="M2 12Q12-2 22 12 12 26 2 12Z"/><circle cx="12" cy="12" r="3.5"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',
 upload:'<path d="M12 15V3M7 8l5-5 5 5M3 16v5h18v-5"/>',
 box:'<path d="M3 9h18v12H3zm-1 0V5h20v4M9 13h6m-3 0v3"/>',
 spray:'<path d="M2 15h13V7H3v12h12v-4l6-9m-6 2h4M5 7Q9-2 13 7M3 9q-5 3 0 6M20 4h2"/>',
 compost:'<path d="M3 7h18l-2 14H5ZM2 7V4h20v3m-10 12v-4m0 0q0-5 5-5 0 5-5 5Zm0 1q-5 0-5-5 5 0 5 5Z"/>',
 pollen:'<circle cx="12" cy="12" r="2"/><path d="M9 9C4 0 20 0 15 9C24 4 24 20 15 15C20 24 4 24 9 15C0 20 0 4 9 9Z"/>',
 tray:'<path d="M2 13h20l-2 7H4ZM9 13v7m6-7v7m-3-7V9Q4 10 4 4q8-1 8 5 0-6 8-6 0 6-8 6"/>'
};
function icon(key) {return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${marks[key]}</svg>`;}
for(const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
const weatherLabel=k=>weather[k].name.split(' ').at(-1);
function weatherArt(k) {
  const sun='<g fill="#ffcb58" stroke="#c17b20" stroke-width="1.7"><circle cx="22" cy="22" r="11"/><path d="M22 2v5m0 30v5M2 22h5m30 0h5M8 8l4 4m20 20 4 4M8 36l4-4m20-20 4-4" stroke-linecap="round"/></g>';
  const cloud='<path d="M11 29C1 29 2 16 10 16c2-13 20-13 22 1 10-2 11 12 2 12Z" fill="#eef8ff" stroke="#527b8e" stroke-width="1.8"/><path d="M7 24q10 4 18-3 6 3 12 1 2 5-4 5H11q-3 0-4-3" fill="#b3d4de"/>';
  const drops='<path d="m15 33-2 5m10-5-3 8m11-8-2 5" stroke="#3083aa" stroke-linecap="round" stroke-width="3"/>';
  const content={sun,heat:`<g transform="translate(6 0) scale(.75)">${sun}</g><path d="M5 34q8-4 15 0t18 0M9 40q6-3 12 0t14 0" stroke="#dd6336" stroke-width="2.5" fill="none"/>`,cloud:`<g transform="translate(0 4)">${cloud}</g>`,rain:cloud+drops,rush:`<g transform="translate(16 -2) scale(.65)">${sun}</g>${cloud}${drops}`};
  return `<svg class="weatherArt" viewBox="0 0 44 44" aria-hidden="true">${content[k]}</svg>`;
}
function showWeather(r) {
  const key=r.days[r.day-1],next=r.days[r.day];
  const box=$('weather');
  if(box.dataset.key===key+next) return;
  box.dataset.key=key+next; $('game').dataset.sky=key;
  box.innerHTML=weatherArt(key)+`<b>${weatherLabel(key)}</b><span>${weather[key].info}</span><small>${next?'明日 '+weatherLabel(next):'最后一天'}</small>`;
  $('sky').innerHTML=Array.from({length:({sun:7,cloud:0,heat:8,rain:22,rush:28})[key]},(_,i)=>`<i style="left:${(43*i+5)%100}%;animation-delay:-${i*.31}s;animation-duration:${key==='rain'||key==='rush'?1.6+i%4*.35:6+i%3}s"></i>`).join('');
}
function fieldGuide(chapter) {
  [...$('chapters').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chapter)));
  const page=$('pages');
  if(chapter===0) page.innerHTML=`<div class="example">${art({type:'flower',growth:85})}<b>＋</b>${art({type:'cactus',growth:85})}<b>→</b>${art({type:'flower',growth:100,trait:'dry'})}<b>耐旱微光花</b></div>
    <h3>先养成，再嫁接</h3><p>一天只能确认一次行动。先照顾相邻的母株和供体。两株生长都达到 70 后，选「嫁接」，依次点击母株和上下左右的异种供体。供体消失，母株生长 −20，旧性状会被替换。第一局需两株成熟耐旱微光花，保持到第 30 天结束。</p>
    <h3>留出下一株的位置</h3><p>浇水覆盖 3×3，补 4 点水并恢复 1 点生命。水不够会停止生长并损失生命。成熟植株会向四邻空地蔓延，幼苗不继承性状。选「修剪」再点主株，可加选两株四邻，成熟株可收种。再用「播种」把供体种在母株旁。</p>
    <h3>留意满格警告</h3><p>连续两天结算满格、植物和种子全部耗尽，或到期未完成委托，均算失败。胜负都能结算，别忘了选一种种子加入图鉴。</p>`;
  if(chapter===1) page.innerHTML='<p>从左到右依次为幼苗、生长期、成熟期和盛放期。成熟植物可嫁接、留种和繁殖。</p>'+Object.entries(species).map(([type,s])=>`<div class="guideRow"><div class="stages">${[10,40,80,100].map(growth=>art({type,growth})).join('')}</div><div><b>${s.name} · ${traits[s.native]}</b><p>${effects[s.native]}，每 ${s.spread} 天繁殖。</p></div></div>`).join('');
  if(chapter===2) page.innerHTML=Object.entries(weather).map(([k,w])=>`<div class="guideRow">${weatherArt(k)}<b>${weatherLabel(k)}</b><span>${w.info}</span></div>`).join('')+'<p>先执行行动，再结算天气和设备。第 5 天起，成熟且没有后天性状的植物有机会自然变异。不接受也不额外消耗一天。</p>';
  if(chapter===3) page.innerHTML='<p>在主菜单研究设备。开局可选一台，点击布局指定中心，不占地块。实线框是中心，虚线框是作用区。</p>'+Object.entries(research).filter(([,v])=>v.device).map(([k,v])=>`<div class="guideRow">${icon(k)}<div><b>${v.name} · ${k==='spray'?'十字形':'3×3'}</b><p>${v.info}</p></div></div>`).join('');
  page.scrollTop=0;
}
// Capture identities, not just occupied squares: a cut may be followed by a new seedling.
function beforeAction(r) { return r.cells.map(p=>p&&{ref:p,growth:p.growth,trait:p.trait,hp:p.hp}); }
function feedback(before,a) {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  run.cells.forEach((p,i)=>{
    const cell=$('grid').children[i],old=before[i];
    const newPlant=p&&old?.ref!==p;
    const fx=(kind,text)=>{
      const node=document.createElement('span');node.className='fx '+kind;node.setAttribute('aria-hidden','true');node.innerHTML=text;cell.append(node);
      node.onanimationend=()=>node.remove();
    };
    if(old&&old.ref!==p) fx('fall',a.mode==='graft'?'✧':'❧');
    if(!p) return;
    if(newPlant||stage(old)!==stage(p)) cell.querySelector('.plant').animate([{transform:'scale(.52) translateY(12%)'},{transform:'scale(1.08)',offset:.65},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
    if(!newPlant&&old.trait!==p.trait) fx('spark','✦');
    else if(!newPlant&&a.mode==='water'&&area(a.i).includes(i)) fx('splash',icon('drop'));
    else if(!newPlant&&p.hp<old.hp) fx('loss','−1');
  });
}
