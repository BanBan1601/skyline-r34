import {cameraType} from "./type-motion.js";
import {engine} from "./rb26.js";
import {createCamera} from "./camera/view.js";
import {bindMotion,travelAt,framingAt} from "./camera/motion.js";
import {ease} from "./camera/path.js";
const $ = selector=>document.querySelector(selector);
const reduced=matchMedia("(prefers-reduced-motion:reduce)");

// A six-cylinder four-stroke engine has three combustion pulses per turn.
// Blend harmonics, filtered induction noise and pitch drift at modest volume.
function audio(t) {
  const key = $(".sound");
  let ctx, pitch, filter, level, on = false, rpm = 4400, inside = false;
  function init() {
    ctx = new AudioContext();
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = .6;
    level = ctx.createGain();
    level.gain.value = 0;
    filter.connect(level).connect(ctx.destination);
    pitch = ctx.createConstantSource();
    pitch.start();
    for (const [order,amount,detune] of [[1,.44,2],[2,.3,0],[3,.65,-2],[3,.24,4],[6,.25,1],[9,.1,0],[12,.06,1]]) {
      const osc = ctx.createOscillator(), ratio = ctx.createGain(), gain = ctx.createGain();
      ratio.gain.value = order/60;
      pitch.connect(ratio).connect(osc.frequency);
      osc.frequency.value = 0;
      osc.detune.value = detune;
      osc.type = order === 3 ? "sawtooth" : "triangle";
      gain.gain.value = amount;
      osc.connect(gain).connect(filter);
      osc.start();
    }
    const buf = ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const samples = buf.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i] = Math.random()*2-1;
    const noise=ctx.createBufferSource(), hiss=ctx.createGain();
    noise.buffer=buf;noise.loop=true;hiss.gain.value=.14;
    noise.connect(hiss).connect(filter);noise.start();
    const lfo=ctx.createOscillator(),g=ctx.createGain();
    lfo.frequency.value=6.3; g.gain.value=9;
    lfo.connect(g).connect(pitch.offset); lfo.start();
  }
  function update(start=false) {
    if (!ctx) return;
    const now = ctx.currentTime;
    const silent = !on || document.hidden || !!$("dialog[open]");
    const rev = inside ? rpm : 850;
    for (const param of [pitch.offset,level.gain,filter.frequency]) {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value,now);
    }
    if (silent) {
      level.gain.setTargetAtTime(0,now,.04);
      return;
    }
    if(start && !inside) {
      pitch.offset.setValueAtTime(440,now);
      pitch.offset.exponentialRampToValueAtTime(3250,now+.3);
      pitch.offset.exponentialRampToValueAtTime(850,now+1.52);
      filter.frequency.setValueAtTime(1200,now);
      filter.frequency.linearRampToValueAtTime(290,now+1.48);
      level.gain.linearRampToValueAtTime(.18,now+.08);
      level.gain.exponentialRampToValueAtTime(.032,now+1.75);
      level.gain.exponentialRampToValueAtTime(.0001,now+4.2);
    } else {
      pitch.offset.setTargetAtTime(rev,now,.07);
      filter.frequency.setTargetAtTime(140+rev*.26,now,.06);
      level.gain.setTargetAtTime(inside ? .103 : 0,now,.12);
    }
  }
  function labels() {
    key.setAttribute("aria-pressed",on);
    key.title = on ? t("關閉引擎聲效","Mute engine") : t("開啟引擎聲效","Enable engine sound");
  }
  key.onclick = async()=>{
    if (!ctx) init();
    await ctx.resume();
    on = !on;
    labels(); update(on);
    if(on && !reduced.matches && scrollY < innerHeight*.15) {
      for(const item of document.querySelectorAll('.ignition, .light-up, .nameplate')){
        for(const effect of item.getAnimations()) {effect.currentTime=0;effect.play()}
      }
    }
  };
  if (!window.AudioContext) key.hidden=true;
  document.addEventListener("visibilitychange",()=>update());
  const dialogs=new MutationObserver(()=>update());
  document.querySelectorAll("dialog").forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:["open"]}));
  return { labels, set(speed,visible) {
    if (rpm === speed && inside === visible) return;
    rpm=speed; inside=visible;
    update();
  }};
}

