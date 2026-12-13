import {ease} from "./path.js";

// Exact critically damped response over dt. Unlike a frame-count lerp this
// has the same time constant at 60 Hz, 90 Hz and 120 Hz.
export function follow(state, target, seconds) {
  const dt=Math.min(.05,Math.max(0,seconds)), omega=27;
  const delta=state.x-target, decay=Math.exp(-omega*dt);
  const c=state.velocity+omega*delta;
  state.x=target+(delta+c*dt)*decay;
  state.velocity=(state.velocity-omega*c*dt)*decay;
  if(Math.abs(state.x-target)<.000014 && Math.abs(state.velocity)<.0004) {
    state.x=target;state.velocity=0;
  }
}
export const travelAt=p=>Math.min(1, Math.max(0,(p-.105)/.805));
// A small initial pull-back keeps the first wheel movement visible even
// on viewports where the poster and the orbit would be equally wide.
export function framingAt(p,ratio){
  const match=1-ease(0,.27,p);
  const scale=1+(ratio-1)*match-.028*4*match*(1-match)+.32*ease(.68,.915,p);
  return {match,scale};
}
export const stops=[.158,.105+.38*.805,.105+.653*.805];
export function bindMotion(page,lens,reduced,paint) {
  const state={x:0,velocity:0};
  let start=0, length=1, frame=0, then=0, tour, force=true, last=-1;
  const read=()=>Math.min(1,Math.max(0,(scrollY-start)/length));
  function measure() {
    start=page.getBoundingClientRect().top+scrollY;
    length=Math.max(1,page.offsetHeight-lens.offsetHeight);
    force=true;
    schedule();
  }
  function schedule(){
    if(!frame && !document.hidden)frame=requestAnimationFrame(update);
  }
  function update(now){
    frame=0;
    if(document.hidden)return;
    const dt=then?(now-then)*.001:1/60;
    const explicit=!!tour;
    if(tour) {
      const u=Math.min(1,(now-tour.start)/tour.duration);
      const progress=tour.from+(tour.to-tour.from)*ease(0,1,u);
      window.scrollTo({top:start+length*progress,behavior:'instant'});
      state.x=progress; state.velocity=0;
      if(u>=1) tour=null;
    }
    const target=read();
    if(!explicit){
      if(reduced.matches || last<0 || scrollY>start+length+100){
        state.x=target;state.velocity=0;
      } else follow(state,target,dt);
    }
    if(state.x!==last || force) paint(state.x,force);
    last=state.x; force=false;
    if(tour || state.x!==target || state.velocity!==0){
      then=now; schedule();
    }else then=0;
  }
  function cancel(){tour=null;}
  // Begin from the pose currently on screen even when a scroll is settling.
  function go(to){
    cancel();
    const from=last<0 ? read() : state.x;
    if(reduced.matches || Math.abs(from-to)<.001 || scrollY>start+length+180){
      window.scrollTo({top:start+length*to,behavior:reduced.matches?'instant':'smooth'});
    }else{
      tour={start:performance.now(),from,to,duration:680+Math.abs(to-from)*3100};
      schedule();
    }
  }
  // Native wheel, touch and key input always win. No scroll lock.
  for(const event of ['wheel','touchstart','pointerdown','keydown','popstate'])
    window.addEventListener(event,cancel,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('pageshow',measure);
  new ResizeObserver(measure).observe(lens);
  document.addEventListener('visibilitychange',()=>{cancel();then=0;schedule()});
  reduced.addEventListener('change',()=>{cancel();measure()});
  for(const link of document.querySelectorAll('a[href="#orbit"],a[href="#cockpit"]')){
    link.addEventListener('click',e=>{
      if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || reduced.matches)return;
      e.preventDefault();
      const to=link.hash==='#orbit'?stops[1]:1;
      if(location.hash!==link.hash)history.pushState(null,'',link.hash);
      go(to);
    });
  }
  document.querySelectorAll('[data-stop]').forEach(btn=>btn.onclick=()=>go(stops[+btn.dataset.stop]));
  measure();
  return measure;
}
