<script setup>
const canvas = ref(null);
const anchor = ref(null);
const playButtonRef = ref(null);
const ui = reactive({ choice: false, playing: false, replay: false, reward: null, health: 4, progress: '' });
const ASSETS = {
  "blue": "/assets/images/it-commando/blue.gif",
  "r": "/assets/images/it-commando/r.png",
  "enemy": "/assets/images/it-commando/enemy.gif",
  "soldier": "/assets/images/it-commando/soldier-preview.gif",
  "hero": "/assets/images/it-commando/hero.png",
  "enemyBlue": "/assets/images/it-commando/enemyBlue-preview.gif",
  "red": "/assets/images/it-commando/red.png",
  "enemyRed": "/assets/images/it-commando/enemyRed-preview.gif",
  "xeno": "/assets/images/it-commando/xeno-preview.gif",
  "boss": "/assets/images/it-commando/boss-preview.gif",
  "prone": "/assets/images/it-commando/prone-preview.png",
  "bossExplosionNew": "/assets/images/it-commando/bossExplosionNew-preview.gif",
  "bossFlame": "/assets/images/it-commando/bossFlame-preview.gif"
};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const random=(a,b)=>a+Math.random()*(b-a);
const RUN=[[270,528,94,145],[369,528,79,145],[456,528,88,145],[369,528,79,145]];
const IDLE=[328,74,101,135], FIRE=[328,74,101,135];
const ROLL=[[57,682,74,87],[137,686,88,82],[228,682,76,88],[304,684,91,86]];
const ENEMY=[[0,0,66,64],[66,0,66,64],[133,0,56,64],[190,0,55,64]];
const SPECIAL_SOLDIER=[[1,0,28,27],[29,0,16,27],[45,0,24,27],[29,0,16,27]];
const XENO=[[45,0,29,32],[83,0,33,32],[120,0,33,32],[83,0,33,32]];
const BOSS=[[0,0,109,115],[110,0,109,115]];
const docRect=el=>{const r=el.getBoundingClientRect();return {left:r.left+scrollX,right:r.right+scrollX,top:r.top+scrollY,bottom:r.bottom+scrollY,width:r.width,height:r.height};};
function load(src){return new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=fail;i.src=src;});}
function cut(img,box,white=false){
  const [x,y,w,h]=box, c=document.createElement('canvas');c.width=w;c.height=h;
  const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(img,x,y,w,h,0,0,w,h);
  const d=q.getImageData(0,0,w,h),p=d.data;
  if(white){const seen=new Uint8Array(w*h),queue=[];const add=(a,b)=>{if(a<0||b<0||a>=w||b>=h)return;const j=b*w+a,k=j*4;if(seen[j]||p[k]<235||p[k+1]<235||p[k+2]<235)return;seen[j]=1;queue.push(j);};
    for(let i=0;i<w;i++){add(i,0);add(i,h-1);}for(let i=0;i<h;i++){add(0,i);add(w-1,i);}for(let i=0;i<queue.length;i++){const j=queue[i],a=j%w,b=Math.floor(j/w);p[j*4+3]=0;add(a-1,b);add(a+1,b);add(a,b-1);add(a,b+1);}q.putImageData(d,0,0);
  }
  let x0=w,y0=h,x1=-1,y1=-1;for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(p[(b*w+a)*4+3]>16){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);}
  if(x1<0)return c;const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;out.getContext('2d').drawImage(c,x0,y0,out.width,out.height,0,0,out.width,out.height);return out;
}
function mount(article){
  const portrait=article.querySelector('.portrait'),cta=article.querySelector('.primary-contact'),contact=article.querySelector('#consulting-contact');
  const sections=['evidence-title','story-title','services-title','process-title'].map(id=>article.querySelector('section[aria-labelledby="'+id+'"]'));
  if(!portrait||!cta||!contact||sections.some(el=>!el))return null;
  const GOALS=[3,5,6,6], pools=[['normal'],['normal','blueNormal','redNormal'],['normal','blueNormal','redNormal','soldier','xeno'],['soldier','xeno']], applyURL='https://danilrodin.ru/consulting/#consulting-contact';
  const original=sections.concat(contact).map(el=>({el,opacity:el.style.opacity,filter:el.style.filter,transition:el.style.transition,inert:el.inert}));
  const oldCTAHref=cta.getAttribute('href'),oldCTAOpacity=cta.style.opacity,oldCTATransform=cta.style.transform,oldCTATransition=cta.style.transition;cta.href=applyURL;
  const layer=canvas.value; if (!layer) return null;
  const ctx=layer.getContext('2d'),oldPadding=contact.style.paddingBottom,oldArticlePosition=article.style.position;
  const surface={mobile:null,w:0,h:0,x:0,y:0,dpr:1,dirty:[]};let layoutWidth=innerWidth,anchorHeight=innerHeight,autoFloor=0,layoutSignature='';
  let frames,dead=false,raf=0,platforms=[],spawn,bounds,pos,current=-1,motion=null,started=false,scale=48,face=-1,lastTime=0,nextEncounter=Infinity,enemy=null,shots=[],effects=[],introAt=0,collected=false,resizeTimer=0;const keys=new Set();let manualX=null,lastFire=0,kills=0,won=false,reward=null,hud=null,hudText="",mode='browse',level=0,score=0,choice=null,choiceAt=0,ctaBurst=null,playButton=null,enemyBag=[],gameFloor=1,browseFloor=null,manualScrollUntil=0,hopAt=-Infinity,prone=false,lastUp=-Infinity,lastDown=-Infinity,recoil=null,health=4,lastDamage=-Infinity,damageSource=null,lastManual=-Infinity,looseShots=[];
  const ctaGroup=cta.parentElement,oldGroup=ctaGroup?{gap:ctaGroup.style.gap,alignItems:ctaGroup.style.alignItems,display:ctaGroup.style.display,flexWrap:ctaGroup.style.flexWrap}:null;
  const sharedButton={minHeight:'56px',padding:'12px 16px',boxSizing:'border-box',display:'inline-flex',alignItems:'center',justifyContent:'center',lineHeight:'1.35',textDecoration:'none',borderRadius:'.5rem'};
  const oldButton=Object.fromEntries([...Object.keys(sharedButton),'background','color','border'].map(k=>[k,cta.style[k]]));
  const buttonStyle={...sharedButton,padding:'12px 16px',background:'#d4ef99',border:'1px solid #d4ef99',borderRadius:'.5rem',color:'#14190d',font:'bold 14px/1.3 ui-monospace,monospace',cursor:'pointer'};
  function restoreBlocks(){original.forEach(o=>{o.el.style.opacity=o.opacity;o.el.style.filter=o.filter;o.el.style.transition=o.transition;o.el.inert=o.inert;});}
  function lockLevels(){restoreBlocks();if(mode!=='game')return;original.forEach((o,i)=>{if(i>level){o.el.style.opacity='.035';o.el.style.filter='blur(3px) saturate(.15)';o.el.style.transition='opacity .45s ease,filter .45s ease';o.el.inert=true;}});}
  function goContact(e){e?.preventDefault();if(mode==='game')leaveGame();if(typeof history!=='undefined')history.replaceState(null,'','#consulting-contact');contact.scrollIntoView({behavior:'smooth',block:'start'});}
  cta.addEventListener('click',goContact);
  function makeChoice(){if(playButton)return; cta.style.opacity=oldCTAOpacity;cta.style.transform=oldCTATransform;cta.style.transition=oldCTATransition; ui.choice=true; nextTick(()=>{if(dead)return; playButton=playButtonRef.value; measure();});}
  function triggerChoice(now,burst=true){if(playButton||choiceAt)return;if(!burst){makeChoice();return;}choiceAt=now;const b=docRect(cta);ctaBurst={x:(b.left+b.right)/2,y:(b.top+b.bottom)/2,t:now};cta.style.transition='opacity .16s,transform .16s';cta.style.opacity='0';cta.style.transform='scale(.84)';}
  function scrollToFloor(i){if(!platforms.length)return;const y=platforms[i]?.y;if(y==null)return;scrollTo({top:Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,y-innerHeight*.72)),behavior:'smooth'});}
  function startGame(){if(mode==='game'||!playButton)return;mode='game';level=0;gameFloor=1;browseFloor=null;prone=false;health=4;lastDamage=-Infinity;damageSource=null;lastManual=-Infinity;looseShots=[];score=0;kills=0;enemyBag=[];won=false;enemy=null;shots=[];effects=[];keys.clear();ui.reward=null;lockLevels();ui.playing=true;nextEncounter=performance.now()+800;makeHUD();updateHUD();scrollToFloor(1);request();}
  function leaveGame(){if(mode!=='game')return;mode='browse';browseFloor=null;prone=false;enemy=null;shots=[];effects=[];keys.clear();restoreBlocks();ui.playing=false;nextEncounter=performance.now()+800;request();}
  function advance(now){if(mode!=='game')return;if(level<3){level++;gameFloor=level+1;score=0;enemyBag=[];lockLevels();nextEncounter=now+700;updateHUD();scrollToFloor(level+1);}else nextEncounter=now+600;}

  // Extra clearance inside the final contact frame, never over the form.
  const reserve=()=>{contact.style.paddingBottom='4.75rem';};reserve();
  function measure(){
    const a=docRect(article),p=docRect(portrait),b=docRect(cta),f=docRect(contact),pad=innerWidth<768?23:37;
    if(surface.mobile){surface.x=a.left;surface.y=a.top-64;}
    bounds={left:a.left+pad,right:a.right-pad};const {left,right}=bounds,y=docRect(sections[0]).top;
    spawn={x:clamp((p.left+p.right)/2,left,right),y};if(innerWidth<768)spawn.x=right;
    let end=clamp(b.right+17,left,right);if(spawn.x-end<100)end=Math.max(left,spawn.x-Math.min(210,(right-left)*.62));if(playButton){const pb=docRect(playButton);end=clamp(Math.max(end+20,pb.right+scale*.65+12),left,Math.max(right,scrollX+innerWidth-scale*.54-8));}
    platforms=[{x:end,y},...sections.map((el,i)=>({x:i%2?right-12:left+12,y:i<sections.length-1?docRect(sections[i+1]).top:docRect(contact).top})),{x:f.right-42,y:f.bottom-12}];
    scale=innerWidth<768?40:48;if(current>=0&&!motion&&!recoil){pos={x:manualX===null?platforms[current].x:clamp(manualX,bounds.left,bounds.right),y:platforms[current].y};}if(motion&&platforms[motion.to])motion.end={...platforms[motion.to]};if(enemy&&enemy.kind!=='boss'&&current>=0)enemy.y=platforms[current].y;
  }
  function size(){
    const mobile=innerWidth<768||matchMedia('(pointer: coarse)').matches,a=docRect(article),dpr=mobile?1:Math.min(devicePixelRatio||1,2);
    // Document-space canvas on touch devices: the scroll compositor moves it with the page.
    if(mobile!==surface.mobile){surface.mobile=mobile;surface.dirty=[];if(mobile){article.style.position=oldArticlePosition&&oldArticlePosition!=='static'?oldArticlePosition:'relative';article.appendChild(layer);Object.assign(layer.style,{position:'absolute',inset:'auto',top:'-64px',left:'0',width:'100%',height:'auto'});}else{article.style.position=oldArticlePosition;document.body.append(layer);Object.assign(layer.style,{position:'fixed',inset:'0',width:'100%',height:'100%',top:'0',left:'0'});}}
    const w=mobile?Math.max(1,Math.ceil(a.width)):innerWidth,h=mobile?Math.max(1,Math.ceil(a.height+64)):innerHeight;
    if(mobile){surface.x=a.left;surface.y=a.top-64;layer.style.height=h+'px';}else{surface.x=0;surface.y=0;}
    const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(layer.width!==pw||layer.height!==ph){layer.width=pw;layer.height=ph;surface.dirty=[];}surface.w=w;surface.h=h;surface.dpr=dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
  }
  function clearFrame(){for(const q of surface.dirty)ctx.clearRect(...q);surface.dirty.length=0;}
  function layoutSync(){const a=docRect(article);const width=innerWidth,changedWidth=Math.abs(width-layoutWidth)>2;const sig=[Math.round(a.width),Math.round(a.height),Math.round(a.top),width].join(':');if(changedWidth){layoutWidth=width;anchorHeight=innerHeight;}if(sig!==layoutSignature||changedWidth){layoutSignature=sig;measure();size();}else if(!surface.mobile&&surface.h!==innerHeight)size();request();}
  function target(){if(mode==='game')return gameFloor;if(browseFloor!==null)return browseFloor;const last=platforms.length-1;if(!surface.mobile){const gate=scrollY+innerHeight*.28;if(scrollY+innerHeight>=Math.min(document.documentElement.scrollHeight-60,platforms[last].y+18))return last;let i=0;for(let j=1;j<last;j++)if(platforms[j-1].y<gate)i=j;return i;}
    // Ignore address-bar height changes in the level thresholds, and add a scroll deadband.
    const gate=scrollY+anchorHeight*.28,edge=Math.min(document.documentElement.scrollHeight-60,platforms[last].y+18),bottom=scrollY+innerHeight;const deadband=28;
    if(bottom>=edge){autoFloor=last;return autoFloor;}if(autoFloor===last){if(bottom>=edge-90)return last;autoFloor=last-1;}
    while(autoFloor<last-1&&gate>platforms[autoFloor].y+deadband)autoFloor++;
    while(autoFloor>0&&gate<platforms[autoFloor-1].y-deadband)autoFloor--;
    return autoFloor;
  }
  function clearEncounter(now){if(enemy?.kind==='boss'&&mode==='game'){shots=[];effects=[];return;}const completed=mode==='game'&&enemy?.state==='dead'&&score>=GOALS[level];if(enemy)nextEncounter=now+random(600,1100);enemy=null;shots=[];effects=[];if(completed)advance(now);}
  function makeHUD(){ui.playing=true;}
  function updateHUD(){if(mode!=='game')return;ui.health=health;ui.progress=enemy?.kind==='boss'?'БОСС: '+Math.max(0,enemy.hp)+' / 10':'УРОВЕНЬ '+(level+1)+' / 4 · ВРАГИ '+score+' / '+GOALS[level]+' · ВСЕГО '+kills+' / 20';}
  function hurt(now,source='contact'){if(mode!=='game'||health<=0||now-lastDamage<1150)return false;health=health>1?health-1:Math.max(0,Math.round((health-.2)*10)/10);lastDamage=now;damageSource=source;updateHUD();if(health===0)showDefeat();return true;}
  function showDefeat(){enemy=null;shots=[];effects=[];looseShots=[];showReward(true);}
  function showReward(defeat=false){
    if(won||ui.reward)return;won=!defeat;mode='browse';restoreBlocks();ui.playing=false;shots=[];keys.clear();ui.reward=defeat?'defeat':'win';ui.replay=true;nextEncounter=performance.now()+1800;
  }
  function placeBoss(e){const h=Math.min((innerWidth<768?96:138)*3,innerHeight*.78,innerWidth*.76);e.h=h;e.x=scrollX+innerWidth-h*.49-8;e.y=scrollY+h+18;}
  function aim(e){return e.kind==='boss'?{x:e.x-e.h*.31,y:e.y-e.h*.34}:{x:e.x,y:e.y-scale*.53};}
  function jump(now,to){manualX=null;recoil=null;prone=false;hopAt=-Infinity;const end={...platforms[to]};let from={...pos};if(from.y-scrollY<-95||from.y-scrollY>innerHeight+95)from={x:clamp(end.x+(to>current?-100:100),28+scrollX,innerWidth-28+scrollX),y:scrollY-55};motion={type:'jump',from,end,to,start:now,dir:end.x>=from.x?1:-1,duration:clamp(550+Math.abs(end.y-from.y)*.17,650,1250)};clearEncounter(now);}
  function draw(frame,x,y,h,dir=-1,alpha=1){if(!frame)return;const w=frame.width/frame.height*h,px=Math.round(x-(surface.mobile?surface.x:scrollX)),py=Math.round(y-(surface.mobile?surface.y:scrollY));if(px+w*.5<0||px-w*.5>surface.w||py<0||py-h>surface.h)return;ctx.save();ctx.globalAlpha=alpha;ctx.translate(px,py);if(dir===1)ctx.scale(-1,1);ctx.drawImage(frame,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));ctx.restore();surface.dirty.push([Math.floor(px-w/2-3),Math.floor(py-h-3),Math.ceil(w+6),Math.ceil(h+6)]);}
  function center(frame,x,y,h,alpha=1){draw(frame,x,y+h/2,h,-1,alpha);}
  function ring(list,x,y,t,h){if(t<0||t>=1)return;center(list[Math.min(list.length-1,Math.floor(t*list.length))],x,y,h*(.58+t*.55),1-t*.58);}
  function spawnEnemy(now){
    if(!pos||motion||current<1||pos.y-scrollY<75||pos.y-scrollY>innerHeight-15)return;if(mode==='game'&&(current<1||current>level+1))return;
    if(mode==='game'&&level===3&&kills>=20){enemy={kind:'boss',x:0,y:0,dir:-1,born:now,hp:10,maxHP:10,nextShot:now+1050,attackAt:now+2450,beamHit:false,impact:0,state:'spawn'};placeBoss(enemy);face=1;shots=[];updateHUD();return;}
    const left=bounds.left,right=bounds.right;let direction=(right-pos.x>pos.x-left)?1:-1;if(Math.random()<.30&&((direction===1?pos.x-left:right-pos.x)>140))direction*=-1;
    let x;if(mode==='game'){let available=direction===1?right-pos.x:pos.x-left;const other=direction===1?pos.x-left:right-pos.x;if(available<200&&other>available){direction*=-1;available=other;}if(available<scale*1.3){nextEncounter=now+600;return;}const near=Math.min(200,available),far=Math.min(300,available);x=clamp(pos.x+direction*random(near,far),left,right);}else{x=direction===1?right-9:left+9;if(Math.abs(x-pos.x)<120)x=clamp(pos.x+direction*140,left,right);if(Math.abs(x-pos.x)<70){nextEncounter=now+4000;return;}}
    const pool=mode==='game'?pools[level]:pools[2];if(mode==='game'&&!enemyBag.length){enemyBag=[...pool];for(let i=enemyBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[enemyBag[i],enemyBag[j]]=[enemyBag[j],enemyBag[i]];}}const kind=mode==='game'?enemyBag.pop():pool[Math.floor(Math.random()*pool.length)],hp=kind==='soldier'?3:kind==='xeno'?4:2;
    enemy={kind,x,y:pos.y,dir:-direction,born:now,hp,maxHP:hp,nextShot:now+1050,impact:0,state:'spawn',contactLatched:false};face=direction;shots=[];updateHUD();
  }
  function bossBeam(e,now){if(now<e.attackAt||e.state!=='live')return;let elapsed=now-e.attackAt;if(elapsed>=4300){e.attackAt=now;elapsed=0;e.beamHit=false;}if(elapsed>=1800)return;const t=elapsed<900?elapsed/900:elapsed<1250?1:1-(elapsed-1250)/550,idx=clamp(Math.floor(t*frames.flame.length),0,frames.flame.length-1),frame=frames.flame[idx],h=e.h*.22,w=frame.width/frame.height*h;const x=e.x-e.h*.37,y=e.y-e.h*.29,px=x-(surface.mobile?surface.x:scrollX),py=y-(surface.mobile?surface.y:scrollY);ctx.save();ctx.translate(Math.round(px),Math.round(py));ctx.rotate(-Math.PI/4);ctx.drawImage(frame,-w,-h/2,w,h);ctx.restore();surface.dirty.push([Math.floor(px-w*.72-h-3),Math.floor(py-h-3),Math.ceil(w*.72+h*2+6),Math.ceil(w*.72+h*2+6)]);if(mode==='game'&&pos&&!e.beamHit){const hx=pos.x,hy=pos.y-hopHeight(now)-(prone?scale*.21:scale*.5),dx=hx-x,dy=hy-y,along=(-dx+dy)*Math.SQRT1_2,perp=Math.abs((dx+dy)*Math.SQRT1_2);if(along>=0&&along<=w+scale*.17&&perp<=h*.44+scale*.20&&hurt(now,'flame'))e.beamHit=true;}}
  function paintBoss(e,now){placeBoss(e);if(e.state==='dead'){const t=now-e.deadAt;draw(frames.enemies.boss[1],e.x,e.y,e.h,-1,1-clamp((t-650)/1550,0,1));const bursts=[[-.28,-.35,0,.62],[.20,-.77,140,.85],[-.13,-.65,270,.48],[.2,-.25,390,.72],[-.38,-.22,550,.5],[.02,-.88,720,.93],[.26,-.53,890,.58],[-.13,-.4,1090,1.04],[.12,-.70,1360,.7]];for(const [dx,dy,delay,size] of bursts){const p=(t-delay)/850;if(p>=0&&p<1)ring(frames.bossExplosion,e.x+dx*e.h,e.y+dy*e.h,p,e.h*size);}return;}draw(frames.enemies.boss[Math.floor((now-e.born)/310)%2],e.x,e.y,e.h,-1,e.impact&&now-e.impact<125?.52:1);bossBeam(e,now);}
  function fireShot(now,manual=false){if(!pos)return;const gunY=pos.y-(prone?scale*.23:scale*.56)-hopHeight(now),shot={x:pos.x+face*scale*.43,y:gunY,dir:face,born:now};if(enemy&&enemy.state!=='dead')shots.push(shot);else if(manual)looseShots.push(shot);lastFire=now;}
  function combat(now,dt){
    if(!enemy&&now>=nextEncounter)spawnEnemy(now);if(!enemy)return false;
    const e=enemy,boss=e.kind==='boss';if(boss)placeBoss(e);
    const dest=aim(e),sprite=frames.enemies[e.kind];
    if(e.state==='dead'){
      if(boss)paintBoss(e,now);else{ring(frames.blueBig,dest.x,dest.y,(now-e.deadAt)/700,scale*1.35);ring(frames.blueSmall,dest.x,dest.y,(now-e.deadAt)/350,scale*.65);}
      if(now-e.deadAt>=(boss?2350:760)){enemy=null;if(boss)showReward();else if(mode==='game'&&score>=GOALS[level])advance(now);else nextEncounter=Math.max(now+160,e.born+random(900,1600));}return false;
    }
    face=dest.x>=pos.x?1:-1;e.dir=-face;
    if(e.state==='spawn'){
      ring(frames.blueBig,dest.x,dest.y,(now-e.born)/800,(boss?e.h:scale)*1.48);
      if(now-e.born>=650)e.state='live';else{draw(sprite[0],e.x,e.y,boss?e.h:scale*.92,boss?-1:e.dir,clamp((now-e.born)/700,0,.8));return false;}
    }
    if(boss){paintBoss(e,now);if(enemy!==e)return false;}else{const gap=Math.abs(e.x-pos.x),contactDistance=scale*.48;if(gap>contactDistance)e.x+=e.dir*Math.min((innerWidth<768?40:48)*dt/1000,gap-contactDistance);const touching=Math.abs(e.x-pos.x)<=scale*.62&&hopHeight(now)<scale*.60;if(touching&&!e.contactLatched){e.contactLatched=true;hurt(now);if(enemy!==e)return false;}else if(!touching)e.contactLatched=false;draw(sprite[Math.floor((now-e.born)/145)%sprite.length],e.x,e.y,scale*(e.kind==='xeno'?.88:e.kind==='soldier'?1.04:.96),e.dir,e.impact&&now-e.impact<125?.52:1);}
    const target=aim(e);
    if(mode==='browse'&&now>=e.nextShot){fireShot(now);e.nextShot=now+700;}
    const remaining=[];for(const shot of shots){const dx=target.x-shot.x,dy=target.y-shot.y,d=Math.hypot(dx,dy),travel=560*dt/1000;const hit=d<=Math.max(14,travel);if(!hit){shot.x+=dx/d*travel;shot.y+=dy/d*travel;}else{shot.x=target.x;shot.y=target.y;}center(frames.bullet,shot.x,shot.y,Math.max(7,scale*.16));if(hit){if(e.hp>0){e.hp--;e.impact=now;effects.push({x:target.x,y:target.y,t:now});if(e.hp===0){e.state='dead';e.deadAt=now;if(!boss&&mode==='game'){kills++;score++;}}updateHUD();}}else if(now-shot.born<5000&&e.hp>0)remaining.push(shot);}shots=e.hp===0?[]:remaining;
    return true;
  }
  function request(){if(!raf&&!dead&&!document.hidden)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;clearFrame();if(dead||!frames||!platforms.length)return;const dt=lastTime?clamp(now-lastTime,0,60):16;lastTime=now;const next=target();
    if(!started){if(next===0&&spawn.y-scrollY>innerHeight+105){request();return;}started=true;pos={...spawn};if(next===0){motion={type:'intro',start:now,duration:4200,from:{...spawn},end:{...platforms[0]},to:0,dir:-1};introAt=now;}else{current=0;collected=true;triggerChoice(now,false);jump(now,next);}}
    if(motion&&motion.to!==next){if(!collected){collected=true;triggerChoice(now,false);}jump(now,next);}if(!motion&&next!==current)jump(now,next);
    let pose=frames.idle,roll=false,visible=true,isCombat=false;
    if(motion){const m=motion,t=clamp((now-m.start)/m.duration,0,1);face=m.dir;
      if(m.type==='intro'){
        const elapsed=now-m.start;const redT=elapsed/960;ring(frames.portal,m.from.x,m.from.y-scale*.42,redT,scale*1.65);
        // R exits first, hovers ahead, and is caught after a deliberately slower run.
        const rT=clamp((elapsed-125)/3400,0,1);const rX=lerp(m.from.x,m.end.x,smooth(rT));const rY=m.from.y-scale*.65-11*Math.sin(rT*Math.PI)-5*Math.sin(elapsed/90);
        if(elapsed>=125&&!collected){center(frames.r,rX,rY,scale*.48,clamp((elapsed-125)/200,0,1));}
        const runT=clamp((elapsed-760)/3440,0,1);pos={x:lerp(m.from.x,m.end.x,runT),y:m.end.y};visible=elapsed>=760;pose=frames.run[Math.floor(elapsed/155)%frames.run.length];
        if(runT>=1&&!collected){collected=true;effects.push({x:rX,y:rY,t:now,pickup:true});triggerChoice(now,true);}
      }else{const u=smooth(t),arc=Math.sin(Math.PI*t)*clamp(55+Math.abs(m.end.y-m.from.y)*.055,55,112);pos={x:lerp(m.from.x,m.end.x,u),y:lerp(m.from.y,m.end.y,u)-arc};roll=t>.11&&t<.87;pose=roll?frames.roll[Math.floor((t-.11)*15)%frames.roll.length]:frames.run[Math.floor(t*10)%frames.run.length];}
      if(t===1){const wasIntro=m.type==='intro';current=m.to;pos={...m.end};motion=null;pose=frames.idle;roll=false;visible=true;if(wasIntro||!Number.isFinite(nextEncounter))nextEncounter=now+1400;else if(current>=1)nextEncounter=Math.max(now+350,Math.min(nextEncounter,now+1800));}
    }else{const steering=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);if(steering&&pos){prone=false;recoil=null;manualX=clamp(pos.x+steering*(innerWidth<768?115:150)*dt/1000,bounds.left,bounds.right);pos.x=manualX;face=steering;pose=frames.run[Math.floor(now/140)%frames.run.length];}isCombat=combat(now,dt);if(isCombat&&(!steering||now-lastFire<200))pose=frames.fire;if(recoil){const t=clamp((now-recoil.start)/470,0,1);pos={x:lerp(recoil.from,recoil.to,smooth(t)),y:recoil.y-Math.sin(Math.PI*t)*19};face=1;pose=t<.85?frames.run[Math.floor(t*8)%frames.run.length]:frames.idle;if(t===1){manualX=null;recoil=null;}}if(prone)pose=face===1?frames.proneRight:frames.proneLeft;else if(hopHeight(now)>0){pose=frames.roll[Math.floor((now-hopAt)/120)%frames.roll.length];roll=true;}}
    if(ctaBurst){const t=(now-ctaBurst.t)/480;ring(frames.portal,ctaBurst.x,ctaBurst.y,t,scale*2.15);for(let i=0;i<16&&t<1;i++){const a=i*Math.PI/8,rad=12+t*54;center(frames.bullet,ctaBurst.x+Math.cos(a)*rad,ctaBurst.y+Math.sin(a)*rad,4*(1-t)+2,1-t);}if(t>=1){ctaBurst=null;choiceAt=0;makeChoice();}}
    if(motion&&enemy?.kind==='boss')paintBoss(enemy,now);if(pos&&visible)draw(pose,pos.x,pos.y-(motion?0:hopHeight(now)),prone&&!motion?scale*.43:roll?scale*.69:scale,prone&&!motion?-1:face,mode==='game'&&now-lastDamage<1150&&Math.floor((now-lastDamage)/110)%2?.45:1);looseShots=looseShots.filter(b=>now-b.born<1100);for(const b of looseShots){b.x+=b.dir*560*dt/1000;center(frames.bullet,b.x,b.y,Math.max(7,scale*.16));}
    effects=effects.filter(e=>now-e.t<(e.pickup?460:360));for(const e of effects){const t=(now-e.t)/(e.pickup?460:360);if(e.pickup){ring(frames.portal,e.x,e.y,t,scale*.65);}else ring(frames.blueSmall,e.x,e.y,t,scale*.44);}
    request();
  }
  function hopHeight(now){const t=(now-hopAt)/660;return t>=0&&t<1?Math.sin(t*Math.PI)*78:0;}
  function mobileFire(){if(mode!=='game'||ui.reward||!started||!pos)return;const now=performance.now();if(now-lastManual<135)return;lastManual=now;if(enemy)face=aim(enemy).x>=pos.x?1:-1;fireShot(now,true);request();}
  function mobileJump(){if(mode!=='game'||ui.reward||!started)return;prone=false;hopAt=performance.now();request();}
  function keyboardFloor(delta){if(!platforms.length||mode==='game')return;const from=motion?.to??Math.max(0,current),min=mode==='game'?1:0,max=mode==='game'?level+1:platforms.length-1,to=clamp(from+delta,min,max);if(to===from)return;hopAt=-Infinity;prone=false;if(mode==='game')gameFloor=to;else{browseFloor=to;manualScrollUntil=performance.now()+1600;}scrollToFloor(to);request();}
  const inputTarget=e=>e.target?.closest?.('input,textarea,select,button,[contenteditable=true]');
  const keydown=e=>{if(e.key==='Escape'&&ui.reward){ui.reward=null;return;}if(e.key==='Escape'&&mode==='game'){leaveGame();return;}const isFire=e.code==='KeyX'||['x','ч'].includes((e.key||'').toLowerCase());const isJump=e.code==='Space';if(ui.reward||(!isFire&&!isJump&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))||inputTarget(e)||e.altKey||e.ctrlKey||e.metaKey||!started)return;e.preventDefault();if(isFire){const now=performance.now();if(now-lastManual>=135){lastManual=now;if(enemy&&pos)face=aim(enemy).x>=pos.x?1:-1;fireShot(now,true);}request();return;}if(isJump||e.key==='ArrowUp'||e.key==='ArrowDown'){if(e.repeat)return;const now=performance.now();if(isJump){prone=false;hopAt=now;}else if(e.key==='ArrowUp'){if(mode==='game'){lastUp=now;prone=false;hopAt=now;}else if(now-lastUp<=320){lastUp=-Infinity;keyboardFloor(-1);}else{lastUp=now;prone=false;hopAt=now;}}else{if(now-lastDown<=320){lastDown=-Infinity;keyboardFloor(1);}else{lastDown=now;hopAt=-Infinity;prone=true;}}}else keys.add(e.key);request();};
  const keyup=e=>{if(keys.has(e.key)){keys.delete(e.key);if(!inputTarget(e))e.preventDefault();}};const blur=()=>keys.clear();
  addEventListener('keydown',keydown);addEventListener('keyup',keyup);addEventListener('blur',blur);
  const onScroll=()=>{if(mode==='browse'&&performance.now()>manualScrollUntil)browseFloor=null;request();};const onResize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!dead)layoutSync();},75);};
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onResize,{passive:true});document.addEventListener('visibilitychange',onScroll);let ro;if('ResizeObserver'in window){ro=new ResizeObserver(()=>{if(!dead)layoutSync();});ro.observe(article);}
  Promise.all(Object.entries(ASSETS).map(async([k,v])=>[k,await load(v)])).then(entries=>{if(dead)return;const a=Object.fromEntries(entries);frames={run:RUN.map(b=>cut(a.hero,b,true)),roll:ROLL.map(b=>cut(a.hero,b,true)),idle:cut(a.hero,IDLE,true),fire:cut(a.hero,FIRE,true),proneLeft:cut(a.prone,[0,0,162,73],true),proneRight:cut(a.prone,[162,0,162,73],true),bossExplosion:[[0,0,34,34],[34,0,27,34],[61,0,18,34],[79,0,27,34],[106,0,31,34],[137,0,34,34]].map(b=>cut(a.bossExplosionNew,b)),flame:[0,17,34,52,70,88,105,123,141,159,176].map((y,i,ys)=>cut(a.bossFlame,[0,y,114,(ys[i+1]??193)-y])),r:a.r,bullet:cut(a.red,[53,19,9,10]),portal:[[4,49,28,30],[43,47,31,32],[41,84,33,38]].map(b=>cut(a.red,b)),enemies:{normal:ENEMY.map(b=>cut(a.enemy,b)),blueNormal:ENEMY.map(b=>cut(a.enemyBlue,b)),redNormal:ENEMY.map(b=>cut(a.enemyRed,b)),soldier:SPECIAL_SOLDIER.map(b=>cut(a.soldier,b)),xeno:XENO.map(b=>cut(a.xeno,b)),boss:BOSS.map(b=>cut(a.boss,b))},blueBig:[0,34,68,102].map(x=>cut(a.blue,[x,0,34,33])),blueSmall:[0,34,68,102].map(x=>cut(a.blue,[x,33,34,15]))};layoutSync();request();}).catch(e=>{console.warn('IT Commando: could not load sprites',e);destroy();});
  function destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);clearTimeout(resizeTimer);ro?.disconnect();removeEventListener('scroll',onScroll);removeEventListener('resize',onResize);removeEventListener('keydown',keydown);removeEventListener('keyup',keyup);removeEventListener('blur',blur);document.removeEventListener('visibilitychange',onScroll);contact.style.paddingBottom=oldPadding;article.style.position=oldArticlePosition;restoreBlocks();cta.removeEventListener('click',goContact);if(oldCTAHref===null)cta.removeAttribute('href');else cta.setAttribute('href',oldCTAHref);cta.style.opacity=oldCTAOpacity;cta.style.transform=oldCTATransform;cta.style.transition=oldCTATransition;Object.assign(cta.style,oldButton);if(ctaGroup&&oldGroup)Object.assign(ctaGroup.style,oldGroup);ui.choice=false;ui.playing=false;ui.reward=null;ctx.clearRect(0,0,layer.width,layer.height);if(layer.parentElement!==document.body)document.body.append(layer);Object.assign(layer.style,{position:'fixed',inset:'0',width:'100%',height:'100%',top:'0',left:'0'});}
  // Expose an unobtrusive read-only snapshot for testing and an optional replay hook.
  return {article,destroy,startGame,leaveGame,goContact,mobileFire,mobileJump,returnToLevel:()=>scrollToFloor(gameFloor),getState:()=>({started,current,target:platforms.length?target():null,motion:motion?.type??null,collected,kills,won,mode,health,damageSource,enemyPosition:enemy?{x:enemy.x,y:enemy.y,h:enemy.h??null}:null,level:level+1,gameFloor,prone,hop:hopHeight(performance.now())>0,score,goal:GOALS[level],choiceReady:!!playButton,enemyKind:enemy?.kind??null,enemyMaxHP:enemy?.maxHP??null,enemyHP:enemy?.hp??null,enemyState:enemy?.state??null,shots:shots.length,lastFire,spritesReady:!!frames,mobileDocumentLayer:!!surface.mobile,canvasSize:[surface.w,surface.h],hero:pos?{...pos}:null})};
}
let instance = null;
let motionPreference;
let fireTimer = null;
function stopMobileFire() { clearInterval(fireTimer); fireTimer = null; }
function startMobileFire(event) {
  if (fireTimer !== null) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  instance?.mobileFire();
  fireTimer = setInterval(() => instance?.mobileFire(), 140);
}
function onVisibilityChange() { if (document.hidden) stopMobileFire(); }
watch(() => ui.playing, playing => { if (!playing) stopMobileFire(); });
function syncMotionPreference() {
  instance?.destroy(); instance = null;
  if (!motionPreference.matches && canvas.value) {
    const article = anchor.value?.closest('article.consulting');
    if (article) instance = mount(article);
  }
}
onMounted(() => { motionPreference = matchMedia('(prefers-reduced-motion: reduce)'); syncMotionPreference(); motionPreference.addEventListener('change', syncMotionPreference); window.addEventListener('blur', stopMobileFire); document.addEventListener('visibilitychange', onVisibilityChange); });
onBeforeUnmount(() => { stopMobileFire(); window.removeEventListener('blur', stopMobileFire); document.removeEventListener('visibilitychange', onVisibilityChange); motionPreference?.removeEventListener('change', syncMotionPreference); instance?.destroy(); });
</script>

