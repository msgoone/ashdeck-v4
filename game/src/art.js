// PYREDECK art: full-bleed furnace cathedral, chunky silhouettes, no blobs.
export function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
export function txt(c,s,x,y,size,color,align='center',weight=900){c.fillStyle=color;c.font=`${weight} ${size}px system-ui,Segoe UI,Arial,sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
export function poly(c,pts,fill,stroke,lw=3){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}

export function cathedral(c,W,H,t){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b0f3a');g.addColorStop(.55,'#3a1245');g.addColorStop(1,'#12081f');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // giant stained-glass arch window, center
  const cx=W/2,top=54,ww=470,hh=430;
  c.save();c.beginPath();c.moveTo(cx-ww/2,top+hh);c.lineTo(cx-ww/2,top+150);
  c.quadraticCurveTo(cx-ww/2,top,cx,top-18);c.quadraticCurveTo(cx+ww/2,top,cx+ww/2,top+150);
  c.lineTo(cx+ww/2,top+hh);c.closePath();c.clip();
  const wg=c.createLinearGradient(0,top,0,top+hh);wg.addColorStop(0,'#ffd166');wg.addColorStop(.45,'#ff7b33');wg.addColorStop(1,'#7b1e5a');
  c.fillStyle=wg;c.fillRect(cx-ww/2,top-20,ww,hh+30);
  // glass panes
  const cols=['#ffe29a','#ffb347','#ff6b6b','#c77dff','#4cc9f0','#ffd166'];
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){c.globalAlpha=.22;c.fillStyle=cols[(i+j*2)%6];
    c.fillRect(cx-ww/2+i*ww/6+3,top+j*hh/5+3,ww/6-6,hh/5-6);}
  c.globalAlpha=1;
  // rose window
  c.beginPath();c.arc(cx,top+128,74,0,7);c.fillStyle='#fff3b0';c.fill();c.lineWidth=10;c.strokeStyle='#2a1245';c.stroke();
  for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.05;c.beginPath();c.arc(cx+Math.cos(a)*44,top+128+Math.sin(a)*44,24,0,7);
    c.fillStyle=cols[i%6];c.fill();c.lineWidth=5;c.strokeStyle='#2a1245';c.stroke();}
  c.beginPath();c.arc(cx,top+128,20,0,7);c.fillStyle='#ff5400';c.fill();
  // mullions
  c.strokeStyle='#24103f';c.lineWidth=9;
  for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(cx+i*78,top);c.lineTo(cx+i*78,top+hh);c.stroke();}
  for(let j=1;j<5;j++){c.beginPath();c.moveTo(cx-ww/2,top+j*hh/5);c.lineTo(cx+ww/2,top+j*hh/5);c.stroke();}
  c.restore();
  c.beginPath();c.moveTo(cx-ww/2,top+hh);c.lineTo(cx-ww/2,top+150);
  c.quadraticCurveTo(cx-ww/2,top,cx,top-18);c.quadraticCurveTo(cx+ww/2,top,cx+ww/2,top+150);
  c.lineTo(cx+ww/2,top+hh);c.strokeStyle='#0d0620';c.lineWidth=16;c.stroke();
  // side pillars + banners + torches
  for(const sx of [86,W-86]){
    const pg=c.createLinearGradient(sx-52,0,sx+52,0);pg.addColorStop(0,'#241040');pg.addColorStop(.5,'#4a2a72');pg.addColorStop(1,'#1a0b33');
    c.fillStyle=pg;c.fillRect(sx-52,40,104,470);
    c.fillStyle='#ffd166';c.fillRect(sx-62,40,124,20);c.fillRect(sx-62,486,124,20);
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=4;
    for(let y=110;y<480;y+=62){c.beginPath();c.moveTo(sx-52,y);c.lineTo(sx+52,y);c.stroke();}
    // banner
    poly(c,[[sx-34,78],[sx+34,78],[sx+34,238],[sx,204],[sx-34,238]],sx<W/2?'#0e7c86':'#b5179e','#0d0620',4);
    txt(c,sx<W/2?'♠':'♦',sx,140,54,'#ffe29a');
    // torch flame
    const fl=1+Math.sin(t*9+sx)*.14;
    c.save();c.translate(sx+(sx<W/2?72:-72),300);c.scale(fl,fl);
    poly(c,[[0,-52],[20,-8],[10,26],[-10,26],[-20,-8]],'#ff9e00');
    poly(c,[[0,-30],[11,0],[5,20],[-5,20],[-11,0]],'#ffe29a');c.restore();
    c.fillStyle='#3a2410';c.fillRect(sx+(sx<W/2?66:-78),322,12,54);
  }
  // perspective checkered floor with lava cracks
  const fy=500;
  for(let r=0;r<4;r++)for(let i=0;i<12;i++){
    const y1=fy+r*55,y2=y1+55,spread1=90+r*70,spread2=90+(r+1)*70;
    const x1=-spread1+i*(W+2*spread1)/12,x2=-spread2+i*(W+2*spread2)/12;
    const x1b=-spread1+(i+1)*(W+2*spread1)/12,x2b=-spread2+(i+1)*(W+2*spread2)/12;
    poly(c,[[x1,y1],[x1b,y1],[x2b,y2],[x2,y2]],(i+r)%2?'#2a1650':'#3d2066');
  }
  c.strokeStyle='#ff6b1a';c.lineWidth=3;c.globalAlpha=.8;
  for(let i=0;i<7;i++){c.beginPath();let x=120+i*170,y=540+((i*37)%120);c.moveTo(x,y);
    c.lineTo(x+36,y+14);c.lineTo(x+58,y+4);c.lineTo(x+104,y+22);c.stroke();}
  c.globalAlpha=1;
  // embers
  for(let i=0;i<46;i++){const ex=(i*173+t*(18+i%5*7))%W,ey=H-((i*97+t*(26+i%7*9))%560);
    c.globalAlpha=.35+.55*Math.abs(Math.sin(t*3+i));c.fillStyle=i%3?'#ffb347':'#ff5400';
    c.beginPath();c.arc(ex,ey,2+(i%3),0,7);c.fill();}
  c.globalAlpha=1;
  // vignette
  const v=c.createRadialGradient(cx,330,300,cx,330,820);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');
  c.fillStyle=v;c.fillRect(0,0,W,H);
}

export function knight(c,x,y,s,t,boss){
  c.save();c.translate(x,y+Math.sin(t*2.2)*4);c.scale(s,s);
  // shadow + cape
  c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,196,128,24,0,0,7);c.fill();
  poly(c,[[-86,-70],[86,-70],[128,196],[38,168],[0,198],[-46,166],[-128,196]],boss?'#5a0f2e':'#3d0c4d','#12041f',5);
  // legs / sabatons
  poly(c,[[-58,96],[-16,96],[-12,182],[-66,182]],'#2b2d5c','#0d0620',4);
  poly(c,[[16,96],[58,96],[70,182],[14,182]],'#2b2d5c','#0d0620',4);
  poly(c,[[-70,178],[-6,178],[6,200],[-84,200]],'#17173a','#0d0620',4);
  poly(c,[[8,178],[74,178],[90,200],[0,200]],'#17173a','#0d0620',4);
  // torso armor plates
  const ag=c.createLinearGradient(-90,0,90,0);ag.addColorStop(0,'#3a3f8f');ag.addColorStop(.5,'#7b7fd4');ag.addColorStop(1,'#2b2d5c');
  poly(c,[[-88,-84],[88,-84],[66,104],[-66,104]],ag,'#0d0620',6);
  poly(c,[[-88,-84],[0,-60],[0,104],[-66,104]],'rgba(255,255,255,.14)');
  c.strokeStyle='#17173a';c.lineWidth=5;
  for(const yy of [-34,6,46,82]){c.beginPath();c.moveTo(-78,yy);c.lineTo(78,yy);c.stroke();}
  // furnace core
  const pulse=1+Math.sin(t*5)*.08;
  c.save();c.translate(0,8);c.scale(pulse,pulse);
  c.beginPath();c.arc(0,0,40,0,7);c.fillStyle='#ff5400';c.fill();c.lineWidth=7;c.strokeStyle='#ffd166';c.stroke();
  c.beginPath();c.arc(0,0,22,0,7);c.fillStyle='#ffe29a';c.fill();
  poly(c,[[0,-30],[13,4],[5,24],[-6,24],[-13,2]],'#ff9e00');c.restore();
  // pauldrons
  for(const d of [-1,1]){
    c.beginPath();c.arc(d*96,-72,52,Math.PI*.95,Math.PI*2.05);c.closePath();
    c.fillStyle=d<0?'#565bd6':'#b5179e';c.fill();c.lineWidth=6;c.strokeStyle='#0d0620';c.stroke();
    for(let i=0;i<3;i++)poly(c,[[d*(70+i*22),-112],[d*(82+i*22),-146],[d*(94+i*22),-110]],'#ffd166','#0d0620',3);
    // arms
    poly(c,[[d*92,-48],[d*128,-30],[d*118,74],[d*82,66]],'#33377d','#0d0620',5);
    c.beginPath();c.arc(d*104,82,24,0,7);c.fillStyle='#22245c';c.fill();c.lineWidth=5;c.strokeStyle='#0d0620';c.stroke();
  }
  // shield (left)
  poly(c,[[-158,-26],[-96,-44],[-96,72],[-127,118],[-158,72]],'#0e7c86','#0d0620',6);
  txt(c,'♜',-127,30,58,'#ffe29a');
  // greatsword (right, raised)
  c.save();c.translate(112,78);c.rotate(-.62+Math.sin(t*2.2)*.04);
  poly(c,[[-13,0],[13,0],[7,-218],[0,-252],[-7,-218]],'#e8ecff','#0d0620',4);
  poly(c,[[0,-252],[7,-218],[3,0],[-3,0]],'#9bf6ff');
  c.fillStyle='#ffd166';rr(c,-44,-16,88,18,8);c.fill();c.strokeStyle='#0d0620';c.lineWidth=4;c.stroke();
  c.fillStyle='#5a2d0c';c.fillRect(-8,0,16,52);
  c.beginPath();c.arc(0,62,14,0,7);c.fillStyle='#ff5400';c.fill();c.stroke();c.restore();
  // horned helm
  poly(c,[[-52,-168],[52,-168],[44,-84],[-44,-84]],'#454bb8','#0d0620',6);
  poly(c,[[-52,-168],[0,-186],[52,-168],[40,-140],[-40,-140]],'#6c72e8','#0d0620',4);
  for(const d of [-1,1])poly(c,[[d*48,-162],[d*112,-204],[d*122,-168],[d*62,-132]],'#ffe29a','#0d0620',4);
  // crown spikes
  for(let i=-2;i<=2;i++)poly(c,[[i*24-11,-178],[i*24,-216-Math.abs(2-Math.abs(i))*8],[i*24+11,-178]],'#ffd166','#0d0620',3);
  // visor eyes
  c.fillStyle='#12081f';rr(c,-42,-140,84,34,14);c.fill();
  c.fillStyle='#ffea00';c.shadowColor='#ff5400';c.shadowBlur=16;
  c.beginPath();c.ellipse(-19,-123,11,7,0,0,7);c.fill();
  c.beginPath();c.ellipse(19,-123,11,7,0,0,7);c.fill();c.shadowBlur=0;
  c.strokeStyle='#0d0620';c.lineWidth=5;
  for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*15,-100);c.lineTo(i*15,-86);c.stroke();}
  c.restore();
}

export function duelist(c,x,y,s,t){
  c.save();c.translate(x,y+Math.sin(t*2.6+1)*4);c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,190,104,20,0,0,7);c.fill();
  // cloak
  poly(c,[[-30,-150],[44,-140],[92,190],[22,158],[-18,196],[-96,186],[-70,-40]],'#073b4c','#04121f',6);
  poly(c,[[-30,-150],[10,-142],[26,170],[-18,196],[-70,-40]],'#0e7c86');
  // body tunic + belt
  poly(c,[[-38,-96],[42,-96],[34,86],[-30,86]],'#118ab2','#04121f',5);
  c.fillStyle='#ffd166';c.fillRect(-34,30,72,20);
  c.fillStyle='#7a4a12';c.fillRect(-10,32,22,16);
  // legs boots
  poly(c,[[-30,82],[-4,82],[-8,176],[-38,176]],'#1d3557','#04121f',4);
  poly(c,[[6,82],[34,82],[52,176],[20,176]],'#1d3557','#04121f',4);
  poly(c,[[-42,172],[0,172],[8,194],[-54,194]],'#3a2410','#04121f',4);
  poly(c,[[16,172],[58,172],[72,194],[8,194]],'#3a2410','#04121f',4);
  // arm + rapier toward enemy
  poly(c,[[34,-78],[104,-44],[96,-18],[30,-42]],'#0e7c86','#04121f',5);
  c.save();c.translate(100,-34);c.rotate(-.28);
  poly(c,[[0,-5],[168,-2],[196,0],[168,4],[0,6]],'#e8ecff','#04121f',3);
  c.beginPath();c.arc(0,0,17,0,7);c.fillStyle='#ffd166';c.fill();c.lineWidth=4;c.strokeStyle='#04121f';c.stroke();
  c.fillStyle='#5a2d0c';c.fillRect(-34,-6,34,12);c.restore();
  // card fan in left hand
  c.save();c.translate(-72,-22);c.rotate(-.2);
  for(let i=0;i<3;i++){c.save();c.rotate((i-1)*.42);c.translate(0,-34);
    rr(c,-30,-48,60,92,9);c.fillStyle=['#fff3d6','#ffe29a','#ffd6e0'][i];c.fill();
    c.lineWidth=5;c.strokeStyle='#7a1e1e';c.stroke();txt(c,['♠','♥','♦'][i],0,-4,42,'#b5179e');c.restore();}
  c.restore();
  // hood + face
  poly(c,[[-46,-96],[-52,-168],[0,-202],[54,-166],[44,-92],[14,-116],[-20,-114]],'#073b4c','#04121f',6);
  c.beginPath();c.ellipse(2,-140,31,36,0,0,7);c.fillStyle='#f2c49b';c.fill();c.lineWidth=4;c.strokeStyle='#04121f';c.stroke();
  c.fillStyle='#17202a';c.beginPath();c.arc(-10,-146,4.5,0,7);c.fill();c.beginPath();c.arc(15,-146,4.5,0,7);c.fill();
  c.strokeStyle='#17202a';c.lineWidth=5;c.beginPath();c.moveTo(-18,-156);c.lineTo(-3,-151);c.moveTo(23,-156);c.lineTo(8,-151);c.stroke();c.strokeStyle='#8a4b2a';c.lineWidth=4;c.beginPath();c.moveTo(-6,-122);c.lineTo(13,-124);c.stroke();
  // scarf
  poly(c,[[-34,-104],[40,-104],[58,-72],[6,-84],[-46,-76]],'#ef476f','#04121f',4);
  // energy orbs handled by HUD; plume
  poly(c,[[0,-200],[42,-238],[30,-188],[58,-214],[34,-168]],'#ffd166','#04121f',3);
  c.restore();
}

export function cardFace(c,x,y,w,h,card,opts={}){
  const {rot=0,hover=false,playable=true,ash=0,idx=null}=opts;
  c.save();c.translate(x,y);c.rotate(rot);if(hover)c.translate(0,-26);
  if(hover){c.shadowColor='rgba(255,209,102,.95)';c.shadowBlur=34;}
  const archCol={pyre:'#c81d25',ward:'#0e7c86',thin:'#7b2cbf'}[card.arch];
  rr(c,-w/2,-h/2,w,h,20);c.fillStyle=playable?'#fff6df':'#cfc4ae';c.fill();
  c.lineWidth=hover?8:6;c.strokeStyle=card.rarity==='RARE'?'#ffb703':archCol;c.stroke();c.shadowBlur=0;
  // header band
  c.save();rr(c,-w/2,-h/2,w,h,20);c.clip();
  c.fillStyle=archCol;c.fillRect(-w/2,-h/2,w,54);
  const ag=c.createLinearGradient(0,-h/2+54,0,h/2);ag.addColorStop(0,'#2a1650');ag.addColorStop(1,'#12081f');
  c.fillStyle=ag;c.fillRect(-w/2+12,-h/2+64,w-24,104);
  // art glyph scene
  const icons={sword:'⚔',dagger:'🗡',arc:'🌙',lash:'〰',flame:'🔥',paper:'🕊',dart:'🎯',coal:'●',page:'📄',boot:'🥾',thorn:'🌵',spark:'✦',shield:'🛡',wall:'🧱',veil:'🌫',brace:'⬢',bind:'🔗',mend:'✚',thin:'✂',sigil:'✡',wind:'🌬',stoke:'♨',mark:'🔖',blade:'🗡',glass:'💎',cathedral:'⛪',engine:'⚙',mirror:'🪞',fever:'🌡',axe:'🪓',tome:'📕',phoenix:'🦅',storm:'🌪',harvest:'🌾',vow:'🙏',inferno:'🔥',last:'📖',pyre:'🔥',aegis:'🛡',library:'📚',binding:'🧵',judge:'⚖',waltz:'💃',heart:'❤',psalm:'🎵',zero:'0',crown:'👑'};
  txt(c,icons[card.icon]||'✦',-w/2+42,-h/2+116,50,'#ffe29a');
  const big=card.dmg?card.dmg+(card.name==='Inferno'?ash:card.name==='Pyre Blade'?Math.floor(ash/2):card.name==='Char Cut'?Math.floor(ash/4):0):card.blk;
  if(big)txt(c,String(big),w/2-44,-h/2+118,62,card.dmg?'#ffd166':'#7bf1ff');
  c.restore();
  txt(c,card.name,4,-h/2+28,card.name.length>13?17:card.name.length>9?20:23,'#ffffff');
  // cost gem
  c.beginPath();c.arc(-w/2+4,-h/2+4,30,0,7);c.fillStyle='#ffb703';c.fill();c.lineWidth=6;c.strokeStyle='#5a3200';c.stroke();
  txt(c,String(card.cost),-w/2+4,-h/2+6,36,'#3a1d00');
  txt(c,`${card.rarity} · ${card.kind.toUpperCase()}`,0,h/2-66,17,archCol);
  // wrap text
  c.fillStyle='#2a1a12';c.font='700 20px system-ui,Arial,sans-serif';c.textAlign='center';
  const words=card.text.split(' ');let line='',lines=[];
  for(const wd of words){if((line+' '+wd).trim().length>19){lines.push(line.trim());line=wd;}else line+=' '+wd;}
  lines.push(line.trim());
  lines.slice(0,2).forEach((l,i)=>c.fillText(l,0,h/2-38+i*24));
  if(idx!==null){rr(c,w/2-38,h/2-34,30,26,7);c.fillStyle='rgba(18,8,31,.75)';c.fill();txt(c,String(idx+1),w/2-23,h/2-20,17,'#fff');}
  c.restore();
}
