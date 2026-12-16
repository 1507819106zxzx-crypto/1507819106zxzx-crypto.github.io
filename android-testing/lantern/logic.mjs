// A self-contained, in-memory recruiting vignette. No connection to a save slot.
export const DT = 1 / 60;
// Both animation frames and the foreground fallback read the same monotonic
// clock. Consume every complete simulation tick once, even on a slow display.
export class MissionClock {
  constructor(now=0){this.reset(now);}
  reset(now){this.last=now;this.fraction=0;}
  take(now){
    if(now<=this.last)return 0;
    const gap=now-this.last;this.last=now;
    // A stalled foreground tab must never replay a lethal stretch unattended.
    if(gap>=1200){this.fraction=0;return -1;}
    this.fraction+=gap*.060;
    const steps=Math.floor(this.fraction+1e-9);
    this.fraction-=steps;
    return steps;
  }
}
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const distance = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);
export const pt = (x, y) => ({ x, y });
const actor = (x, y, dx=0, dy=1) => ({x,y,dx,dy,stride:0,moving:false,run:false});
const unit = (x, y) => { const len = Math.hypot(x,y) || 1; return pt(x/len,y/len); };
const inside = (p, a, r) => p.x+r>a[0] && p.x-r<a[0]+a[2] && p.y+r>a[1] && p.y-r<a[1]+a[3];
export const bounds = [159,2120,907,3096];
const corners = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export const chest = Object.freeze(pt(498,2300));
export const gate = Object.freeze(pt(520,2634));
export const bag = Object.freeze(pt(638,2666));
export const lin = Object.freeze(pt(309,2942));
const patrols = [
  [392,2497,635,2497,0], [632,2712,469,2712,1], [569,2964,420,2964,0],
  [233,2508,374,2508,1], [840,3041,350,3041,1],
  [550,2420,550,2280,0], [476,2810,553,2810,1], [784,2700,600,2700,0]
];

export class Street {
  constructor(data) {
    this.walls = data.walls.filter(r=>r.every(Number.isFinite));
    this.bins = new Map();
    for (const a of this.walls) {
      for (let y=(a[1]-10)>>6; y<=(a[1]+a[3]+10)>>6; y++) {
        for (let x=(a[0]-10)>>6; x<=(a[0]+a[2]+10)>>6; x++) {
          const key=y*64+x;
          if (!this.bins.has(key)) this.bins.set(key, []);
          this.bins.get(key).push(a);
        }
      }
    }
    this.cols=127;
    this.grid=Array.from({length:this.cols*154}, (_,i)=>{
      const p=pt(158+(i%this.cols)*6,2118+Math.floor(i/this.cols)*6.4);
      return this.hits(p,6)?null:p;
    });
  }
  hits(p,r=5.5) {
    if (p.x<bounds[0]||p.x>bounds[2]||p.y<bounds[1]||p.y>bounds[3]) return true;
    return (this.bins.get((p.y>>6)*64+(p.x>>6))||[]).some(a=>inside(p,a,r));
  }
  clear(a,b,r=1) {
    const count=Math.ceil(distance(a,b)/3);
    for(let i=1;i<=count;i++){
      const u=i/count;
      if(this.hits(pt(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u),r))return false;
    }
    return true;
  }
  move(who,x,y) {
    const px=who.x,py=who.y;
    if(!this.hits(pt(px+x,py)))who.x+=x;
    if(!this.hits(pt(who.x,py+y)))who.y+=y;
    const step=Math.hypot(who.x-px,who.y-py);
    who.stride+=step;
    who.moving=step>0.001;
    if(who.moving){who.dx=(who.x-px)/step;who.dy=(who.y-py)/step;}
    return step;
  }
  // A short tap may take a few corners, but never teleports through a car or door.
  route(a,b) {
    if(this.clear(a,b,5.6))return [b];
    const w=this.cols, cells=this.grid;
    const nearest=(p,dStart)=>{
      let best=-1, dist=34;
      for(let i=0;i<cells.length;i++){
        const q=cells[i];
        if(!q||Math.abs(q.x-p.x)>dist||Math.abs(q.y-p.y)>dist)continue;
        const d=distance(q,p);
        if(d<dist&&(!dStart||this.clear(p,q,5.5))){dist=d;best=i;}
      }
      return best;
    };
    const from=nearest(a,true),to=nearest(b,false);
    if(from<0||to<0)return [];
    const back=new Int32Array(cells.length).fill(-1), queue=[from];
    back[from]=from;
    for(let j=0;j<queue.length&&back[to]<0;j++){
      const i=queue[j];
      for(const [u,v] of corners){
        const k=i+v*w+u;
        if(!cells[k]||back[k]!==-1||Math.abs(k%w-i%w)>1)continue;
        if(u&&v&&(!cells[i+v*w]||!cells[i+u]))continue;
        if(!this.clear(cells[i],cells[k],5.6))continue;
        back[k]=i;queue.push(k);
      }
    }
    if(back[to]===-1)return [];
    const steps=[];
    for(let id=to;id!==from;id=back[id])steps.push(cells[id]);
    steps.push(cells[from]);
    const path=[];let prev=a;
    while(steps.length){
      let k=0;
      while(k<steps.length-1&&!this.clear(prev,steps[k],5.65))k++;
      prev=steps[k];path.push(prev);steps.length=k;
    }
    if(distance(prev,b)>.01 && this.clear(prev,b,5.6))path.push(b);
    return path;
  }
}