<template>
  <span ref="anchor" aria-hidden="true" />
  <Teleport v-if="ui.choice" to="#commando-actions">
    <button ref="playButtonRef" type="button" class="commando-play" :disabled="ui.playing" @click="instance?.startGame()">{{ ui.playing ? 'ИГРА ИДЁТ' : ui.replay ? 'СЫГРАТЬ СНОВА?' : 'СЫГРАТЬ?' }}</button>
  </Teleport>
  <Teleport to="body">
    <canvas ref="canvas" class="commando-overlay" aria-hidden="true" />
    <div v-if="ui.playing" class="commando-hud" role="status">
      <div :aria-label="`Жизни ${ui.health} из 4`" class="commando-hearts">{{ '♥'.repeat(Math.ceil(ui.health)) }}{{ '♡'.repeat(4 - Math.ceil(ui.health)) }}</div>
      <div>{{ ui.progress }}</div>
      <div class="commando-hud-actions"><button type="button" @click="instance?.returnToLevel()">К уровню</button><button type="button" @click="instance?.leaveGame()">Выйти из игры</button></div>
    </div>
    <div v-if="ui.playing" class="commando-mobile-controls">
      <button type="button" @pointerdown.prevent="instance?.mobileJump()">Прыжок</button>
      <button type="button" @pointerdown.prevent="startMobileFire" @pointerup="stopMobileFire" @pointercancel="stopMobileFire" @lostpointercapture="stopMobileFire" @contextmenu.prevent>Огонь</button>
    </div>
    <div v-if="ui.reward" class="commando-backdrop" @click.self="ui.reward = null">
      <div class="commando-reward" role="dialog" aria-modal="true" aria-label="Награда за игру">
        <button type="button" class="commando-close" aria-label="Закрыть награду" @click="ui.reward = null">×</button>
        <div class="commando-title">{{ ui.reward === 'defeat' ? 'Отличная попытка!' : 'Вы выиграли' }} <strong>25%</strong> скидку на мои услуги!</div>
        <p>Чтобы скидка сработала, напишите кодовое слово <b>GAMEOVER</b> в вашей заявке.</p>
        <a href="#consulting-contact" @click="ui.reward = null; instance?.goContact($event)">Подать заявку →</a>
      </div>
    </div>
  </Teleport>
