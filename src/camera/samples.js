// Lanes are interleaved, so a single response covers the complete sweep.
// Only keep a small travelling window of decoded surfaces, not 321 bitmaps.
export function samples(name, present, preview=false) {
  const loop=name==='rotate', count=loop?120:201;
  const lanes=loop?[0,2,4,1,3]:[0,4,2,6,1,3,5,7];
  const data = new Map(), decoded = new Map(), pending=new Set();
  let target=0, direction=1, last=-1, enabled=true, scheduled=false;
  const offset = i=>loop ? ((i-target+180)%120)-60 : i-target;
  const score = i=>Math.abs(offset(i))*(offset(i)*direction<0?1.65:1);
  const close = img=>img.close?.();
  const windowSize=13;
  function draw() {
    scheduled=false;
    if(!enabled || !decoded.size)return;
    let index=-1,best=Infinity;
    for(const k of decoded.keys()){
      const distance=Math.abs(offset(k));
      if(distance<best){best=distance;index=k;}
    }
    // Keep the last painted frame while async decodes catch up with a jump.
    if(index!==last && (last===-1 || best<=Math.abs(offset(last)))) {
      last=index;
      present(decoded.get(index),index);
    }
  }
  function schedule(){
    if(!scheduled && enabled) {
      scheduled=true;
      requestAnimationFrame(draw);
    }
  }
  async function decode(i) {
    pending.add(i);
    try {
      const blob=data.get(i);
      let img;
      if(window.createImageBitmap) img=await createImageBitmap(blob).catch(()=>null);
      if(!img) {
        img=new Image();
        img.src=URL.createObjectURL(blob);
        try { await img.decode(); } finally { URL.revokeObjectURL(img.src); }
      }
      if(enabled) {
        decoded.set(i,img);
        if(decoded.size>windowSize) {
          const far=[...decoded.keys()].sort((a,b)=>score(b)-score(a))[0];
          close(decoded.get(far));
          decoded.delete(far);
        }
        schedule();
      } else close(img);
    } catch {data.delete(i)}
    finally {pending.delete(i);warm();}
  }
  function warm(){
    if(!enabled || pending.size>=3)return;
    const nearby=[];
    for(const i of data.keys()){
      if(Math.abs(offset(i))<=24)nearby.push(i);
    }
    // Weight some of the budget towards the next views along the path.
    nearby.sort((a,b)=>score(a)-score(b));
    for(const i of nearby.slice(0,windowSize-2)){
      if(!decoded.has(i) && !pending.has(i))decode(i);
      if(pending.size>=3)break;
    }
  }
  async function load(single=false) {
    while(lanes.length) {
      const lane=lanes.shift();
      try {
        const res=await fetch('./models/night/'+name+lane+'.bin');
        if(!res.ok)continue;
        // The first packet includes every opening pose through frame 8.
        // Decode it progressively so even a slow connection can start moving.
        if(!loop && !lane && res.body){
          const stream=res.body.getReader();
          let tail=new Uint8Array(0);
          for(;;){
            const {done,value}=await stream.read();
            if(done)break;
            const buffer=new Uint8Array(tail.length+value.length);
            buffer.set(tail);buffer.set(value,tail.length);
            const used=ingest(buffer.buffer);
            tail=buffer.subarray(used);
          }
        }else ingest(await res.arrayBuffer());
      } catch { /* The static poster and other lanes remain usable. */ }
      if(single)break;
    }
  }
  function ingest(bytes){
    const view=new DataView(bytes);
    let start=0;
    while(start+8<=bytes.byteLength) {
      const index=view.getUint32(start,true), length=view.getUint32(start+4,true);
      if(index>=count || !length || start+length+8>bytes.byteLength)break;
      data.set(index,new Blob([new Uint8Array(bytes,start+8,length)],{type:'image/webp'}));
      start+=8+length;
    }
    if(start)warm();
    return start;
  }
  if(preview)load(true);
  else {load();load();}
  return {
    expand(){
      if(!preview)return;
      preview=false;
      load();load();
    },
    show(index,refresh=false) {
      enabled=true;
      const changed=index!==target;
      if(changed)direction=Math.sign(offset(index))||direction;
      target=index;
      if(refresh)last=-1;
      if(changed || last===-1){warm();draw();}
    },
    release() {
      enabled=false;
      for(const img of decoded.values())close(img);
      decoded.clear();last=-1;
    }
  };
}
