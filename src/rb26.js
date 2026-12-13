const $ = selector=>document.querySelector(selector);
const tau = Math.PI * 2;
const ps = 735.49875 * 60 / tau;
const ratedTorque = 280 * ps / 6800;
// Cubic Hermite interpolation, constrained at the two catalogue peaks.
// d(T*rpm)/d(rpm) = 0 at rated power. The remaining knots are illustrative.
const curve = [
  [1000,160,.048], [2300,230,.078], [3300,334,.092],
  [4400,392,0], [5650,339,-.049], [6800,ratedTorque,-ratedTorque/6800], [8000,216,-.076]
];
export function performanceAt(rpm) {
  rpm=Math.min(8000, Math.max(1000, rpm));
  const i=Math.max(1,curve.findIndex(row=>row[0]>=rpm));
  const [x,y,m]=curve[i-1], [u,v,n]=curve[i], h=u-x, f=(rpm-x)/h;
  const torque = (1-f)**2 * (y*(1+2*f) + h*m*f) + f**2 * (v*(3-2*f) - h*n*(1-f));
  return [torque,torque*rpm/ps];
}

function machine(t) {
  const c = $("#crank").getContext("2d");
  c.scale(2,2);
  const steel=["#323c4a","#75869a","#e1edf6","#78899b","#354356","#182432","#485669","#919eac"];
  const blue="#66cbff",red="#ff5053";
  function metal(x,w,colors=steel) {
    const g=c.createLinearGradient(x,0,x+w,0);
    colors.forEach((stop,i)=>g.addColorStop(i/(colors.length-1),stop));
    return g;
  }
  function oval(x,y,w,h,fill,stroke) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=.9;c.stroke()}
  }
  function line(a,b,x,y,w,color) {
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();
  }
  function tube(x,y,w,h,depth) {
    c.fillStyle=metal(x-w,2*w);
    c.fillRect(x-w,y,2*w,h);
    oval(x,y+h,w,depth,c.fillStyle);
    oval(x,y,w,depth,"#adbfcb","#eef6ff");
    oval(x,y,w*.8,depth*.73,"#647581","#536375");
  }
  function turbo(x,y,angle) {
    c.save();c.translate(x,y);
    const g=c.createLinearGradient(-36,-37,26,33);
    g.addColorStop(0,"#eff6ff");g.addColorStop(.3,"#56697d");g.addColorStop(.45,"#202935");g.addColorStop(.85,"#8795a7");g.addColorStop(1,"#354154");
    oval(0,0,44,44,g,"#8d9baa");
    oval(0,0,36,36,"#0a111a","#bacede");
    oval(0,0,31,31,"#101f2d","#405c79");
    c.rotate(angle);
    for(let j=0;j<12;j++) {
      c.beginPath();c.moveTo(-2,-6);c.quadraticCurveTo(-15,-18,0,-30);
      c.quadraticCurveTo(-7,-19,5,-6);c.closePath();
      c.fillStyle=metal(-9,15,["#23313d","#8199a9","#f2fbff"]);c.fill();
      c.rotate(tau/12);
    }
    oval(0,0,8,8,"#465674","#dae6f4");
    oval(0,0,5,5,"#b1c7d9");
    c.restore();
  }
  function pipe(path,color,phase) {
    const p=new Path2D(path);
    c.lineWidth=8;c.strokeStyle=color+"35";c.stroke(p);
    c.lineWidth=1.1;c.strokeStyle=color+"8e";c.stroke(p);
    c.lineWidth=2.4;c.strokeStyle=color;
    c.setLineDash([7,20]);c.lineDashOffset=-phase;c.stroke(p);c.setLineDash([]);
  }
  function draw(theta, spool, separation = 0) {
    c.clearRect(0,0,640,415);
    const gap=separation;
    c.save();
    c.translate(10*gap,80*gap);
    c.scale(1-.33*gap,1-.33*gap);
    const axes=[85,179,273,367,461,555];
    c.lineJoin="round";c.lineCap="round";
    // Exhaust ports 1–3 and 4–6 are grouped by turbo. Ducts are schematic.
    c.save();
    c.translate(0,-106*gap);
    for(let i=0;i<6;i++) {
      const x=axes[i], root=i<3?179:461;
      pipe('M'+(x-16)+' 155 V141 Q'+(x-16)+' 118 '+(x-34)+' 118 H'+(root-64)+' Q'+(root-77)+' 118 '+(root-77)+' 100 V62 H'+root,blue,-spool);
      pipe('M'+(x+16)+' 155 V136 Q'+(x+16)+' 98 '+(x+28)+' 98 H'+(root+48)+' Q'+(root+56)+' 98 '+(root+56)+' 86 V62 H'+root,red,spool);
    }
    pipe("M12 46 H179 M324 46 H461",blue,spool);
    pipe("M179 75 H309 M461 75 H628",red,spool);
    turbo(179,59,theta*2.5);turbo(461,59,theta*2.5);
    c.restore();
    c.lineCap="butt";
    // Rod ends track crank pins. Opposite cylinders have matching crank phase.
    const center=337, throwRadius=31, length=99;
    const phase=[0,2,1,1,2,0];
    const g=c.createLinearGradient(0,326,0,349);
    ["#394859","#a9bbcc","#596776","#0d121d","#435264"].forEach((v,i)=>g.addColorStop(i/4,v));
    c.save();c.translate(0,104*gap);
    c.fillStyle=g;c.fillRect(19,326,602,23);
    c.restore();
    axes.forEach((x,i)=>{
      const offset=theta+phase[i]*tau/3;
      const a=Math.atan2(Math.sin(offset),Math.cos(offset))*(1-gap);
      const dx=throwRadius*Math.sin(a), dy=throwRadius*Math.cos(a);
      const pivot=center-dy, wrist=pivot-Math.sqrt(length**2-dx**2);
      const crown=wrist-31;
      c.save();
      c.translate(0,-58*gap);
      c.fillStyle=metal(x-35,70,["#7399b835","#d6edff0a","#c4ddff0e","#7297ba47"]);
      c.fillRect(x-35,154,70,154);
      oval(x,308,35,9,null,"#6e96b775");
      line(x-35,154,x-35,308,1,"#8cafce85");line(x+35,154,x+35,308,1,"#8cafce85");
      oval(x,154,35,9,"#8695a625","#98aec6");
      for (const offset of [-15,15]) oval(x+offset,154,8,3,offset<0?blue:red);
      c.restore(); c.save(); c.translate(0,104*gap);
      c.fillStyle="rgba(185,211,232,.64)";c.textAlign="center";c.font="11px monospace"; c.fillText("0"+(i+1),x,408);
      c.save();c.translate(x,center);c.rotate(a);
      c.fillStyle=metal(-13,26);
      c.beginPath();c.roundRect(-13,-41,26,84,11);c.fill();
      c.beginPath();c.moveTo(-11,11);c.lineTo(-24,28);c.arc(0,10,30,2.5,.64,true);c.lineTo(11,11);
      c.closePath();c.fillStyle=metal(-24,48);c.fill();
      oval(0,0,10,10,"#1a232e","#8d9bb0");
      c.restore();
      c.restore();c.save();c.translate(0,15*gap);
      c.save();c.translate(x,wrist);c.rotate(-Math.asin(dx/length));
      c.fillStyle=metal(-10,20);c.fillRect(-10,0,20,length);
      c.fillStyle="#182331";c.fillRect(-4,19,8,length-30);
      c.restore();
      oval(x+dx,pivot,15,15,metal(x+dx-15,30),"#b2c9dd");
      oval(x+dx,pivot,9.5,9.5,"#3e4d5e","#101723");
      oval(x+dx,pivot,5,5,"#93a9bc");
      if(gap>0){
        oval(x,wrist,12*gap,12*gap,metal(x-12,24));
        oval(x,wrist,6*gap,6*gap,"#142332","#9fbbcc");
      }
      c.restore();c.save();c.translate(0,-58*gap);
      tube(x,crown,31,42,8);
      for (const d of [5,10,16]) oval(x,crown+d,31,7,null,"#05111c");
      oval(x,wrist+4,7.2,7.2,"#273543","#c6d4df");
      oval(x,wrist+4,4.1,4.1,"#080c14");
      // Four strokes, with one combustion event every 120°.
      c.globalAlpha=1-gap;
      const cycle=((theta/tau-[0,4,2,5,1,3][i]/3)%2+2)%2;
      const fill=cycle<.5 ? "#ff9443" : cycle<1 ? red : blue;
      const charge=c.createLinearGradient(0,154,0,crown+6);
      charge.addColorStop(0,fill+"05");charge.addColorStop(1,fill+(cycle<.16?"ab":"38"));
      c.fillStyle=charge;c.fillRect(x-33,154,66,crown-154);
      if(cycle<.2){
        const flame=c.createRadialGradient(x,crown-6,0,x,crown-6,35);
        flame.addColorStop(0,"#fff6bd");flame.addColorStop(.35,"#ff9142a4");flame.addColorStop(1,"#ff5b2e00");
        oval(x,crown-5,34,16,flame);
      }
      c.restore();
    });
    c.restore();
    if(gap>0){
      c.save();
      c.globalAlpha=gap**3;
      c.textAlign="left";c.textBaseline="middle";
      c.font='600 21px "DM Sans", sans-serif';
      const labels=[
        [t("雙渦輪","Twin turbos"),350,48],
        [t("汽缸與活塞","Pistons"),411,178],
        [t("連桿","Conrods"),397,259],
        [t("曲軸","Crankshaft"),433,375],
      ];
      for(const [label,x,y] of labels) {
        line(x,y,474,y,1.5,"#94aabd");
        oval(x,y,3.5,3.5,"#f14758");
        c.fillStyle="#ebf4ff";c.fillText(label,488,y);
      }
      c.restore();
    }
  }
  return draw;
}

