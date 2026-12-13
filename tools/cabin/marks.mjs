import {writeFileSync} from "node:fs";
const paper='#fffaf5', scarlet='#ff271e';
let svg;
const label=(x,y,size,text,color=paper,family='DejaVu Sans',weight='normal',spacing=0,scale=1)=>svg+=`<text transform="translate(${x} ${y}) scale(${scale} 1)" text-anchor="middle" font-family="${family}" font-weight="${weight}" font-size="${size}" letter-spacing="${spacing}" fill="${color}">${text}</text>`;
const bar=(angle,lo,hi,w,c)=>svg+=`<path transform="rotate(${angle})" d="M0 ${-lo} V${-hi}" stroke="${c}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,color,rad=2)=>svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${rad}"/>`;
const arc=(lo,hi,r,w,color)=>{for(let t=lo;t<hi;t+=.1)bar(t,r-w/2,r+w/2,1.6,color)};
function start(){svg='<svg width="2048" height="2048" viewBox="-512 -512 1024 1024" xmlns="http://www.w3.org/2000/svg"><rect x="-512" y="-512" width="1024" height="1024" fill="#000"/>'}
function done(n){writeFileSync(n+'.svg',svg+'</svg>');}
for(let i=0;i<2;i++){
 start();
 let n=i?16:10;
 if(!i){arc(75,125,441,36,'#dc0c0b');arc(75,125,417,3,'#ed100c')}
 for(let j=0;j<=n*5;j++){
  let a=-125+j/(5*n)*250,major=j%5===0,red=i===0&&a>=74;
   bar(a,major?389:429,red?459:451,major?9.2:4.2,red&&!major?'#ff9772':paper);
  if(major) {
   const r=i?342:326,b=a*Math.PI/180;
   label(r*Math.sin(b),-r*Math.cos(b)+(i?21:30),i?53:82,String(j/5*(i?20:1)),paper,'DejaVu Sans','normal',-1.5,i?.755:1.05);
  }
 }
 label(0,-107,i?47:41,i?'km/h':'×1000 r/min','#efeade','DejaVu Sans','normal',.5,1.03);
 for (const x of [-124,124]) {
  svg+=`<circle cx="${x}" cy="28" r="19" fill="#1a1a1a"/><circle cx="${x}" cy="27" r="17" fill="#080808"/>`
 }
 if(i){rect(-162,128,324,86,'#15191a',9);rect(-156,133,312,72,'#191f1f',5);label(0,188,60,'034 879','#a0aba2','DejaVu Sans Mono','normal',4);}
 done(i?'speed':'rev');
}
for(const k of ['fuel','temp']){
 start();let d=k==='fuel'?45:-45;
 for(let j=-2;j<=2;j++)bar(d+25*j,Math.abs(j)==2?331:362,426,14,j===2?scarlet:paper);
 label(Math.sin((d-50)*Math.PI/180)*244,-Math.cos((d-50)*Math.PI/180)*244+36,115,k==='fuel'?'F':'C');
 label(Math.sin((d+50)*Math.PI/180)*244,-Math.cos((d+50)*Math.PI/180)*244+36,115,k==='fuel'?'E':'H');
 done(k)
}
start();
label(-297,-305,106,'BOOST','#ccfbea');label(307,-305,113,'20:18','#ddfff2');
label(270,427,78,'12°C','#e8fff8');label(-264,427,67,'kg/cm²','#b8d2c6')
svg+='<g transform="translate(0,365) scale(1 1.10)">';
arc(-65,65,428,7,'#b2ddd1');arc(40,65,428,10,'#f34339')
for(let j=0;j<=25;j++){
 let a=-65+j*130/25;bar(a,430, j%5===0?481:453,6.5,j>20?'#ff4343':'#dbf8ea');
 if(j%5===0) label(555*Math.sin(a*Math.PI/180)*.83,-525*Math.cos(a*Math.PI/180)+12,53,[-1,-.5,0,.5,1,1.5][j/5],'#edfff9');
}
svg+='</g>';done('boost');
