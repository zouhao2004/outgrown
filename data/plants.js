const rules = { rows:5, cols:7, days:30, maxWater:5, maxHp:3, watering:4, mature:70, graftCost:20, pruneLimit:3 };
const species = {
  flower:{name:'微光花',growth:15,spread:4,native:'sun'},
  vine:{name:'疯长藤',growth:15,spread:2,native:'fast'},
  cactus:{name:'储水仙人掌',growth:10,spread:6,native:'dry'},
  honey:{name:'蜜粉花',growth:15,spread:4,native:'boost'},
  mushroom:{name:'静根菇',growth:10,spread:5,native:'slow'}
};
const traits={sun:'向阳',fast:'速生',dry:'耐旱',boost:'共生',slow:'抑蔓'};
const effects={sun:'晴天生长 +5',fast:'每天生长 +5',dry:'每两天消耗一次基础水分',boost:'成熟后四邻生长 +5',slow:'成熟后四邻繁殖间隔 +1 天'};
const goals=[
  {name:'沙漠之花',amount:2,donor:'cactus',trait:'dry',type:'flower',text:'保有 2 株成熟的耐旱微光花'},
  {name:'极速绽放',amount:2,donor:'vine',trait:'fast',type:'flower',text:'保有 2 株成熟的速生微光花'},
  {name:'园艺试验',amount:3,donor:'cactus',text:'保有 3 株成熟嫁接株，至少 2 种后天性状'},
  {name:'共生花园',amount:2,donor:'honey',trait:'boost',neighbors:2,text:'保有 2 株成熟共生植株，各有至少 2 株四邻'},
  {name:'有序生长',amount:2,donor:'mushroom',trait:'slow',space:8,text:'保有 2 株成熟抑蔓植株，留出至少 8 格空地'}
];
const weather={
  sun:{name:'☀ 晴天',weight:40,info:'向阳生长 +5'},
  rain:{name:'☂ 小雨',weight:25,water:2,info:'全体补水 +2'},
  heat:{name:'♨ 干热',weight:15,cost:1,info:'额外耗水 1'},
  cloud:{name:'☁ 阴天',weight:15,growth:-5,info:'生长 −5'},
  rush:{name:'☔ 生长雨',weight:5,water:2,growth:10,info:'补水 +2，生长 +10'}
};
