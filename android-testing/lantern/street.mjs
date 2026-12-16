import {clamp,pt,lin,bag,chest,distance,gate} from './logic.mjs?v=2';

const round=Math.round, sin=Math.sin;
const near=(a,b)=>Math.abs(a-b);
// Letter cels and their accessible captions come from the main game.
// Resolve each visible plate for this frame, including paused/title frames.
export function plateAt(sign,lang){
  return sign[lang]??sign.en;
}
const layer=(w,h)=>{
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c;
};
function soft(r,color,opacity=1){
  const c=layer(r*2,r*2),ctx=c.getContext('2d');
  const g=ctx.createRadialGradient(r,r,0,r,r,r);
  for(const [at,a] of [[0,1],[.22,.76],[.54,.3],[.83,.06],[1,0]])g.addColorStop(at,'rgba('+color+','+a*opacity+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);return c;
}
export const direction=(actor)=>Math.abs(actor.dx)>Math.abs(actor.dy)*.79?1:actor.dy<0?2:0;
export function heroCell(h,t,work){
  const dir=direction(h);
  const pose=h.moving?(h.run?10:2)+Math.floor(h.stride/4)%8:Math.floor(t*1.8)%2;
  return [work>0?'work'+(Math.floor(work*8)%2):'p'+(dir*18+pose),dir===1&&h.dx<0];
}
export function deadCell(z,t){
  const dir=direction(z);
  const pose=z.lag>.35?10:z.moving?2+Math.floor(z.stride/4)%8:Math.floor(t*1.6+z.n)%2;
  return ['z'+(z.skin*33+dir*11+pose),dir===1&&z.dx<0];
}
function makeRain(){
  // Seeded rain flickers consistently while previewing different locales.
  let state=271573;
  const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  return Array.from({length:625},()=>[r(),r(),r()]);
}
const titleZombies=[
  [425,2491,1,1],[511,2501,-1,0],[580,2486,-1,1],[665,2498,-1,1],
  [472,2604,1,0],[576,2645,-1,1],[636,2692,-1,0],[463,2725,1,1],
  [547,2766,-1,0],[416,2755,1,0],[651,2756,-1,1]
];
const fadeWords=key=>key.startsWith('tree')||key==='lamp';
export class View {
  constructor(canvas,manifest,atlas,ground){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
    this.data=manifest;this.s=manifest.sprites;this.atlas=atlas;this.ground=ground;
    this.shade=layer(1,1);this.sc=this.shade.getContext('2d');
    this.glows={cut:soft(65,'0,0,0'),hot:soft(55,'252,110,30',.57),lamp:soft(55,'255,176,48',.48),ice:soft(55,'48,220,227',.54)};
    this.x=8;this.y=2020;this.lights=[];this.rain=makeRain();
  }
  resize(width,height){
    this.vw=width;this.vh=height;this.tall=width/height<=1.1;
    const zoom=Math.max(width/900,height/877,Math.min(width/300,height/306,Math.max(width/700,height/440)));
    this.w=round(width/zoom);this.h=round(height/zoom);
    this.canvas.width=this.w;this.canvas.height=this.h;
    this.ctx.imageSmoothingEnabled=false;
    this.shade.width=Math.ceil(this.w/2);this.shade.height=Math.ceil(this.h/2);
    this.sc.imageSmoothingEnabled=true;
    this.sx=width/this.w;this.sy=height/this.h;
    const c=this.ctx;
    c.imageSmoothingEnabled=false;
    this.vignette=c.createRadialGradient(this.w/2,this.h/2,10,this.w/2,this.h/2,Math.hypot(this.w,this.h)/2);
    this.vignette.addColorStop(0,'#00101e00');this.vignette.addColorStop(.53,'#00101e06');this.vignette.addColorStop(1,'#000d1eb3');
  }
  camera(r,t,calm){
    const [x,y,w,h]=this.data.area;
    let cx,cy;
    if(!r){
      cx=gate.x-this.w*(this.tall?0:.196)+(calm?0:6*sin(t*.25));
      cy=gate.y+this.h*(this.tall?.235:.023)+(calm?0:2*sin(t*.38));
    }else{
      const p=r.hero;
      cx=p.x;cy=p.y+this.h*(r.stage===3?.01:.062);
    }
    this.x=round(clamp(cx-this.w/2,x,x+w-this.w));
    this.y=round(clamp(cy-this.h/2,y,y+h-this.h));
  }
  fromScreen(x,y){return pt(this.x+x/this.sx,this.y+y/this.sy);}
  screen(p,dy=0){return pt((p.x-this.x)*this.sx,(p.y-this.y+dy)*this.sy);}
  prop(k,x,y,flip=false,alpha=1){
    const c=this.ctx,[sx,sy,w,h,ox,oy]=this.s[k];x=round(x);y=round(y);
    if(alpha<1)c.globalAlpha=alpha;
    if(flip){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(this.atlas,sx,sy,w,h,-ox,-oy,w,h);c.restore();}
    else c.drawImage(this.atlas,sx,sy,w,h,x-ox,y-oy,w,h);
    if(alpha<1)c.globalAlpha=1;
  }
  icon(canvas,key){
    const [x,y,w,h]=this.s[key],c=canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    c.imageSmoothingEnabled=false;
    c.drawImage(this.atlas,x,y,w,h,0,0,canvas.width,canvas.height);
  }
  bulb(x,y,r,style='lamp',a=1){
    this.lights.push([round(x),round(y),round(r),style,a]);
  }
  shadow(x,y,w=12,h=4){
    if(w<=0||h<=0)return;
    const c=this.ctx;c.fillStyle='#020c15a8';
    c.beginPath();c.ellipse(round(x),round(y),w,h,0,0,Math.PI*2);c.fill();
  }
  light(t,r){
    const c=this.ctx,m=this.sc,mask=this.shade;
    m.clearRect(0,0,mask.width,mask.height);
    m.fillStyle=r&&r.hard?'rgba(4,14,39,.65)':'rgba(8,28,53,.5)';
    m.fillRect(0,0,mask.width,mask.height);
    m.globalCompositeOperation='destination-out';
    for(const [x,y,r,k,a] of this.lights){
      m.globalAlpha=clamp(a*1.08,0,1);m.drawImage(this.glows.cut,round(x/2-r*.7),round(y/2-r*.7),r*1.4,r*1.4);
    }
    m.globalAlpha=1;m.globalCompositeOperation='source-over';
    c.drawImage(mask,0,0,this.w,this.h);
    c.globalCompositeOperation='lighter';
    for(const [x,y,r,k,a] of this.lights){
      if(k==='cut')continue;
      c.globalAlpha=clamp(a,0,1);const spread=round(.66*r);
      c.drawImage(this.glows[k],x-spread,y-spread,2*spread,2*spread);
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.fillStyle=this.vignette;c.fillRect(0,0,this.w,this.h);
  }
  reflection(x,y,t,r,amber){
    const c=this.ctx;
    c.fillStyle=amber?'#ffbb4a89':'#ff57317e';
    for(let i=0;i<9;i++){
      const q=sin(t*4.3+i*3.65+x),p=sin(t*3.2-i*.6);
      c.globalAlpha=(1-i/10)*(.74+p*.21);
      c.fillRect(round(x+q*5-3),round(y+r*i*.12),round((5+p*4+q*2)*1.2),i<4?2:1);
    }
    c.globalAlpha=1;
  }
  weather(t,calm){
    if(calm)return;
    const c=this.ctx,w=this.w+12,h=this.h+14;
    const count=Math.min(this.rain.length,Math.ceil(this.w*this.h/612));
    for(let i=0;i<count;i++){
      const [u,v,q]=this.rain[i],z=.4+q*.6;
      const x=round(((w*u+40-t*56*z-this.x*.8)%w+w)%w)-3;
      const y=round(((h*v+t*293*z-this.y*.8)%h+h)%h)-8;
      c.fillStyle=q>.76?'#c7eaff69':q>.4?'#a1cfec42':'#94def628';
      c.fillRect(x,y,1,3);
      if(q>.2)c.fillRect(x-1,y+3,1,3);
      if(q>.67)c.fillRect(x-2,y+6,1,3);
      if(i%7===0){
        const phase=(v+t*.94)%1;
        if(phase>.34)continue;
        const dx=round((u*w-this.x%w+w)%w),dy=round((v*h-this.y%h+h)%h);
        const a=round(phase*15);
        c.fillRect(dx-a,dy,2,1);c.fillRect(dx+a,dy,2,1);
        c.fillRect(dx-1,dy+1,3,1);
      }
    }
  }
  trail(r,t){
    if(!r.path.length)return;
    const c=this.ctx;let from=r.hero;
    c.fillStyle='#ffe598a0';
    for(const to of r.path){
      const l=distance(from,to);
      for(let d=(t*14)%12;d<l;d+=12){
        c.fillRect(round(from.x+(to.x-from.x)*d/l)-this.x-1,round(from.y+(to.y-from.y)*d/l)-this.y-1,2,2);
      }
      from=to;
    }
    const x=round(from.x)-this.x,y=round(from.y)-this.y;
    c.strokeStyle='#ffdb7c';c.strokeRect(x-3.5,y-3.5,7,7);
  }
  frame(r,time,reduced=false,lang='en'){
    const t=reduced&&!r?1.7:time;
    this.camera(r,t,reduced);
    const now=r?r.hero:{x:521,y:2674,dx:-1,dy:.4,moving:false};
    const currentX=round(now.x)-this.x,currentY=round(now.y)-this.y;
    const c=this.ctx,W=this.w,H=this.h;
    this.lights=[];
    c.drawImage(this.ground,this.x-this.data.area[0],this.y-this.data.area[1],W,H,0,0,W,H);
    c.fillStyle='#15517823';c.fillRect(0,0,W,H);
    const queue=[],visibleSigns=[];
    for(const line of this.data.scenery){
      const [key,wx,wy,w,h]=line,x=wx-this.x,y=wy-this.y;
      const spr=this.s[key],half=Math.max(spr[2],line[8]?this.s[plateAt(line[8],lang)[0]][2]:0)*.5+14;
      if(x< -half||x>W+half||y< -8||y>H+spr[3]+10)continue;
      if(!key.startsWith('tree'))this.shadow(x,y,w*.82,h*.64);
      queue.push({type:'building',key,x,y,line});
    }
    if(r){
      this.trail(r,t);
      queue.push({type:'pickup',key:r.water?'item_empty_chest':'item_chest',x:chest.x-this.x,y:chest.y-this.y});
      if(r.hard)queue.push({type:'pickup',key:r.cell?'item_empty_bag':'item_bag',x:bag.x-this.x,y:bag.y-this.y});
      if(r.bell&&r.bell.life>0)queue.push({type:'bell',x:round(r.bell.x)-this.x,y:round(r.bell.y)-this.y});
    }
    queue.push({type:'lin',x:lin.x-this.x,y:lin.y-this.y});
    const dead=r?r.enemies:titleZombies.map(([x,y,dx,skin],n)=>({x:x+3*sin(t*.7+n),y,skin,n,dx,dy:0,moving:true,stride:t*12+n*5}));
    for(const z of dead){
      const x=round(z.x)-this.x,y=round(z.y)-this.y;
      if(x>=-27&&x<=W+27&&y>=0&&y<=H+60)queue.push({type:'dead',x,y,z});
    }
    queue.push({type:'hero',x:currentX,y:currentY});
    queue.sort((a,b)=>a.y-b.y);
    const flash=reduced?0:sin(t*4.1)*.04+sin(t*8.8)*.03;
    for(const node of queue){
      const {type,key,x,y,z,line}=node;
      if(type==='building'){
        const [,wx,wy,,,flip,dx,dy,sign]=line;
        const [, ,w,h]=this.s[key];
        let dim=false;
        const letters=sign&&plateAt(sign,lang);
        if(r&&(sign||fadeWords(key))){
          const extent=Math.max(w*.49+2,letters?this.s[letters[0]][2]*.5+10:0);
          for(const p of [now,r.target,...dead.filter(a=>a.seen)]){
            if(!p||p.y>wy||wy-p.y>=h+5||near(p.x,wx)>extent)continue;
            if(key==='gate0'&&near(p.x,wx)<51&&wy-p.y<18)continue;
            dim=true;break;
          }
        }
        const alpha=dim?.25:1;
        this.prop(key,x+dx,y+dy,flip,alpha);
        if(sign){
          const [cel,caption]=letters,sy=y-sign.offset;
          this.prop(cel,x,sy,false,alpha);
          if(x>=0&&x<W&&sy>=0&&sy<H)visibleSigns.push(caption);
        }
        if(key==='gate0'){
          for(const dir of [-1,1]){
            this.bulb(x+dir*45,y-53,55,'hot',(.93+flash)*alpha);
            this.reflection(x+dir*45,y-6,reduced?0:t,35,false);
          }
        }else if(key.startsWith('rise')){
          for(const dir of [-1,1])this.bulb(x+dir*31,y-40,39,'hot',.8*alpha);
          this.bulb(x,y-18,59,'lamp',r?.phase==='won'?.94:.41);
        }else if(key==='lamp'){
          this.bulb(x+20,y-58,61,'lamp',alpha*(.85+flash));
          this.reflection(x+16,y+4,reduced?0:t,25,true);
        }
      }else if(type==='hero'){
        const [name,flip]=heroCell(now,t,r?.work||0);
        this.shadow(x,y);
        this.reflection(x+6,y+5,reduced?0:t,22,true);
        this.prop(name,x,y,flip,r?.invul>0&&!reduced&&Math.floor(r.invul*8)%2?.63:1);
        this.bulb(x,y-15,r?83:111,'cut',1);
        const lampX=x+(flip?-10:10);
        this.bulb(lampX,y-13,36,'lamp',.6+flash);
        this.bulb(x+round(now.dx*36),y-8+round(now.dy*34),54,'lamp',.28);
      }else if(type==='dead'){
        const [name,flip]=deadCell(z,t);
        this.shadow(x,y,11,4);this.prop(name,x,y,flip);
        if(z.seen||z.drawn){
          c.fillStyle=z.drawn?'#9afef1':'#ff7442';c.fillRect(x-1,y-48,3,5);c.fillRect(x-1,y-42,3,2);
          this.bulb(x,y-18,35,z.drawn?'ice':'hot',.41);
        }else this.bulb(x,y-17,31,'cut',.64);
      }else if(type==='pickup'){
        this.shadow(x,y,13,4);this.prop(key,x,y);
        if(!key.includes('empty'))this.bulb(x,y-9,40,'lamp',.73+flash);
      }else if(type==='lin'){
        this.shadow(x,y);this.prop((t%4)<.1?'blink':'n'+(Math.floor(t*1.6)%2),x,y);
        this.bulb(x,y-18,48,'ice',.6);
      }else if(type==='bell'){
        if(r.bell.active){
          c.strokeStyle='#94fff0b0';
          c.beginPath();c.ellipse(x,y,8+(t*52)%29,5+(t*26)%14.5,0,0,Math.PI*2);c.stroke();
        }
        this.prop('item_time',x,y);this.bulb(x,y,49,'ice',.8);
      }
    }
    const signs=visibleSigns.join(' · ');
    if(signs!==this.description){
      this.description=signs;
      if(signs)this.canvas.setAttribute('aria-description',signs);
      else this.canvas.removeAttribute('aria-description');
    }
    this.light(t,r);
    this.weather(t,reduced);
  }
}
