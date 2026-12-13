// PYREDECK — your 30-card deck is your HP. Damage burns cards forever.
// 12 floors, 48-card pool, 3 energy, 3 bosses, 12 relics, 1 run.
import {POOL,RELICS,ENEMIES,FLOOR_KIND} from './cards.js';
import {cathedral,knight,duelist,cardFace,rr,txt,poly} from './art.js';

const cv=document.getElementById('game'),c=cv.getContext('2d');
const W=1280,H=720,qs=new URLSearchParams(location.search);
let seed=Number(qs.get('seed'))||20261213;
function rng(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a){return a[Math.floor(rng()*a.length)];}

// ---------- audio (procedural, no assets) ----------
let AC=null,muted=false;
function beep(f,d=.12,type='triangle',v=.16){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
  o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const sfx={play:()=>beep(660,.09,'triangle',.14),hit:()=>beep(140,.18,'sawtooth',.2),
  burn:()=>{beep(90,.35,'sawtooth',.22);beep(1200,.2,'square',.05);},
  block:()=>beep(330,.12,'sine',.18),win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22),i*110)),
  lose:()=>[392,311,233,155].forEach((f,i)=>setTimeout(()=>beep(f,.28,'sawtooth',.12),i*140))};

// ---------- state ----------
let S;
function starterDeck(){
  const names=['Char Cut','Char Cut','Cinder Arc','Ember Jab','Paper Edge','Ash Guard','Ash Guard','Soot Shield','Brace','Quick Bind'];
  const deck=[];for(let r=0;r<3;r++)for(const n of names)deck.push(POOL.find(p=>p.name===n));
  return deck; // exactly 30
}
function newRun(){
  S={screen:'combat',floor:1,deck:starterDeck(),burned:[],gold:90,relics:[],turn:1,
     energy:3,maxEnergy:3,block:0,str:0,strTurn:0,thorns:0,powers:{},played:0,
     draw:[],hand:[],discard:[],enemy:null,msg:'Your deck is your HP. Do not let it burn.',
     draft:[],shop:[],shake:0,flash:0,floaters:[],parts:[],hover:-1,best:Number(localStorage.getItem('pyre-best')||0),
     stats:{dealt:0,taken:0,cards:0},over:false,keepBlock:0,energyNext:0,freeFirst:false};
  startFloor(1);
}
function enemyFor(floor){
  const e=ENEMIES[floor-1],boss=[4,8,12].includes(floor),elite=[3,7,11].includes(floor);
  const hp=Math.round(e[2]*0.82*(boss?1.1:elite?1.08:1));
  const intent=e[3]-1;
  return {name:e[0],kind:e[1],hp,maxhp:hp,intent,baseIntent:intent,vuln:0,phase:1,boss,elite,turn:0};
}
function startFloor(f){
  S.floor=f;S.turn=1;S.block=S.relics.includes(5)?8:0;S.str=0;S.strTurn=0;S.thorns=S.relics.includes(1)?2:0;
  S.powers={};S.keepBlock=0;S.energyNext=0;
  const kind=FLOOR_KIND[f-1];
  if(kind==='shop'){S.screen='shop';makeShop();S.msg='Shop floor — gold buys cards, relics, and un-burning.';return;}
  if(kind==='forge'){S.screen='forge';S.msg='Forge floor — restore burned cards or upgrade your deck.';return;}
  S.screen='combat';S.enemy=enemyFor(f);
  S.draw=shuffle([...S.deck]);S.hand=[];S.discard=[];
  drawCards(5+(S.relics.includes(2)?1:0));
  S.energy=S.maxEnergy+(S.enemy.boss&&S.relics.includes(9)?1:0);S.freeFirst=S.relics.includes(10);
  S.msg=`Floor ${f}: ${S.enemy.name} intends ${S.enemy.intent}. Block it or burn.`;
}
function drawCards(n){for(let i=0;i<n;i++){if(!S.draw.length){S.draw=shuffle(S.discard);S.discard=[];}
  if(S.draw.length&&S.hand.length<8)S.hand.push(S.draw.pop());}}