</template>
<style scoped>
.commando-overlay { position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:12; image-rendering:pixelated }
.commando-play { min-height:56px; padding:12px 16px; background:#d4ef99; border:1px solid #d4ef99; border-radius:.5rem; color:#14190d; font-weight:bold; cursor:pointer }
.commando-play:disabled { opacity:.65; cursor:default }
.commando-hud { position:fixed; left:12px; bottom:14px; z-index:13; padding:8px 11px; background:#0f0f0ff2; border:2px solid #d4ef99; color:#d4ef99; font:bold 12px/1.3 monospace; box-shadow:3px 3px #000; max-width:calc(100vw - 24px) }
.commando-hearts { color:#ed303a; font-size:22px; letter-spacing:4px; margin-bottom:5px }
.commando-hud-actions { display:flex; gap:12px; margin-top:8px }.commando-hud button { text-decoration:underline }
.commando-mobile-controls { display:none }
@media (pointer: coarse) {
  .commando-hud { top:max(12px, env(safe-area-inset-top)); bottom:auto }
  .commando-mobile-controls { position:fixed; z-index:13; left:12px; right:12px; bottom:max(14px, env(safe-area-inset-bottom)); display:flex; justify-content:space-between; pointer-events:none }
  .commando-mobile-controls button { pointer-events:auto; touch-action:none; user-select:none; -webkit-user-select:none; min-width:90px; min-height:56px; padding:12px 16px; border:2px solid #d4ef99; border-radius:.5rem; background:#0f0f0feF; color:#d4ef99; font:bold 14px monospace }
  .commando-mobile-controls button:active { background:#d4ef99; color:#14190d }
}
.commando-backdrop { position:fixed; z-index:10000; inset:0; display:grid; place-items:center; padding:20px; background:#000b }
.commando-reward { position:relative; max-width:560px; width:100%; text-align:center; padding:40px 24px 32px; background:#131810; border:4px solid #d4ef99; box-shadow:0 0 0 5px #111,0 0 0 8px #d4ef99,9px 10px 0 8px #000; color:#f5ffc8; font-family:monospace }
.commando-close { position:absolute; right:9px; top:7px; color:#d4ef99; font:bold 26px monospace }.commando-title { font:bold clamp(18px,4.4vw,36px)/1.25 monospace; text-transform:uppercase; text-shadow:3px 3px #8e3f22 }.commando-title strong { color:#ff9e59; font-size:1.55em }.commando-reward p { margin:20px auto 0; color:#d4ef99; max-width:400px }.commando-reward a { display:inline-block; margin-top:20px; padding:13px 22px; background:#d4ef99; color:#10130d; font-weight:bold; box-shadow:5px 5px #536339 }
</style>
