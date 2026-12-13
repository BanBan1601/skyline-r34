import {samples} from './samples.js';

export function createCamera(host, reduced) {
  const poster=host.querySelector('img');
  const canvas=document.createElement('canvas');
  let glDraw, fallback, current=0, last=-1, active=true, booted=false;
  let failed=false, busy=0, stamp=0;
  const posterFor=name=>{
    if(poster.dataset.view!==name){
      poster.dataset.view=name;
      poster.src='./models/night/'+name+'.webp';
    }
  };
  let flat;
  function warmup(preview){
    if(fallback)return;
    flat=document.createElement('canvas');
    flat.width=1344;flat.height=756;
    const ctx=flat.getContext('2d',{alpha:false});
    fallback=samples("orbit",(image)=>{
      ctx.drawImage(image,0,0);
      if(!flat.isConnected){
        if(canvas.isConnected) canvas.replaceWith(flat);
        else host.append(flat);
      }
    },preview);
  }
  function useSamples(){
    failed=true;
    glDraw=null;
    warmup(false);
    fallback.expand();
    if(active)fallback.show(Math.round(current*200));else fallback.release();
  }
  async function start(){
    if(booted || reduced.matches)return;
    booted=true;
    const context=canvas.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance",failIfMajorPerformanceCaveat:true});
    if(!context){useSamples();return}
    try {
      const {makeOrbit}=await import("./webgl.js");
      const draw=await makeOrbit(canvas,context,useSamples);
      if(failed)return;
      glDraw=draw;
      host.append(canvas);
      glDraw(current,true);
      if(!failed && fallback) {
        fallback.release();
        flat.remove();
        fallback=null;
      }
    } catch {useSamples();}
  }
  function move(t,visible,resize=false,opening=false) {
    const wake=visible&&!active;
    active=visible;
    current=t;
    if(reduced.matches){
      posterFor('side');
      fallback?.release();
      return;
    }
    posterFor('rear');
    if(!visible){
      if(last>=0)fallback?.release();
      last=-1;
      return;
    }
    if(!booted) start();
    if(last===t && !resize && !wake)return;
    // Prefetch the start of the arc during the title pull-back on a cold
    // GPU. Never swap the image source to a different angle mid-scroll.
    if(!glDraw && !fallback && (opening || t>0))warmup(true);
    if(glDraw){
      const now=performance.now();
      // Abandon a persistently slow device renderer, not a single slow scroll event.
      if(stamp && !resize && now-stamp<110 && Math.abs(t-last)<.08){
        busy=Math.max(0,busy+(now-stamp>51?1:-1));
      }else busy=0;
      stamp=now;
      if(busy>10) useSamples();
      else glDraw(t,resize||wake);
    }
    fallback?.show(Math.round(t*200));
    last=t;
  }
  return move;
}