function ash(){return S.burned.length;}
function alive(){return S.deck.length;}
function burnCards(n,why){
  const names=[];
  for(let i=0;i<n;i++){
    let from=null;
    if(S.draw.length)from=S.draw;else if(S.discard.length)from=S.discard;else if(S.hand.length)from=S.hand;
    else if(S.deck.length)from=S.deck; // exhausted cards still burn: no soft-lock
    if(!from)break;
    const card=from.splice(Math.floor(rng()*from.length),1)[0];
    if(from!==S.deck){const di=S.deck.indexOf(card);if(di>=0)S.deck.splice(di,1);}
    S.burned.push(card);names.push(card.name);
    burst(250,300,'#ff6b1a',10);
  }
  if(names.length){S.stats.taken+=names.length;floater(`🔥 BURNED: ${names.join(', ')}`,640,150,'#ff9e00',30);sfx.burn();S.shake=14;}
  if(alive()<=0&&S.screen==='combat')endRun(false);
  return names;
}
function restoreCards(n){
  let done=0;
  while(n-->0&&S.burned.length){const card=S.burned.pop();S.deck.push(card);S.discard.push(card);done++;}
  if(done)floater(`✚ RESTORED ${done} CARD${done>1?'S':''}`,640,150,'#7bf1ff',30);
  return done;
}
function floater(s,x,y,col,size=28){S.floaters.push({s,x,y,col,size,life:1.6});}
function burst(x,y,col,n=16){for(let i=0;i<n;i++)S.parts.push({x,y,vx:(rng()-.5)*420,vy:-rng()*320-40,life:.7+rng()*.6,col,r:2+rng()*4});}

