<script setup>
// The canvas is scoped to this page component and removed by Vue on navigation.
const canvas = ref(null);
const anchor = ref(null);
const { isRussian } = useSiteLocale();
const ASSETS = {
  r: "/assets/images/it-commando/r.png",
  red: "/assets/images/it-commando/red.png",
  hero: "/assets/images/it-commando/hero.png",
  blue: "/assets/images/it-commando/blue.gif",
  enemy: "/assets/images/it-commando/enemy.gif"
};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const random=(a,b)=>a+Math.random()*(b-a);
const RUN=[[270,528,94,145],[369,528,79,145],[456,528,88,145],[369,528,79,145]];
const IDLE=[328,74,101,135], FIRE=[328,74,101,135];
const ROLL=[[57,682,74,87],[137,686,88,82],[228,682,76,88],[304,684,91,86]];
const ENEMY=[[0,0,66,64],[66,0,66,64],[133,0,56,64],[190,0,55,64]];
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
  const portrait=article.querySelector('.portrait'),cta=article.querySelector('.primary-contact'),contact=article.querySelector('#consulting-contact'),sections=[...article.querySelectorAll(':scope > section.section')];
  if(!portrait||!contact||!sections.length)return null;
  const layer = canvas.value;
  if (!layer) return null;
  const ctx=layer.getContext('2d');
  let frames,dead=false,raf=0,platforms=[],spawn,bounds,pos,current=-1,motion=null,started=false,scale=48,face=-1,lastTime=0,nextEncounter=Infinity,enemy=null,shots=[],effects=[],introAt=0,collected=false,resizeTimer=0;const keys=new Set();let manualX=null,lastFire=0,keyboardTarget=null,keyboardScrollTop=0,keyboardUntil=0,lastWidth=innerWidth;
  function measure(){
    const a=docRect(article),p=docRect(portrait),b=cta?docRect(cta):docRect(portrait),f=docRect(contact),pad=innerWidth<768?23:37;
    bounds={left:a.left+pad,right:a.right-pad};const {left,right}=bounds,y=docRect(sections[0]).top;
    spawn={x:clamp((p.left+p.right)/2,left,right),y};if(innerWidth<768)spawn.x=right;
    let end=clamp(b.right+17,left,right);if(spawn.x-end<100)end=Math.max(left,spawn.x-Math.min(210,(right-left)*.62));
    platforms=[{x:end,y},...sections.slice(1).map((el,i)=>({x:i%2?right-12:left+12,y:docRect(el).top})),{x:right-12,y:f.top}];
    scale=innerWidth<768?40:48;if(current>=0&&!motion){pos={x:manualX===null?platforms[current].x:clamp(manualX,bounds.left,bounds.right),y:platforms[current].y};}
  }
  function size(){const dpr=Math.min(devicePixelRatio||1,2);layer.width=Math.round(innerWidth*dpr);layer.height=Math.round(innerHeight*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;}
  function target(){
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)return platforms.length-1;
    const gate=scrollY+innerHeight*.7+2;
    let i=motion?.to??Math.max(current,0);
    // Avoid switching back and forth when the mobile browser chrome changes height.
    while(i<platforms.length-1&&platforms[i+1].y<=gate-24)i++;
    while(i>0&&platforms[i].y>gate+24)i--;
    return i;
  }
  function clearEncounter(now){if(enemy)nextEncounter=now+random(7000,18500);enemy=null;shots=[];effects=[];}
  function jump(now,to){manualX=null;const end={...platforms[to]};let from={...pos};if(from.y-scrollY<-95||from.y-scrollY>innerHeight+95)from={x:clamp(end.x+(to>current?-100:100),28+scrollX,innerWidth-28+scrollX),y:scrollY-55};motion={type:'jump',from,end,to,start:now,dir:end.x>=from.x?1:-1,duration:clamp(550+Math.abs(end.y-from.y)*.17,650,1250)};clearEncounter(now);}
  function draw(frame,x,y,h,dir=-1,alpha=1){if(!frame)return;const w=frame.width/frame.height*h;ctx.save();ctx.globalAlpha=alpha;ctx.translate(Math.round(x-scrollX),Math.round(y-scrollY));if(dir===1)ctx.scale(-1,1);ctx.drawImage(frame,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));ctx.restore();}
  function center(frame,x,y,h,alpha=1){draw(frame,x,y+h/2,h,-1,alpha);}
  function drawControls(now){
    const elapsed=now-introAt;
    if(!introAt||elapsed>9000||current>0||matchMedia('(hover: none) and (pointer: coarse)').matches)return;
    const alpha=clamp((9000-elapsed)/1200,0,1);
    const x=clamp(pos.x-scrollX,105,innerWidth-105),y=pos.y-scrollY-scale-24;
    ctx.save();ctx.globalAlpha=alpha;ctx.font='12px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='rgba(15,15,15,.88)';ctx.fillRect(x-100,y-11,200,22);
    ctx.fillStyle='#d4ef99';ctx.fillText(isRussian.value ? '← → ↓ ↑   X — огонь' : '← → ↓ ↑   X — fire',x,y);
    ctx.restore();
  }
  function ring(list,x,y,t,h){if(t<0||t>=1)return;center(list[Math.min(list.length-1,Math.floor(t*list.length))],x,y,h*(.58+t*.55),1-t*.58);}
  function spawnEnemy(now){
    if(!pos||motion||current<0||pos.y-scrollY<75||pos.y-scrollY>innerHeight-15)return;
    const left=bounds.left,right=bounds.right;let direction=(right-pos.x>pos.x-left)?1:-1;if(Math.random()<.30&&((direction===1?pos.x-left:right-pos.x)>140))direction*=-1;
    let x=direction===1?right-9:left+9;if(Math.abs(x-pos.x)<120)x=clamp(pos.x+direction*140,left,right);
    if(Math.abs(x-pos.x)<70){nextEncounter=now+4000;return;}
    enemy={x,y:pos.y,dir:-direction,born:now,hp:3,nextShot:now+1050,impact:0,state:'spawn'};face=direction;shots=[];
  }
  function combat(now,dt){
    if(!enemy&&now>=nextEncounter)spawnEnemy(now);if(!enemy)return false;
    const e=enemy;
    if(e.state==='dead'){
      ring(frames.blueBig,e.x,e.y-scale*.48,(now-e.deadAt)/700,scale*1.35);ring(frames.blueSmall,e.x,e.y-scale*.48,(now-e.deadAt)/350,scale*.65);
      if(now-e.deadAt>=760){enemy=null;nextEncounter=now+random(7000,20000);}return false;
    }
    face=e.x>=pos.x?1:-1;e.dir=-face;
    if(e.state==='spawn'){
      ring(frames.blueBig,e.x,e.y-scale*.45,(now-e.born)/800,scale*1.48);
      if(now-e.born>=650)e.state='live';else{draw(frames.enemy[0],e.x,e.y,scale*.92,e.dir,clamp((now-e.born)/700,0,.8));return false;}
    }
    const gap=Math.abs(e.x-pos.x);if(gap>95)e.x+=e.dir*Math.min(48*dt/1000,gap-95);
    // Enemy sheet faces left in its first four frames.
    draw(frames.enemy[Math.floor((now-e.born)/145)%frames.enemy.length],e.x,e.y,scale*.96,e.dir,e.impact&&now-e.impact<125?.52:1);
    if(now>=e.nextShot){const gunY=pos.y-scale*.56;shots.push({x:pos.x+face*scale*.43,y:gunY,dir:face,born:now});lastFire=now;e.nextShot+=700;}

    return true;
  }
  function fire(now){
    if(!pos||now-lastFire<200)return;
    shots.push({x:pos.x+face*scale*.43,y:pos.y-scale*.56,dir:face,born:now});
    lastFire=now;
  }
  function updateShots(now,dt){
    shots=shots.filter(shot=>{
      const previous=shot.x;
      shot.x+=shot.dir*560*dt/1000;
      center(frames.bullet,shot.x,shot.y,Math.max(7,scale*.16));
      if(enemy?.state==='live' && Math.abs(shot.y-(enemy.y-scale*.56))<scale*.45 &&
        (Math.abs(enemy.x-shot.x)<14||(previous-enemy.x)*(shot.x-enemy.x)<=0)){
        enemy.hp--;enemy.impact=now;effects.push({x:enemy.x,y:enemy.y-scale*.53,t:now});
        if(enemy.hp<=0){enemy.state='dead';enemy.deadAt=now;}
        return false;
      }
      return now-shot.born<2200 && shot.x>=scrollX-30 && shot.x<=scrollX+innerWidth+30;
    });
  }
  function request(){if(!raf&&!dead&&!document.hidden)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;ctx.clearRect(0,0,innerWidth,innerHeight);if(dead||!frames||!platforms.length)return;const dt=lastTime?clamp(now-lastTime,0,60):16;lastTime=now;if(keyboardTarget!==null && now>=keyboardUntil && !motion) keyboardTarget=null;
    const next=keyboardTarget??target();
    if(!started){if(next===0&&spawn.y-scrollY>innerHeight+105){request();return;}started=true;pos={...spawn};if(next===0){motion={type:'intro',start:now,duration:4200,from:{...spawn},end:{...platforms[0]},to:0,dir:-1};introAt=now;}else{current=0;collected=true;jump(now,next);}}
    if(motion&&motion.to!==next){collected=true;jump(now,next);}if(!motion&&next!==current)jump(now,next);
    let pose=frames.idle,roll=false,visible=true,isCombat=false;
    if(motion){const m=motion,t=clamp((now-m.start)/m.duration,0,1);face=m.dir;
      if(m.type==='intro'){
        const elapsed=now-m.start;const redT=elapsed/960;ring(frames.portal,m.from.x,m.from.y-scale*.42,redT,scale*1.65);
        // R exits first, hovers ahead, and is caught after a deliberately slower run.
        const rT=clamp((elapsed-125)/3400,0,1);const rX=lerp(m.from.x,m.end.x,smooth(rT));const rY=m.from.y-scale*.65-11*Math.sin(rT*Math.PI)-5*Math.sin(elapsed/90);
        if(elapsed>=125&&!collected){center(frames.r,rX,rY,scale*.48,clamp((elapsed-125)/200,0,1));}
        const runT=clamp((elapsed-760)/3440,0,1);pos={x:lerp(m.from.x,m.end.x,runT),y:m.end.y};visible=elapsed>=760;pose=frames.run[Math.floor(elapsed/155)%frames.run.length];
        if(runT>.92&&!collected){collected=true;effects.push({x:rX,y:rY,t:now,pickup:true});}
      }else{const u=smooth(t),arc=Math.sin(Math.PI*t)*clamp(55+Math.abs(m.end.y-m.from.y)*.055,55,112);pos={x:lerp(m.from.x,m.end.x,u),y:lerp(m.from.y,m.end.y,u)-arc};roll=t>.11&&t<.87;pose=roll?frames.roll[Math.floor((t-.11)*15)%frames.roll.length]:frames.run[Math.floor(t*10)%frames.run.length];}
      if(t===1){const wasIntro=m.type==='intro';current=m.to;pos={...m.end};motion=null;pose=frames.idle;roll=false;visible=true;if(wasIntro||!Number.isFinite(nextEncounter))nextEncounter=now+10000;}
    }else{const steering=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);if(steering&&pos){manualX=clamp(pos.x+steering*(innerWidth<768?115:150)*dt/1000,bounds.left,bounds.right);pos.x=manualX;face=steering;pose=frames.run[Math.floor(now/140)%frames.run.length];}isCombat=combat(now,dt);if(isCombat&&(!steering||now-lastFire<200))pose=frames.fire;}
    if(pos&&visible){
      if(keys.has('KeyX'))fire(now);
      if(now-lastFire<200&&!roll)pose=frames.fire;
      updateShots(now,dt);
      draw(pose,pos.x,pos.y,roll?scale*.69:scale,face);drawControls(now);
    }
    effects=effects.filter(e=>now-e.t<(e.pickup?460:360));for(const e of effects){const t=(now-e.t)/(e.pickup?460:360);if(e.pickup){ring(frames.portal,e.x,e.y,t,scale*.65);}else ring(frames.blueSmall,e.x,e.y,t,scale*.44);}
    request();
  }
  const inputTarget=e=>e.target?.closest?.('input,textarea,select,button,[contenteditable=true]');
  const keydown=e=>{
    if(inputTarget(e)||e.altKey||e.ctrlKey||e.metaKey||!started)return;
    if(e.code==='KeyX'){keys.add('KeyX');fire(performance.now());request();return;}
    if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      if(e.repeat||!platforms.length)return;
      const from=keyboardTarget??motion?.to??Math.max(current,0);
      keyboardTarget=clamp(from+(e.key==='ArrowDown'?1:-1),0,platforms.length-1);
      const bottom=Math.max(0,document.documentElement.scrollHeight-innerHeight);
      keyboardScrollTop=keyboardTarget===platforms.length-1 ? bottom : clamp(platforms[keyboardTarget].y-innerHeight*.7+26,0,bottom);
      keyboardUntil=performance.now()+1600;
      window.scrollTo({top:keyboardScrollTop,behavior:'smooth'});
      request();
      return;
    }
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();keys.add(e.key);request();
  };
  const keyup=e=>{if(e.code==='KeyX')keys.delete('KeyX');if(keys.has(e.key)){keys.delete(e.key);if(!inputTarget(e))e.preventDefault();}};const blur=()=>keys.clear();
  addEventListener('keydown',keydown);addEventListener('keyup',keyup);addEventListener('blur',blur);
  const onScroll=()=>request();
  const onResize=()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{
      if(dead)return;
      size();
      // Address bars changing height should not interrupt a jump or reset combat.
      if(innerWidth!==lastWidth){
        lastWidth=innerWidth;
        measure();
        if(motion&&pos){
          const now=performance.now();
          motion={...motion,from:{...pos},end:{...platforms[motion.to]},start:now,duration:Math.max(200,motion.duration-(now-motion.start))};
        }
        clearEncounter(performance.now());
      }
      request();
    },75);
  };
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onResize,{passive:true});document.addEventListener('visibilitychange',onScroll);let ro;if('ResizeObserver'in window){ro=new ResizeObserver(()=>{if(!dead){measure();request();}});ro.observe(article);}
  Promise.all(Object.entries(ASSETS).map(async([k,v])=>[k,await load(v)])).then(entries=>{if(dead)return;const a=Object.fromEntries(entries);frames={run:RUN.map(b=>cut(a.hero,b,true)),roll:ROLL.map(b=>cut(a.hero,b,true)),idle:cut(a.hero,IDLE,true),fire:cut(a.hero,FIRE,true),r:a.r,bullet:cut(a.red,[53,19,9,10]),portal:[[4,49,28,30],[43,47,31,32],[41,84,33,38]].map(b=>cut(a.red,b)),enemy:ENEMY.map(b=>cut(a.enemy,b)),blueBig:[0,34,68,102].map(x=>cut(a.blue,[x,0,34,33])),blueSmall:[0,34,68,102].map(x=>cut(a.blue,[x,33,34,15]))};size();measure();request();}).catch(e=>{console.warn('IT Commando: could not load sprites',e);destroy();});
  function destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);clearTimeout(resizeTimer);ro?.disconnect();removeEventListener('scroll',onScroll);removeEventListener('resize',onResize);removeEventListener('keydown',keydown);removeEventListener('keyup',keyup);removeEventListener('blur',blur);document.removeEventListener('visibilitychange',onScroll);ctx.clearRect(0,0,layer.width,layer.height);}
  return { destroy };
}
let instance = null;
let motionPreference;

function syncMotionPreference() {
  instance?.destroy();
  instance = null;
  if (!motionPreference.matches && canvas.value) {
    const article = anchor.value?.closest("article.consulting");
    if (article) instance = mount(article);
  }
}

onMounted(() => {
  motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  syncMotionPreference();
  motionPreference.addEventListener("change", syncMotionPreference);
});

onBeforeUnmount(() => {
  motionPreference?.removeEventListener("change", syncMotionPreference);
  instance?.destroy();
});
</script>

<template>
  <span ref="anchor" aria-hidden="true" />
  <Teleport to="body">
    <canvas ref="canvas" class="commando-overlay" aria-hidden="true" />
  </Teleport>
</template>

<style scoped>
.commando-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 12;
  image-rendering: pixelated;
}
</style>
