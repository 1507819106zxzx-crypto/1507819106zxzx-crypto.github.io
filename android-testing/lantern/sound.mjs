// No decoded sound, timer or audio context until a player requests it.
const melodies={
  open:[277,349], water:[440,659,880],cell:[330,494,660],gate:[262,392],
  bell:[880,1109,880,1109,880],hurt:[130,110,82],warn:[196,147],
  won:[349,523,659,783,1046],lost:[294,233,175,147],start:[294,440]
};
export class Sound {
  constructor(onFail){
    this.enabled=false;this.active=false;this.onFail=onFail;
    this.ctx=null;this.bed=null;this.loop=null;this.out=null;
    this.starting=false;
  }
  async toggle(){
    this.enabled=!this.enabled;
    if(!this.enabled){this.sync(false);return;}
    try{
      if(!this.ctx){
        this.ctx=new AudioContext();
        this.out=this.ctx.createGain();this.out.gain.value=0;this.out.connect(this.ctx.destination);
      }
      await this.ctx.resume();
      if(!this.enabled)return;
      this.sync(document.body.dataset.scene!=='paused');this.play('start');
      if(!this.loop&&!this.starting){
        this.starting=true;
        const res=await fetch('./art/dusk.mp3');
        if(!res.ok)throw Error('Audio unavailable');
        const buf=await this.ctx.decodeAudioData(await res.arrayBuffer());
        this.loop=this.ctx.createBufferSource();this.loop.buffer=buf;this.loop.loop=true;
        this.bed=this.ctx.createGain();this.bed.gain.value=.57;
        this.loop.connect(this.bed);this.bed.connect(this.out);this.loop.start();
      }
    }catch{
      this.enabled=false;this.sync(false);this.onFail();
    }finally{this.starting=false;}
  }
  sync(active){
    this.active=active&&this.enabled&&!document.hidden;
    if(!this.ctx)return;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(this.active?.68:0,this.ctx.currentTime,.035);
    if(this.active&&this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
  }
  play(event){
    if(!this.active||!melodies[event])return;
    const ctx=this.ctx,when=ctx.currentTime;
    for(const [n,f] of melodies[event].entries()){
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      const start=when+n*(event==='bell'?.135:.095);
      const width=event==='won'?.75:event==='open'?.12:.28;
      osc.type=['hurt','warn'].includes(event)?'triangle':'sine';
      osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.124,start+.014);
      gain.gain.exponentialRampToValueAtTime(.0001,start+width);
      osc.connect(gain);gain.connect(this.out);osc.start(start);osc.stop(start+width+.02);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
    }
  }
}
