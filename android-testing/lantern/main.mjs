import {DT,Street,Run,MissionClock,clamp,pt,distance} from './logic.mjs?v=2';
import {View} from './street.mjs?v=3';
import {Sound} from './sound.mjs';
import {words,language} from './words.mjs?v=3';

const el=Object.fromEntries(Array.from(document.querySelectorAll('[id]')).map(n=>[n.id,n]));
const text=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
const label=(node,value)=>{node.setAttribute('aria-label',value);node.title=value;};
const mobile=matchMedia('(pointer:coarse)');const quiet=matchMedia('(prefers-reduced-motion:reduce)');
const health=Array.from(el.hearts.children),[water,battery]=el.pockets.children;
const needle=el.power.firstElementChild,progress=el['use-progress'].firstElementChild;
const knob=el.stick.firstElementChild;
let lang=language((new URL(location.href).searchParams.get('lang')||navigator.language||'en').toLowerCase().split('-')[0]);
let w=words[lang],mode='title',view,street,run,loading=true,failed=false;
const missionClock=new MissionClock();
let keys=new Set(),finger=null,dash=null,axis=pt(0,0),t=0,stamp=0,anim=0,flash=0,backup=0;
let sprintLock=false,pressStarted=0;
let notice=null,best=[Infinity,Infinity],lastStage=-1,lastHp=-1;
const touchUI=()=>mobile.matches||view?.tall||view?.vw<=760;
const audio=new Sound(()=>{refreshSound();if(mode==='play')announce('unavailable',1.8);else{text(el.load,w.unavailable);el.load.hidden=false;}});
const image=async name=>{
  const pic=new Image();pic.src='./art/'+name+'.png?v=3';await pic.decode();return pic;
};
const timeFmt=seconds=>{const s=Math.ceil(seconds);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const shortSec=seconds=>seconds.toFixed(1).replace('.',lang==='ru'?',':'.');

function refreshSound(){
  el.sound.setAttribute('aria-pressed',String(audio.enabled));
  label(el.sound,audio.enabled?w.soundOff:w.soundOn);
}
function translate(){
  w=words[lang];
  document.documentElement.lang=lang==='zh'?'zh-CN':lang;
  document.title=w.name+' · Deadshore Survivor';
  el.locale.value=lang;
  text(el.langMark,w.lang);label(el.locale,w.language);
  el.join.href='../?lang='+lang+'#deadshore';
  label(el.pause,w.pause);label(el.lure,w.lure);label(el.dash,w.sprint);
  label(el.game,w.location);refreshSound();
  if(failed)text(el.load,w.again);else if(loading)text(el.load,w.load);
  document.querySelectorAll('[data-word]').forEach(n=>text(n,w[n.dataset.word]));
  if(notice)text(el.notice,w[notice.key]);
  if(run&&mode!=='play')summary();
  lastStage=lastHp=-1;
}
function resetInput(){
  keys.clear();finger=null;dash=null;sprintLock=false;axis=pt(0,0);
  el.stick.classList.remove('live');el.stick.style.left='';el.stick.style.top='';knob.style.transform='';
  el.dash.classList.remove('down');
}
function scene(next){
  mode=next;document.body.dataset.scene=next;
  const playing=mode==='play';
  el.pockets.hidden=el.vitals.hidden=el.clock.hidden=el.hud.hidden=el.pause.hidden=!playing;
  el.overlay.hidden=playing||mode==='title';el.opening.hidden=mode!=='title';
  el.wash.style.opacity='0';flash=0;
  text(el.load,'');el.load.hidden=true;
  resetInput();stamp=0;missionClock.reset(performance.now());
  if(backup){clearTimeout(backup);backup=0;}
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  if(!el.overlay.hidden)summary();
  if(playing)updateHud();
  audio.sync(next!=='paused');
  if(!document.hidden){paint();wake();}
}
function start(hard){
  if(!street||!view)return;
  run=new Run(street,hard);
  lastStage=lastHp=-1;
  el.lure.disabled=false;battery.hidden=!hard;
  el.notice.hidden=true;notice=null;
  scene('play');audio.play('start');announce(hard?(touchUI()?'rush':'rushKeys'):(touchUI()?'touch':'first'),3.45);
}
function pause(){
  if(mode==='play'){scene('paused');}
}
function resume(){if(mode==='paused'){lastStage=-1;scene('play');}}
function menu(){run=null;scene('title');}
function summary(){
  const won=mode==='won',paused=mode==='paused';
  const i=Number(run.hard),dt=run.seconds-run.left;
  text(el.label,won?w.quiet:run.hard?w.overrun:w.standard);
  text(el.big,paused?w.pause:w[mode]);
  el.face.hidden=!won;
  if(won)view.icon(el.face,'lin1');
  text(el.details,won?(run.hard?w.thanksHard:w.thanks):paused?(touchUI()?w.pauseMobile:w.pauseText):mode==='time'?w.late:w.tip);
  const result=w.result.replace('{s}',shortSec(dt)).replace('{h}',String(run.hits));
  if(won)best[i]=Math.min(best[i],dt);
  text(el.timing,result);
  el.record.hidden=!won;
  if(won)text(el.record,w.best.replace('{s}',shortSec(best[i])));
  text(el.again,paused?w.continue:won&&!run.hard?w.next:w.retry);
}
function action(){
  if(mode==='paused')resume();
  else if(mode==='title')start(false);
  else if(mode!=='play')start(run.hard||mode==='won');
}
function announce(key,span=2,warn=false){
  if(!run||mode!=='play')return;
  text(el.notice,w[key]);el.notice.classList.toggle('warn',warn);
  el.notice.hidden=false;notice={until:run.left-span,key};
}
function readEvents(){
  for(const e of run.events.splice(0)){
    audio.play(e);
    if(e==='water'||e==='cell')announce(e,1.8);
    else if(e==='bell')announce('ring',1.8);
    else if(e==='gate')announce(run.hard?'gateHard':'gate',1.65);
    else if(e==='blocked')announce('blocked',1.2,true);
    else if(e==='hurt'){flash=1;announce('hurt',1.1,true);}
    else if(e==='warn'&&(!notice||notice.key!=='hurt'))announce('warn',1.32,true);
  }
  if(notice&&run.left<=notice.until){el.notice.hidden=true;notice=null;}
}
function resize(){
  if(!view)return;
  view.resize(Math.max(1,el.stage.clientWidth),Math.max(1,el.stage.clientHeight));
  if(mode==='paused')summary();
  if(mode==='play')resetInput();
  paint();
}
function updateHud(){
  if(!view||!run||mode!=='play')return;
  const r=run,stage=r.stage;
  if(lastStage!==stage){
    lastStage=stage;
    text(el.step,(stage+1-(stage===3&&!r.hard?1:0))+'/'+(r.hard?4:3));
    text(el.mission,w.goals[stage]);
    label(el.beacon,w.marker+' · '+w.goals[stage]);
    view.icon(el['action-icon'],['item_water','item_house','item_battery','item_water'][stage]);
    water.classList.toggle('absent',!r.water);battery.classList.toggle('absent',!r.cell);
  }
  if(lastHp!==r.hp){
    lastHp=r.hp;health.forEach((heart,i)=>heart.classList.toggle('empty',i>=lastHp));
    label(el.hearts,w.hearts+' '+lastHp+'/3');
  }
  text(el.clock,timeFmt(r.left));el.clock.classList.toggle('danger',r.left<=10);
  needle.style.transform='scaleX('+r.energy.toFixed(3)+')';
  el.power.classList.toggle('tired',r.rest>0);
  const sprinting=sprintLock||dash!==null||keys.has('ShiftLeft')||keys.has('ShiftRight');
  el.dash.classList.toggle('down',sprinting);
  if(el.dash.getAttribute('aria-pressed')!==String(sprinting))el.dash.setAttribute('aria-pressed',String(sprinting));
  el.lure.disabled=!!r.bell||r.work>0;
  const ready=r.canUse;
  text(el.action,ready?w.verbs[stage]:w.go);
  el.interact.disabled=r.work>0;
  el.interact.classList.toggle('ready',ready&&!r.work);
  el['use-progress'].hidden=r.work<=0;el.beacon.hidden=r.work>0;
  if(r.work>0){
    const p=view.screen(r.hero,-54);
    el['use-progress'].style.transform='translate('+Math.round(p.x-38)+'px,'+Math.round(p.y)+'px)';
    progress.style.transform='scaleX('+(1-r.work/r.useTime)+')';
  }
  if(run.target&&!run.work)pointToGoal(r);
  el.wash.style.opacity=quiet.matches?'0':Math.min(.9,flash).toFixed(2);
}
function pointToGoal(r){
  const p=view.screen(r.hero,-17),q=view.screen(r.target,[ -37,-49,-36,-58 ][r.stage]);
  const left=29,right=view.vw-29;
  const high=Math.min(view.vh*.42,(notice?el.notice:el.order).getBoundingClientRect().bottom+25);
  const low=Math.max(high+1,view.vh-(view.tall?105:47));
  const off=q.x<left||q.x>right||q.y<high||q.y>low;
  let tx=q.x,ty=q.y;
  if(off){
    const dx=q.x-p.x,dy=q.y-p.y;
    const u=Math.min(1,dx===0?Infinity:((dx<0?left:right)-p.x)/dx,dy===0?Infinity:((dy<0?high:low)-p.y)/dy);
    tx=clamp(p.x+u*dx,left,right);ty=clamp(p.y+u*dy,high,low);
    el.arrow.style.setProperty('--angle',Math.atan2(dy,dx).toFixed(2)+'rad');
  }
  const pad=el.pad.getBoundingClientRect();
  const ceiling=tx>pad.left-22?pad.top:touchUI()&&tx<151?view.vh-Math.min(160,view.vw*.3+33):view.vh;
  if(ty>ceiling-26){
    ty=Math.max(high,ceiling-26);
    el.arrow.style.setProperty('--angle',Math.atan2(q.y-p.y,q.x-p.x).toFixed(2)+'rad');
  }
  const close=Math.hypot(tx-p.x,ty-p.y)<Math.max(46,view.sy*33);
  // When standing beside the marker, leave the survivor's sprite readable.
  if(close)tx=clamp(p.x+(q.x<p.x?-1:1)*Math.max(40,view.sx*25),left,right);
  el.beacon.classList.toggle('near',close);
  el.beacon.classList.toggle('off',off||ty!==q.y);
  el.beacon.classList.toggle('ready',r.canUse);
  el.beacon.style.transform='translate('+Math.round(tx-26)+'px,'+Math.round(ty-26)+'px)';
}
function tapGoal(){
  if(mode!=='play'||run.work||!run.target)return;
  // One deliberate tap per goal, regardless of aspect ratio. Steering cancels it.
  run.walkTo(run.target.x,run.target.y,true);
}
function ground(x,y){
  if(mode!=='play')return;
  const p=view.fromScreen(x,y),target=run.target;
  if(target&&distance(p,target)<28)tapGoal();
  else run.walkTo(p.x,p.y);
}
function tick(){
  const axisHeld=(a,b)=>Number(keys.has(a)||keys.has(b));
  run.tick({x:axis.x+axisHeld('ArrowRight','KeyD')-axisHeld('ArrowLeft','KeyA'),
            y:axis.y+axisHeld('ArrowDown','KeyS')-axisHeld('ArrowUp','KeyW'),
            run:!!axisHeld('ShiftLeft','ShiftRight')||dash!==null||sprintLock});
  flash=Math.max(0,flash-3*DT);readEvents();
  if(run.phase!=='play')scene(run.phase);
}
function paint(){
  if(!view)return;
  view.frame(run,t,quiet.matches,lang);
  if(mode==='play')updateHud();
}
function advance(ms){
  const n=missionClock.take(ms);
  if(n<0){pause();return;}
  if(n===0)return;
  for(let i=0;i<n&&mode==='play';i++){t+=DT;tick();}
  if(mode==='play')paint();
}
function stalledFrame(){
  backup=0;
  if(document.hidden||!view||mode!=='play')return;
  const ms=performance.now();
  if(ms-missionClock.last>=45)advance(ms);
  wake();
}
function draw(){
  anim=0;if(document.hidden||!view)return;
  const ms=performance.now();
  if(mode==='play')advance(ms);
  else if(mode==='title'&&!quiet.matches&&(!stamp||ms-stamp>=1000/30)){
    t+=stamp?Math.min(.11,(ms-stamp)/1000):0;stamp=ms;paint();
  }
  wake();
}
function wake(){
  if(document.hidden)return;
  if(!anim&&(mode==='play'||(mode==='title'&&!quiet.matches)))anim=requestAnimationFrame(draw);
  if(!backup&&mode==='play')backup=setTimeout(stalledFrame,64);
}
function unhide(){if(document.hidden){pause();resetInput();audio.sync(false);}else{stamp=0;audio.sync(mode!=='paused');wake();}}
document.addEventListener('visibilitychange',unhide);
window.addEventListener('pagehide',()=>{pause();audio.sync(false);});
window.addEventListener('pageshow',unhide);
window.addEventListener('blur',()=>{pause();resetInput();});
window.addEventListener('resize',resize);
quiet.addEventListener('change',()=>{paint();wake();});

const codes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyQ','KeyE','Space','Escape','KeyP']);
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing||e.target===el.locale)return;
  if(mode!=='play'){
    if(e.code==='Escape'&&mode==='paused')resume();
    if((e.code==='Enter'||e.code==='Space')&&!e.repeat&&e.target===document.body&&!loading&&!failed){e.preventDefault();action();}
    return;
  }
  if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
  if(!codes.has(e.code))return;
  e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyP'||e.code==='Escape'){pause();return;}
  if(e.code==='KeyQ'){run.dropBell();return;}
  if(e.code==='KeyE'||e.code==='Space'){tapGoal();return;}
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function beginPointer(e){
  if(mode!=='play'||e.button!==0||finger!==null)return;
  el.game.setPointerCapture(e.pointerId);
  finger={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};
}
el.game.addEventListener('pointerdown',beginPointer);
el.game.addEventListener('pointermove',e=>{
  if(mode!=='play'||!finger||e.pointerId!==finger.id)return;
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y,l=Math.hypot(dx,dy);
  if(!finger.drag&&l<7)return;
  finger.drag=true;
  el.stick.classList.add('live');const half=el.stick.offsetWidth/2;
  el.stick.style.left=(finger.x-half)+'px';el.stick.style.top=(finger.y-half)+'px';
  axis=l<5?pt(0,0):pt(dx/l,dy/l);
  knob.style.transform='translate('+roundAxis(axis.x)+'px,'+roundAxis(axis.y)+'px)';
  function roundAxis(v){return Math.round(v*Math.min(l,half*.61));}
});
function endPointer(e){
  if(finger&&finger.id===e.pointerId){
    if(e.type==='pointerup'&&!finger.drag)ground(e.clientX,e.clientY);
    finger=null;axis=pt(0,0);knob.style.transform='';
    el.stick.classList.remove('live');el.stick.style.left='';el.stick.style.top='';
  }
  if(dash===e.pointerId){
    dash=null;
    // A short tap latches sprint for a one-handed run. A held press is momentary.
    sprintLock=e.type==='pointerup'&&e.timeStamp-pressStarted<340&&!sprintLock;
  }
}
el.dash.addEventListener('pointerdown',e=>{
  if(mode!=='play'||dash!==null||e.button!==0)return;
  pressStarted=e.timeStamp;dash=e.pointerId;el.dash.setPointerCapture(e.pointerId);
});
el.dash.addEventListener('click',e=>{if(mode==='play'&&!e.detail)sprintLock=!sprintLock;});
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,endPointer);
el.beacon.addEventListener('click',tapGoal);
el.interact.addEventListener('click',tapGoal);
el.lure.addEventListener('click',()=>{if(mode==='play')run.dropBell();});
el.pause.addEventListener('click',pause);
el.normal.addEventListener('click',()=>start(false));
el.hard.addEventListener('click',()=>start(true));
el.menu.addEventListener('click',menu);
el.again.addEventListener('click',action);
el.sound.addEventListener('click',()=>{audio.toggle();refreshSound();});
el.locale.addEventListener('change',()=>{
  lang=language(el.locale.value);translate();paint();el.locale.blur();
  if(location.protocol!=='file:'){
    const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState({},'',url);
  }
});
el.load.addEventListener('click',()=>{if(failed)boot();});
async function boot(){
  loading=true;failed=false;translate();
  try{
    const [data,atlas,ground]=await Promise.all([fetch('./art/scene.json?v=3').then(res=>{if(!res.ok)throw Error('Scene missing');return res.json();}),image('lane'),image('haitang'),document.fonts.load('18px Shore')]);
    street=new Street(data);view=new View(el.game,data,atlas,ground);
    document.querySelectorAll('[data-icon]').forEach(c=>view.icon(c,c.dataset.icon));
    resize();el.normal.disabled=el.hard.disabled=false;loading=false;
    scene('title');
  }catch(err){
    failed=true;loading=false;text(el.load,w.again);el.load.hidden=false;el.load.style.cursor='pointer';
    console.error('Deadshore preview',err);
  }
}
boot();