function cardDamage(card){
  let d=card.dmg;const a=ash()*(S.powers.living?2:1);
  if(card.name==='Char Cut')d+=Math.floor(a/4);
  if(card.name==='Pyre Blade')d+=Math.floor(a/2);
  if(card.name==='Inferno')d+=a;
  if(card.name==='Kindle Strike'&&a>=10)d+=2;
  if(card.name==='Thorn Riposte')d+=Math.floor(S.block/3);
  if(card.name==='Judgement')d+=S.block;
  if(card.name==='Executioner'&&S.enemy&&S.enemy.hp<S.enemy.maxhp*.4)d*=2;
  if(S.relics.includes(6)&&a>=10&&card.kind==='atk')d+=1;
  if(S.relics.includes(7)&&alive()<=20&&card.kind==='atk')d+=2;
  return d+S.str+S.strTurn;
}
function playCard(i){
  if(S.screen!=='combat'||S.over)return;
  const card=S.hand[i];if(!card)return;
  const cost=(S.freeFirst&&i===0)?0:card.cost;
  if(cost>S.energy){S.msg='Not enough energy.';beep(180,.1,'square',.1);return;}
  if(card.name==='Last Page'&&alive()>15){S.msg='Last Page needs deck ≤15. Thin yourself first.';return;}
  S.energy-=cost;S.freeFirst=false;S.hand.splice(i,1);S.played++;S.stats.cards++;
  if(S.relics.includes(0)&&S.played%10===0){S.energy++;floater('🧭 +1 ENERGY',300,470,'#ffd166',26);}
  const e=S.enemy;let dealt=0;
  const hit=(mult=1)=>{let d=Math.max(0,Math.round(cardDamage(card)*mult*(e.vuln>0?1.5:1)));
    e.hp-=d;dealt+=d;S.stats.dealt+=d;burst(920,300,'#ffd166',18);S.flash=.25;S.shake=8;sfx.hit();
    floater(`-${d}`,920,210,'#ffd166',44);};
  if(card.kind==='atk'){
    if(card.name==='Paper Edge'){hit(.5);hit(.5);}
    else if(card.name==='Sleight Storm'){hit(.34);hit(.33);hit(.33);}
    else hit();
    if(card.name==='Ash Dart')e.vuln+=2;
    if(card.name==='Coal Toss')burnCards(1);
    if(card.name==='Glass Cannon')burnCards(2);
    if(card.name==='Ember Jab'&&alive()<=20)drawCards(1);
    if(card.name==='Razor Page'){if(S.hand.length)S.discard.push(S.hand.pop());drawCards(1);}
    if(card.name==='Spark Flick')S.energyNext+=1;
    if(card.name==='Wildfire Waltz')drawCards(3);
    if(card.name==='Crown of Cinders')restoreCards(3);
    if(card.name==='Soot Lash')gainBlock(4);
  }
  if(card.blk)gainBlock(card.blk+(card.name==='Ember Veil'?Math.floor(ash()/5):0));
  if(card.name==='Soot Shield')S.thorns+=2;
  if(card.name==='Ward Sigil')S.thorns+=3;
  if(card.name==='Mirror Ward')S.powers.mirror=true;
  if(card.name==='Iron Bookmark')S.keepBlock+=2;
  switch(card.name){
    case 'Quick Bind':drawCards(2);if(S.hand.length)S.discard.push(S.hand.pop());break;
    case 'Rekindle':restoreCards(2);break;
    case 'Phoenix Margin':restoreCards(4);break;
    case 'Perfect Binding':restoreCards(99);break;
    case 'Thin the Deck':burnCards(1);S.energy+=1;break;
    case 'Second Wind':drawCards(3);break;
    case 'Stoke':S.strTurn+=2;break;
    case 'Fever Draw':drawCards(4);burnCards(1);break;
    case 'Cinder Harvest':S.energy+=Math.floor(ash()/6);break;
    case 'Burn the Library':burnCards(5);S.str+=5;break;
    case 'Zero Margin':S.energy=S.hand.length;break;
    case 'Thorn Cathedral':S.thorns+=4;S.powers.thorn=true;break;
    case 'Ash Engine':S.powers.engine=true;break;
    case 'Vow of Thorns':S.powers.vow=true;break;
    case 'Living Pyre':S.powers.living=true;break;
    case 'Heart of Coals':S.str+=3;S.powers.heart=true;break;
    case 'Stone Psalm':S.powers.psalm=true;break;
  }
  if(!['Perfect Binding','Zero Margin'].includes(card.name))S.discard.push(card);
  sfx.play();
  S.msg=`${card.name}${dealt?` dealt ${dealt}`:''}. Intent ${e.intent} vs block ${S.block} → ${Math.max(0,e.intent-S.block)} burn.`;
  if(e.hp<=0)winFloor();
}
function gainBlock(n){
  if(S.relics.includes(8))n+=2;
  S.block+=n;if(S.powers.vow)S.thorns+=2;sfx.block();floater(`🛡 +${n} BLOCK`,300,420,'#7bf1ff',28);
}
function endTurn(){
  if(S.screen!=='combat'||S.over)return;
  const e=S.enemy;e.turn++;
  let dmg=e.intent;
  if(S.powers.mirror){const ref=Math.floor(dmg/2);e.hp-=ref;floater(`🪞 REFLECT ${ref}`,920,240,'#7bf1ff',30);}
  const through=Math.max(0,dmg-S.block);
  if(S.thorns>0&&dmg>0){e.hp-=S.thorns;floater(`🌵 THORNS ${S.thorns}`,920,280,'#95d5b2',26);}
  S.block=S.keepBlock;S.keepBlock=0;S.strTurn=0;
  if(through>0){S.msg=`${e.name} hits for ${dmg}: ${through} cards burn!`;burnCards(through);}
  else S.msg=`Blocked all ${dmg}. Your deck survives intact.`;
  if(e.hp<=0){winFloor();return;}
  if(S.over)return;
  // next intent: pattern with phase-2 boss surge
  if(e.boss&&e.phase===1&&e.hp<e.maxhp/2){e.phase=2;e.baseIntent+=5;floater('⚠ PHASE 2 — INTENT +5',920,140,'#ff4d6d',34);}
  if(e.turn%3===0){e.baseIntent+=2;floater('⚠ ENRAGE — INTENT +2',905,240,'#ff4d6d',26);} // anti-stall
  e.intent=Math.max(3,e.baseIntent+Math.floor(rng()*7)-2+(e.turn%3===0?4:0));
  if(e.vuln>0)e.vuln--;
  S.discard.push(...S.hand);S.hand=[];drawCards(5);
  S.turn++;S.energy=S.maxEnergy+S.energyNext+(S.powers.engine&&ash()>=8?1:0);S.energyNext=0;
  S.freeFirst=S.relics.includes(10);
  if(S.powers.psalm)S.block+=6;
  if(S.powers.heart)burnCards(1);
}
function winFloor(){
  const e=S.enemy;const reward=Math.round((e.boss?90:e.elite?55:32)*(S.relics.includes(3)?1.25:1));
  S.gold+=reward;burst(920,300,'#ffd166',60);sfx.win();
  if(S.relics.includes(4))restoreCards(1);
  if(S.floor>=12){endRun(true);return;}
  if(e.elite||e.boss){const avail=RELICS.map((r,i)=>i).filter(i=>!S.relics.includes(i));
    if(avail.length){const ri=pick(avail);S.relics.push(ri);floater(`RELIC: ${RELICS[ri][0]}`,640,120,'#ffd166',32);}}
  S.screen='draft';
  const n=S.relics.includes(11)?4:3;S.draft=[];
  while(S.draft.length<n){const card=pick(POOL);if(!S.draft.includes(card))S.draft.push(card);}
  S.msg=`${e.name} falls. +${reward} gold. Draft 1 — or skip to stay thin and deadly.`;
}
function makeShop(){
  S.shop=[];while(S.shop.length<3){const card=pick(POOL);if(!S.shop.find(s=>s.card===card))S.shop.push({card,price:35+POOL.indexOf(card)%40});}
  const avail=RELICS.map((r,i)=>i).filter(i=>!S.relics.includes(i));
  S.shopRelic=avail.length?pick(avail):null;
}
function nextFloor(){startFloor(Math.min(12,S.floor+1));}
function endRun(won){
  S.over=true;S.screen=won?'win':'death';
  S.best=Math.max(S.best,S.floor);localStorage.setItem('pyre-best',String(S.best));
  if(won)sfx.win();else sfx.lose();
}
function rank(){const score=S.floor*10+alive()*2+S.stats.dealt/20-ash();
  return S.screen==='win'?(score>190?'S':score>160?'A':score>130?'B':'C'):(S.floor>=10?'B':S.floor>=7?'C':'D');}