export function launch(t) {
  const intro=$(".launch"), walk=$(".walk"), seat=$(".seat"), page=$("#overview"), lens=$(".lens");
  const captions=cameraType(walk,seat);
  const shot=createCamera($("#fly"),reduced);
  const sound=audio(t), dyno=engine(t,sound,reduced);
  const plate=$(".night-scene"), foot=$(".launch-foot"), title=$(".fly-title"), line=$(".fly-title h2");
  const bottom=$(".walk-footer"), rail=$("#fly"), cabin=$(".seat .cockpit-shot");
  const tabs=[...document.querySelectorAll("[data-stop]")];
  const titles=[
    ["四盞圓燈，一眼認出。","Four lights. One Skyline."],
    ["從輪拱到尾翼。","From arch to wing."],
    ["直六雙渦輪，就在眼前。","A twin-turbo six up front."]
  ];
  const fade=(el,value)=>{
    el.style.opacity=String(value);
    if(el.inert!==(value<.15))el.inert=value<.15;
  };
  let photoRatio=1,dy=0,dx=0;
  function paint(p,resize){
    const still=reduced.matches;
    const travel=still ? .38 : travelAt(p);
    const lift=ease(0,.113,p), reveal=ease(.012,.103,p);
    const entry=ease(.795,.895,p), settle=ease(.795,.979,p);
    const index=travel<.208?0:travel<.536?1:2;
    if(resize) lens.classList.toggle("rolling",!still);
    if(resize && !still) {
      // Read dimensions before writing transforms, only on a layout change.
      photoRatio=plate.offsetWidth/rail.offsetWidth;
      dy=plate.offsetTop-rail.offsetTop;
      dx=plate.offsetLeft-rail.offsetLeft;
    }
    const text=t(...titles[index]);
    if(line.textContent!==text) line.textContent=text;
    if(!still) captions(p,index);
    tabs.forEach((el,i)=>{
      if((el.getAttribute("aria-pressed")==="true")!==(index===i))el.setAttribute("aria-pressed",index===i);
    });
    if(still){
      for(const el of [intro,walk,seat,title,bottom,plate,foot,rail,cabin]){
        el.inert=false;el.removeAttribute('style');
      }
      shot(travel,false,resize);
      return;
    }
    // The car stays in one layer for the entire shot. The title cutout
    // follows its exact scale and centre until the camera begins to orbit.
    const {match,scale}=framingAt(p,photoRatio);
    if(p<=.17 || !intro.inert || resize || intro.style.visibility!=="hidden"){
      intro.style.visibility=reveal===1?"hidden":"visible";
      intro.style.opacity=1-reveal;
      plate.style.setProperty("--lift",-lift*124+"%");
      plate.style.transform=`translate3d(calc(-50% + ${dx*(match-1)}px),calc(-50% + ${dy*(match-1)}px),0) scale(${scale/photoRatio})`;
      foot.style.transform="translateY("+lift*38+"px)";
      fade(foot,1-ease(0,.075,p));
      intro.inert=reveal>.5;
    }
    const copy=ease(.089,.154,p)*(1-ease(.685,.789,p));
    title.style.opacity=copy;
    title.style.transform="translateY("+((1-copy)*18)+"px)";
    fade(bottom,copy);
    walk.inert=copy<.1;
    walk.style.visibility=entry===1?'hidden':'visible';
    walk.style.setProperty("--copy",copy);
    rail.style.setProperty("--motion",ease(0,.017,travel));
    rail.style.transform="translate3d(calc(-50% + "+dx*match+"px),calc(-50% + "+dy*match+"px),0) scale("+scale+")";
    walk.style.setProperty("--position",travel*100+"%");
    // Cross into the dark windscreen before revealing the dashboard.
    seat.style.opacity=entry;
    seat.style.visibility=entry===0?'hidden':'visible';
    seat.inert=entry<.7;
    cabin.style.setProperty("--entry",1+.39*(1-settle));
    seat.style.setProperty("--pins",ease(.89,.982,p));
    shot(travel,p<.94,resize,p>.003);
  }
  const measure=bindMotion(page,lens,reduced,paint);
  return ()=>{sound.labels();dyno();measure()};
}