export function engine(t, sound, reduced) {
  const range=$("#rpm"), toggle=$("#motor-play"), section=$("#performance");
  const draw=machine(t), explode=$("#explode");
  let separated=false, gap=0;
  let playing=!reduced.matches, visible=false, rpm=+range.value;
  let time=0, phase=.4, spool=0, raf;
  const dial=$("#graduations"), hand=$("#tach-hand");
  // Analogue scale in thousands of rpm, keyed to the digital display.
  for(let k=0;k<=40;k++) {
    const angle=k*4.5-90, major=k%5===0;
    const color=k>=35?"#ff5362":major?"#ebf0f5":"#83909f";
    const length=major?14:7;
    const theta=angle*Math.PI/180;
    dial.insertAdjacentHTML("beforeend", '<path transform="rotate('+angle+' 105 107)" stroke="'+color+'" stroke-width="'+(major?2.7:1.3)+'" d="M105 9v'+length+'"/>');
    if(major)dial.insertAdjacentHTML("beforeend",'<text text-anchor="middle" stroke="none" fill="'+color+'" x="'+(105+67*Math.sin(theta))+'" y="'+(113-67*Math.cos(theta))+'">'+k/5+'</text>');
  }
  let sweep;
  const x=v=>400*(v-1000)/7000;
  const y=(v,i)=>128-118*v/(i?280:392);
  ["#torque-line","#power-line"].forEach((selector,i)=>{
    let d="";
    for(let r=1000;r<=8000;r+=50) d+=(d?"L":"M")+x(r).toFixed(1)+" "+y(performanceAt(r)[i],i).toFixed(2);
    $(selector).setAttribute("d",d);
  });
  function render() {
    rpm=+range.value;
    sound.set(rpm,visible && playing && !separated);
    const data=performanceAt(rpm);
    hand.setAttribute("transform","rotate("+(rpm*180/8000-90)+" 105 107)");
    $("#engine-speed").textContent=rpm.toLocaleString("en-US");
    $("#torque").textContent=Math.round(data[0]);$("#power").textContent=Math.round(data[1]);
    const pos=x(rpm);
    $("#needle").setAttribute("x1",pos);$("#needle").setAttribute("x2",pos);
    ["#t-dot","#p-dot"].forEach((selector,i)=>{
      $(selector).setAttribute("cx",pos);$(selector).setAttribute("cy",y(data[i],i));
    });
    range.style.setProperty("--portion",pos/4+"%");
    range.setAttribute("aria-valuetext",rpm+" rpm, "+Math.round(data[0])+" N·m, "+Math.round(data[1])+" PS");
    document.querySelectorAll("[data-peak]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.peak===rpm));
  }
  function animate(now) {
    if(!visible || document.hidden) return;
    const destination=Number(separated);
    const running = playing && !separated;
    const elapsed=Math.max(0,(now-time)/1000);time=now;
    const dt=Math.min(.05,elapsed);
    if (reduced.matches) gap=destination;
    else gap+=Math.sign(destination-gap)*Math.min(Math.abs(destination-gap),elapsed*1.55);
    if(running && !gap){
      phase=(phase+tau*dt*rpm/4800)%(tau*2);
      spool=(spool+dt*(30+rpm*.028))%27;
    }
    draw(phase,spool,gap*gap*(3-2*gap));
    if (running || gap!==destination) raf=requestAnimationFrame(animate);
  }
  function change() {
    cancelAnimationFrame(raf);
    time=performance.now();animate(time);
    explode.setAttribute("aria-pressed",separated);
    explode.querySelector("span").textContent=separated?t("組合引擎","Assemble"):t("分解圖","Exploded view");
    $("#crank").setAttribute("aria-label",separated?t("雙渦輪、汽缸與活塞、連桿及曲軸分解圖","Exploded view of turbos, pistons, connecting rods and crankshaft"):t("雙渦輪與直列六缸活塞運作示意圖","Twin turbo and inline-six piston motion diagram"));
    toggle.setAttribute("aria-pressed",playing && !separated);
    toggle.querySelector("span").textContent=playing && !separated?t("暫停動畫","Pause"):t("播放動畫","Play");
    render();
  }
  function reveal(){
    if (!visible) return;
    const {top}=section.getBoundingClientRect();
    const p=reduced.matches?1:Math.max(0,Math.min(1,(innerHeight*.8-top)/(innerHeight*.42)));
    section.style.setProperty("--reveal",p);
  }
  new IntersectionObserver(([e])=>{ visible=e.isIntersecting; reveal(); change(); },{threshold:.03}).observe(section);
  window.addEventListener("scroll",reveal,{passive:true});
  window.addEventListener("resize",reveal);
  document.addEventListener("visibilitychange",change);
  reduced.addEventListener("change",()=>{playing=!reduced.matches;reveal();change()});
  range.oninput=()=>{cancelAnimationFrame(sweep);render()};
  document.querySelectorAll("[data-peak]").forEach(b=>b.onclick=()=>{
    cancelAnimationFrame(sweep);
    const from=rpm, end=+b.dataset.peak, start=performance.now();
    if(reduced.matches || from===end){range.value=end;render();return;}
    const move=now=>{
      const u=Math.max(0,Math.min(1,(now-start)/640));
      range.value=from+(end-from)*u*u*(3-2*u);
      render();
      if(u<1)sweep=requestAnimationFrame(move);
    };
    sweep=requestAnimationFrame(move);
  });
  toggle.onclick=()=>{playing=separated||!playing;separated=false;change()};
  explode.onclick=()=>{separated=!separated;change()};
  draw(phase,spool);
  return change;
}