export class Run {
  constructor(street,hard=false) {
    this.street=street;this.hard=hard;
    this.hero=actor(522,2192);this.seconds=hard?48:75;
    this.left=this.seconds;this.phase='play';this.stage=0;
    this.hp=3;this.invul=0;this.energy=1;this.rest=0;
    this.water=false;this.cell=false;this.hits=0;this.aware=false;
    this.next=null;this.path=[];this.work=0;this.stuck=0;this.events=[];
    this.bell=null;
    this.enemies=patrols.slice(0,hard?8:5).map(([x,y,x2,y2,skin],n)=>({
      ...actor(x,y,Math.sign(x2-x),Math.sign(y2-y)),skin,n,
      ends:[pt(x,y),pt(x2,y2)],index:1,alert:0,lag:0,seen:false,target:null,drawn:false
    }));
  }
  get target(){return [chest,gate,bag,lin,null][this.stage];}
  get aim(){return this.target&&distance(this.hero,this.target);}
  get canUse(){return this.phase==='play'&&this.stage!==1&&!!this.target&&this.aim<=34&&this.street.clear(this.hero,this.target);}
  get useTime(){return this.stage===3 ? .5 : .68;}
  push(kind){this.events.push(kind);}
  // A single kitchen timer. Start moving before the first ring.
  dropBell(){
    if(this.phase!=='play'||this.bell||this.work)return;
    this.bell={x:this.hero.x,y:this.hero.y,delay:.38,life:4,active:false};
    this.push('bell');
  }
  stop(){this.path=[];this.next=null;this.stuck=0;}
  walkTo(x,y,interact=false) {
    if (this.phase!=='play'||this.work>0||!Number.isFinite(x+y))return;
    const goal=interact?this.target:pt(x,y);
    if(interact&&this.canUse){this.use();return;}
    this.stop();this.path=this.street.route(this.hero,goal);
    if(interact&&this.path.length)this.next=this.stage;
    if(!this.path.length)this.push('blocked');
  }
  use() {
    if(this.work||!this.canUse)return;
    this.stop();this.work=this.useTime;this.push('open');
  }
  finish() {
    if(this.stage===0){this.water=true;this.stage=1;this.push('water');}
    else if(this.stage===2){
      // The stairwell lights flicker on. A brief respite makes the longer,
      // exposed detour viable without any item shop or ad in this demo.
      this.cell=true;this.stage=3;this.push('cell');
      for(const z of this.enemies)if(distance(z,this.hero)<174)z.lag=2.8;
    }
    else if(this.stage===3&&this.water&&(!this.hard||this.cell)){
      this.stage=4;this.phase='won';this.push('won');
    }
  }
  hurt() {
    if(this.invul>0||this.phase!=='play')return;
    this.hp--;this.hits++;this.invul=1.9;this.work=0;
    this.push('hurt');
    if(this.hp===0){this.phase='lost';this.push('lost');this.stop();}
  }
  tick(input={}) {
    if(this.phase!=='play')return;
    const h=this.hero,t=DT;
    this.left=Math.max(0,this.left-t);
    if(!this.left){this.phase='time';this.push('lost');this.stop();return;}
    this.invul=Math.max(0,this.invul-t);this.rest=Math.max(0,this.rest-t);
    let dx=input.x||0,dy=input.y||0;
    if(dx||dy)this.stop();
    if(this.work>0){
      this.work=Math.max(0,this.work-t);dx=dy=0;
      if(!this.work){this.finish();if(this.phase==='won')return;}
    }else if(this.path.length){
      while(this.path.length&&distance(h,this.path[0])<1.15)this.path.shift();
      if(this.next===this.stage&&this.canUse)this.use();
      else if(this.path.length){dx=this.path[0].x-h.x;dy=this.path[0].y-h.y;}
    }
    h.run=Boolean((dx||dy)&&input.run&&this.rest<=0&&this.energy>0);
    if(h.run){this.energy=Math.max(0,this.energy-.18*t);if(!this.energy)this.rest=1.7;}
    else this.energy=Math.min(1,this.energy+(.16*t));
    const vel=(h.run?107:59)*t;
    const norm=unit(dx,dy);
    const d=this.street.move(h,norm.x*vel,norm.y*vel);
    if(this.path.length&&d<.02){this.stuck+=t;if(this.stuck>.24){this.stop();this.push('blocked');}}
    else this.stuck=0;
    if(this.stage===1&&Math.abs(h.x-gate.x)<49&&Math.abs(h.y-gate.y)<19){
      this.stage=this.hard?2:3;this.push('gate');this.next=null;
    }
    const bell=this.bell;
    if(bell){
      bell.delay=Math.max(0,bell.delay-t);
      if(!bell.delay)bell.life=Math.max(0,bell.life-t);
      bell.active=!bell.delay&&bell.life>0;
    }
    let any=false;
    for (const z of this.enemies){
      const dist=distance(z,h);
      const drawn=Boolean(bell?.active && distance(z,bell)<179 && this.street.clear(z,bell,2));
      const visible=!drawn&&dist<(h.run?130:this.hard?96:86)&&this.street.clear(z,h,2);
      if(drawn){
        z.target=bell;z.alert=.18;
      }
      z.drawn=drawn;
      if(visible){
        z.target=pt(h.x,h.y);z.alert=1.75;
        if(!z.seen&&z.lag===0)z.lag=.28;
      }else z.alert=Math.max(0,z.alert-t);
      z.seen=visible;any=any||visible;
      const q=z.alert>0?z.target:z.ends[z.index];
      if(!z.alert&&distance(q,z)<3.2)z.index=1-z.index;
      const dir=unit(q.x-z.x,q.y-z.y);
      z.lag=Math.max(0,z.lag-t);
      const stride=z.lag>0||(drawn&&distance(z,bell)<10)?0:(z.alert?(this.hard?49:41)+z.skin*4:13+z.skin*3)*t;
      const moved=this.street.move(z,dir.x*stride,dir.y*stride);
      if(!z.alert&&moved<.01&&!z.lag)z.index=1-z.index;
      if(visible&&dist<=16.5&&!z.lag&&!this.invul){this.hurt();z.lag=1.0;}
      if(this.phase==='lost')break;
    }
    if(any&&!this.aware&&this.phase==='play')this.push('warn');
    this.aware=any;
  }
}