// ---------- shot staging (real states, same render path) ----------
function stage(shot){
  newRun();
  if(shot==='hero'||shot==='boss'){
    S.floor=shot==='boss'?12:7;S.enemy=enemyFor(S.floor);
    if(shot==='boss'){S.enemy.hp=64;S.enemy.phase=2;S.enemy.intent=22;S.gold=210;S.relics=[0,1,4,9];}
    else{S.enemy.hp=55;S.enemy.intent=14;S.gold=140;S.relics=[0,1,4,7];}
    // burn exactly 12 (hero) / 9 (boss) named cards into the ledger
    const burnN=shot==='boss'?9:12;
    for(let i=0;i<burnN;i++){const card=S.deck.pop();S.burned.push(card);}
    S.draw=shuffle([...S.deck]);
    const want=shot==='boss'?['Inferno','Pyre Blade','Aegis of Ash','Crown of Cinders','Sleight Storm']
                             :['Char Cut','Pyre Blade','Soot Shield','Inferno','Ash Guard'];
    S.hand=want.map(n=>POOL.find(p=>p.name===n));
    S.discard=S.deck.slice(0,5);S.draw=S.deck.slice(5,13);
    S.energy=3;S.block=7;S.thorns=2;S.turn=3;S.screen='combat';
    S.msg=shot==='boss'?'Phase 2: intent 22 vs block 7 — 15 cards would burn. Kill it now.'
                      :'Intent 14 vs block 7: 7 cards will BURN. Ash power +4.';
  }else if(shot==='draft'){
    S.floor=7;S.gold=168;S.relics=[0,4,7];
    for(let i=0;i<8;i++)S.burned.push(S.deck.pop());
    S.draft=['Inferno','Mirror Ward','Phoenix Margin'].map(n=>POOL.find(p=>p.name===n));
    S.screen='draft';S.msg='Elite falls. +55 gold. Draft 1 — or skip to stay thin and deadly.';
  }else if(shot==='win'){
    S.floor=12;S.gold=264;S.relics=[0,1,4,7,9,11];S.stats={dealt:612,taken:11,cards:74};
    for(let i=0;i<11;i++)S.burned.push(S.deck.pop());
    S.screen='win';S.over=true;S.best=12;S.msg='The tower is ash. Your deck survived.';
  }else if(shot==='death'){
    S.floor=9;S.stats={dealt:388,taken:30,cards:51};
    while(S.deck.length)S.burned.push(S.deck.pop());
    S.screen='death';S.over=true;S.best=Math.max(S.best,9);S.msg='Every card burned. Press R to run it back.';
  }else if(shot==='shop'){
    S.floor=5;S.gold=186;S.relics=[3,8];
    for(let i=0;i<6;i++)S.burned.push(S.deck.pop());
    makeShop();S.screen='shop';S.msg='Shop floor — gold buys cards, relics, and un-burning.';
  }
}

// ---------- render ----------
let buttons=[];
function button(x,y,w,h,label,fn,col='#ffb703',fg='#2a1500',size=30){
  rr(c,x,y,w,h,18);c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle='#12081f';c.stroke();
  const ls=label.split('\n');ls.forEach((l,i)=>txt(c,l,x+w/2,y+h/2+1+(i-(ls.length-1)/2)*(size+6),size,fg));
  buttons.push({x,y,w,h,fn});
}
function hud(){
  // top ribbon countline — one bar, giant numbers
  c.fillStyle='rgba(10,4,26,.92)';c.fillRect(0,0,W,64);
  c.fillStyle='#ffb703';c.fillRect(0,64,W,5);
  txt(c,'PYREDECK',16,33,34,'#ffd166','left');
  const items=[['FLOOR',`${S.floor}/12`,'#fff'],['DECK=HP',`${alive()}/30`,'#7bf1ff'],
    ['ENERGY',`${S.energy}/3`,'#ffe29a'],['ASH',String(ash()),'#ff9e00'],
    ['INTENT',S.enemy&&S.screen==='combat'?String(S.enemy.intent):'—','#ff4d6d'],
    ['GOLD',String(S.gold),'#ffd166'],['RELICS',String(S.relics.length),'#c77dff']];
  let x=238;for(const [k,v,col] of items){txt(c,k,x,20,15,'#b8a9d9','left');txt(c,v,x,45,32,col,'left');x+=k.length>5?158:128;}
  // left deck-HP tower: literal stacked cards, alive cyan / burned charred
  const tx=18,ty=92;
  rr(c,tx,ty,196,392,18);c.fillStyle='rgba(10,4,26,.88)';c.fill();c.lineWidth=4;c.strokeStyle='#7bf1ff';c.stroke();
  txt(c,'DECK = HP',tx+98,ty+28,30,'#7bf1ff');
  txt(c,`${alive()} alive · ${ash()} burned`,tx+98,ty+56,18,'#ffffff');
  for(let i=0;i<30;i++){const col=i%6,row=Math.floor(i/6),mx=tx+16+col*29,my=ty+72+row*40;
    const dead=i>=alive();
    rr(c,mx,my,24,34,5);c.fillStyle=dead?'#3a0d12':'#19c2d8';c.fill();
    c.lineWidth=2;c.strokeStyle=dead?'#ff4d6d':'#bffbff';c.stroke();
    txt(c,dead?'✕':'≡',mx+12,my+18,15,dead?'#ff4d6d':'#06303a');}
  txt(c,'🔥 ASH LEDGER',tx+98,ty+292,20,'#ff9e00');
  const names=S.burned.slice(-3).map(b=>b.name);
  if(!names.length)txt(c,'nothing burned yet',tx+98,ty+322,16,'#b8a9d9');
  names.forEach((n,i)=>{txt(c,'✕ '+n,tx+98,ty+320+i*24,17,'#ff8fa3');
    c.strokeStyle='#ff4d6d';c.lineWidth=2;c.beginPath();c.moveTo(tx+34,ty+320+i*24);c.lineTo(tx+162,ty+320+i*24);c.stroke();});
  // relic row under tower
  S.relics.slice(0,6).forEach((ri,i)=>{const rx=44+i*34,ry=516;
    c.beginPath();c.arc(rx,ry,16,0,7);c.fillStyle='#2a1650';c.fill();c.lineWidth=3;c.strokeStyle='#ffd166';c.stroke();
    txt(c,RELICS[ri][2],rx,ry+1,17,'#fff');});
  // right tower map: 12 rooms, boss crowned, you are here
  const mx=W-36;
  rr(c,mx-26,76,52,442,16);c.fillStyle='rgba(10,4,26,.82)';c.fill();c.lineWidth=3;c.strokeStyle='#7b6aa8';c.stroke();
  txt(c,'MAP',mx,92,15,'#b8a9d9');
  for(let f=12;f>=1;f--){const y=118+(12-f)*34,kind=FLOOR_KIND[f-1];
    const cur=f===S.floor,done=f<S.floor;
    c.beginPath();c.arc(mx,y,cur?19:14,0,7);
    c.fillStyle=cur?'#ffd166':done?'#3d2066':kind==='boss'?'#b5179e':'#241040';c.fill();
    c.lineWidth=cur?5:3;c.strokeStyle=cur?'#fff':'#7b6aa8';c.stroke();
    txt(c,kind==='boss'?'👑':kind==='elite'?'★':kind==='shop'?'🛒':kind==='forge'?'🔨':'⚔',mx,y+1,cur?19:14,'#fff');
    txt(c,String(f),mx-30,y,15,cur?'#ffd166':'#8f7fc0','right');
    if(f>1){c.strokeStyle='rgba(184,169,217,.4)';c.lineWidth=3;c.beginPath();c.moveTo(mx,y+15);c.lineTo(mx,y+20);c.stroke();}}
  // bottom message ribbon
  c.fillStyle='rgba(10,4,26,.92)';c.fillRect(0,H-40,W,40);
  txt(c,S.msg,W/2,H-19,21,'#ffffff');
  txt(c,'Click/1-8 · E · R · M',116,H-62,13,'rgba(255,255,255,.65)');
}
function burnForecast(){
  if(S.screen!=='combat'||!S.enemy)return;
  const through=Math.max(0,S.enemy.intent-S.block);
  // giant cause-effect banner
  const bw=548,bx=222,by=76;
  rr(c,bx,by,bw,58,29);c.fillStyle=through>0?'rgba(120,10,20,.94)':'rgba(6,80,60,.94)';c.fill();
  c.lineWidth=4;c.strokeStyle=through>0?'#ff4d6d':'#2ee6a8';c.stroke();
  txt(c,through>0?`⚔ INTENT ${S.enemy.intent} vs BLOCK ${S.block} → ${through} CARDS BURN 🔥`
                 :`🛡 INTENT ${S.enemy.intent} vs BLOCK ${S.block} → DECK SAFE`,
      bx+bw/2,by+30,25,'#ffffff');
  // dashed arrow enemy -> deck tower
  c.save();c.strokeStyle='#ff4d6d';c.lineWidth=5;c.setLineDash([12,10]);
  c.beginPath();c.moveTo(830,250);c.quadraticCurveTo(560,150,225,250);c.stroke();c.setLineDash([]);
  poly(c,[[225,250],[258,232],[252,270]],'#ff4d6d');
  txt(c,'damage burns your deck',540,212,22,'#ffb3c1');c.restore();
}
function drawCombat(t){
  cathedral(c,W,H,t);
  duelist(c,330,306,.88,t);
  txt(c,`YOU · 🛡 BLOCK ${S.block}`,116,540,19,'#7bf1ff');
  // energy orbs
  for(let i=0;i<3;i++){c.beginPath();c.arc(52+i*44,578,16,0,7);
    c.fillStyle=i<S.energy?'#ffd166':'#3d2066';c.fill();c.lineWidth=4;c.strokeStyle='#12081f';c.stroke();
    if(i<S.energy)txt(c,'⚡',52+i*44,579,17,'#7a4a00');}
  if(S.enemy){
    knight(c,905,336,S.enemy.boss?1.02:.94,t,S.enemy.boss);
    txt(c,S.enemy.name+(S.enemy.boss?' 👑':S.enemy.elite?' ★':''),960,102,34,'#ffffff');
    // HP bar
    rr(c,800,122,320,30,15);c.fillStyle='#2a0a18';c.fill();c.lineWidth=4;c.strokeStyle='#ff4d6d';c.stroke();
    const frac=Math.max(0,S.enemy.hp/S.enemy.maxhp);
    if(frac>0){rr(c,804,126,312*frac,22,11);c.fillStyle='#ff2e63';c.fill();}
    txt(c,`HP ${Math.max(0,S.enemy.hp)}/${S.enemy.maxhp}`,960,138,20,'#ffffff');
    // intent bubble
    const through=Math.max(0,S.enemy.intent-S.block);
    rr(c,972,222,196,88,24);c.fillStyle='rgba(120,10,20,.95)';c.fill();c.lineWidth=5;c.strokeStyle='#ffd166';c.stroke();
    txt(c,`⚔ INTENT ${S.enemy.intent}`,1070,250,31,'#ffffff');
    txt(c,through>0?`🔥 BURNS ${through}!`:'🛡 BLOCKED',1070,284,21,'#ffe29a');
    if(S.enemy.vuln>0)txt(c,`vulnerable ${S.enemy.vuln}`,905,166,19,'#c77dff');
  }
  burnForecast();
  // hand: huge fanned cards
  const n=S.hand.length,cw=164,ch=236;
  S.hand.forEach((card,i)=>{
    const spread=Math.min(166,830/Math.max(1,n));
    const x=620+(i-(n-1)/2)*spread,y=562-Math.abs(i-(n-1)/2)*8;
    const rot=(i-(n-1)/2)*.045;
    cardFace(c,x,y,cw,ch,card,{rot,hover:S.hover===i,playable:card.cost<=S.energy||(S.freeFirst&&i===0),ash:ash(),idx:i});
    buttons.push({x:x-cw/2,y:y-ch/2,w:cw,h:ch,fn:()=>playCard(i),card:i});
  });
  txt(c,`draw ${S.draw.length} · discard ${S.discard.length}`,116,612,15,'rgba(255,255,255,.85)');
  txt(c,`turn ${S.turn} · STR ${S.str+S.strTurn} · thorns ${S.thorns}`,116,634,15,'rgba(255,255,255,.85)');
  button(1018,356,192,68,'END TURN ⏎',endTurn,'#ffb703','#2a1500',28);
  hud();
}
function panelTitle(big,sub){
  cathedral(c,W,H,performance.now()/1000);
  rr(c,240,84,800,120,26);c.fillStyle='rgba(10,4,26,.9)';c.fill();c.lineWidth=5;c.strokeStyle='#ffd166';c.stroke();
  txt(c,big,W/2,128,big.length>30?38:big.length>24?44:52,'#ffd166');txt(c,sub,W/2,176,23,'#ffffff');
}
function drawDraft(){
  panelTitle(`FLOOR ${S.floor} CLEARED — DRAFT 1 OF ${S.draft.length}`,
    `Deck ${alive()}/30 · ash ${ash()} · gold ${S.gold} · thinner deck = harder hits, faster death`);
  S.draft.forEach((card,i)=>{const x=W/2+(i-(S.draft.length-1)/2)*252;
    cardFace(c,x,408,224,300,card,{hover:S.hover===i,ash:ash()});
    buttons.push({x:x-112,y:258,w:224,h:300,fn:()=>{S.deck.push(card);S.msg=`Drafted ${card.name}. Deck now ${alive()}.`;nextFloor();},card:i});});
  button(W/2-190,592,380,62,'SKIP — STAY THIN ✂',()=>{S.msg='Skipped. Thin and deadly.';nextFloor();},'#0e7c86','#ffffff',27);
  hud();
}
function drawShop(){
  panelTitle('🛒 THE ASH MARKET',`Gold ${S.gold} · deck ${alive()}/30 · ash ${ash()} burned`);
  S.shop.forEach((s,i)=>{const x=330+i*252;
    cardFace(c,x,392,224,300,s.card,{hover:S.hover===i,ash:ash(),playable:S.gold>=s.price});
    button(x-80,556,160,52,`${s.price} gold`,()=>{if(S.gold>=s.price){S.gold-=s.price;S.deck.push(s.card);S.shop.splice(i,1);S.msg=`Bought ${s.card.name}.`;}else S.msg='Not enough gold.';},'#ffd166','#2a1500',24);});
  button(180,620,400,56,'✚ UN-BURN 3 CARDS · 60g',()=>{if(S.gold>=60&&ash()){S.gold-=60;restoreCards(3);}else S.msg='Need 60 gold and burned cards.';},'#0e7c86','#fff',24);
  if(S.shopRelic!==null)button(700,620,400,56,`${RELICS[S.shopRelic][2]} RELIC · 90g`,()=>{
    if(S.gold>=90){S.gold-=90;S.relics.push(S.shopRelic);S.msg=`Relic: ${RELICS[S.shopRelic][0]} — ${RELICS[S.shopRelic][1]}`;S.shopRelic=null;}else S.msg='Need 90 gold.';},'#7b2cbf','#fff',24);
  button(1052,470,196,72,'LEAVE →',nextFloor,'#ffb703','#2a1500',28);
  hud();
}
function drawForge(){
  panelTitle('🔨 THE FORGE',`Deck ${alive()}/30 · ash ${ash()} burned · gold ${S.gold}`);
  button(300,330,300,120,'✚ RESTORE\n5 BURNED',()=>{restoreCards(5);nextFloor();},'#0e7c86','#fff',32);
  button(680,330,300,120,'⚔ +3 STRENGTH\nFOREVER',()=>{S.str+=3;S.msg='Forged: +3 strength.';nextFloor();},'#c81d25','#fff',32);
  txt(c,'One choice. The tower does not wait.',W/2,540,26,'#ffffff');
  hud();
}
function drawEnd(won){
  panelTitle(won?'👑 THE INDEX BURNS — YOU WIN':'💀 DECK BURNED TO ZERO',
    won?`12 floors · ${alive()} cards survived · ${ash()} burned · rank ${rank()}`
       :`Fell on floor ${S.floor}/12 · ${ash()} cards burned · rank ${rank()}`);
  const lines=[`Damage dealt ${S.stats.dealt} · cards played ${S.stats.cards} · gold ${S.gold}`,
    `Relics ${S.relics.length}: ${S.relics.slice(0,3).map(i=>RELICS[i][0]).join(', ')||'none'}`,
    `Ash ledger: ${S.burned.slice(-4).map(b=>b.name).join(', ')||'empty'}`,
    `Best floor ${S.best}/12 · seed ${seed}`];
  lines.forEach((l,i)=>txt(c,l,W/2,300+i*52,l.length>52?21:26,'#ffffff'));
  txt(c,rank(),W/2,540,110,won?'#ffd166':'#ff4d6d');
  button(W/2-170,600,340,64,'↻ NEW RUN (R)',()=>newRun(),'#ffb703','#2a1500',30);
  hud();
}
function frame(now){
  const t=now/1000;buttons=[];
  c.save();
  if(S.shake>0){c.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);S.shake*=.86;if(S.shake<.5)S.shake=0;}
  if(S.screen==='combat')drawCombat(t);
  else if(S.screen==='draft')drawDraft();
  else if(S.screen==='shop')drawShop();
  else if(S.screen==='forge')drawForge();
  else drawEnd(S.screen==='win');
  if(S.flash>0){c.fillStyle=`rgba(255,220,150,${S.flash})`;c.fillRect(0,0,W,H);S.flash*=.8;}
  // particles + floaters
  S.parts=S.parts.filter(p=>p.life>0);
  for(const p of S.parts){p.x+=p.vx/60;p.y+=p.vy/60;p.vy+=500/60;p.life-=1/60;
    c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}
  c.globalAlpha=1;
  S.floaters=S.floaters.filter(f=>f.life>0);
  for(const f of S.floaters){f.y-=34/60;f.life-=1/60;c.globalAlpha=Math.min(1,f.life);
    txt(c,f.s,f.x,f.y,f.size,f.col);}
  c.globalAlpha=1;c.restore();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function pos(ev){const r=cv.getBoundingClientRect();
  return {x:(ev.clientX-r.left)*W/r.width,y:(ev.clientY-r.top)*H/r.height};}
cv.addEventListener('mousemove',ev=>{const p=pos(ev);S.hover=-1;
  for(const b of buttons)if(b.card!==undefined&&p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h)S.hover=b.card;});
cv.addEventListener('click',ev=>{const p=pos(ev);
  for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];
    if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h){b.fn();return;}}});
addEventListener('keydown',ev=>{
  const k=ev.key.toLowerCase();
  if(k>='1'&&k<='8')playCard(Number(k)-1);
  else if(k==='e'||k==='enter')endTurn();
  else if(k==='r')newRun();
  else if(k==='m'){muted=!muted;S.msg=muted?'Muted.':'Sound on.';}
});

// ---------- autopilot fuzz (?sim=N) ----------
function simulate(runs){
  let wins=0,floors=0,stuck=0;const stuckAt=[];
  for(let r=0;r<runs;r++){
    seed=9000+r*7919;newRun();let guard=0;
    while(!S.over&&guard++<3000){
      if(S.screen==='combat'){
        let acted=true,inner=0;
        while(acted&&inner++<12&&S.screen==='combat'){
          acted=false;
          const order=S.hand.map((card,i)=>[card,i]).sort((a,b)=>
            (S.enemy.intent>S.block?(b[0].blk-a[0].blk):(cardDamage(b[0])-cardDamage(a[0]))));
          for(const [card,i] of order){if(card.cost<=S.energy){const before=S.hand.length;playCard(i);
            if(S.hand.length<before||S.screen!=='combat'){acted=true;break;}}}
        }
        if(S.screen==='combat')endTurn();
      }else if(S.screen==='draft'){S.deck.push(S.draft[0]);nextFloor();}
      else if(S.screen==='shop'||S.screen==='forge')nextFloor();
      else break;
    }
    if(guard>=3000){stuck++;stuckAt.push({r,floor:S.floor,screen:S.screen,alive:alive(),ash:ash(),ehp:S.enemy?S.enemy.hp:null,turn:S.turn,hand:S.hand.length,draw:S.draw.length,discard:S.discard.length});}
    if(S.screen==='win')wins++;
    floors+=S.floor;
  }
  return {runs,wins,avgFloor:+(floors/runs).toFixed(2),stuck,stuckAt};
}

const shot=qs.get('shot');
if(qs.get('sim')){const res=simulate(Number(qs.get('sim'))||100);
  document.title='SIM '+JSON.stringify(res);console.log('SIM',JSON.stringify(res));stage('hero');}
else if(shot)stage(shot);
else newRun();
requestAnimationFrame(frame);
