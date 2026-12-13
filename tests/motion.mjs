import assert from 'node:assert/strict';
import { follow, stops, travelAt, framingAt } from '../src/camera/motion.js';
import { cameraAt } from '../src/camera/path.js';
import { duration, sampleTrack } from '../src/camera/tour.js';
import { performanceAt } from '../src/rb26.js';

const close=(x,y,epsilon=1e-8)=>assert.ok(Math.abs(x-y)<epsilon, x+' versus '+y);
const rates = [30,60,90,120,144];
for(const [start,target] of [[0,1],[1,0],[stops[2],stops[0]]]) {
  for (const hz of rates) {
    const state={x:start,velocity:0};
    for(let i=1; i<=hz; i++){
      const before = state.x;
      follow(state, target, 1/hz);
      assert.ok((state.x-before)*(target-start)>=0);
      assert.ok(state.x>=Math.min(start,target) && state.x<=Math.max(start,target));
      // Compare the settling curve to its continuous-time solution.
      if (i/hz<=.35) close(state.x,target+(start-target)*(1+27*i/hz)*Math.exp(-27*i/hz));
    }
    assert.equal(state.x,target);
    assert.equal(state.velocity,0);
  }
}
console.log('Monotonic settling in both directions, 30/60/90/120/144 Hz');
for (const hz of rates) {
  const state={x:0,velocity:0};
  for(let i=0;i<hz*4;i++){
    const target = i<hz ? i/hz : i<2*hz ? 1-(i-hz)/hz : stops[1];
    follow(state,target,1/hz);
    assert.ok(state.x>=0 && state.x<=1);
  }
  close(state.x,stops[1]);
}
const rail=t=>{const {eye,target,fov}=cameraAt(t); return [...eye,...target,fov]};
const velocity=(path,t,h)=>path(t+h).map((x,i)=>(x-path(t)[i])/h);
for (const [path,end,keys] of [
  [rail,1,[.01,.018,.032,.08,.16*.81,.19,.20,.32,.34,.36,.39,.43,.57,.68,.69,.84*.81,.73,.78,.81,.83,.96]],
  [sampleTrack,duration,[3,6.5,9.5,13,16.5,20,23.5]],
]) {
  for(let i=0;i<=end*500;i++)assert.ok(path(i/500).every(Number.isFinite));
  for (const time of keys) {
    const prev=velocity(path,time,-1e-6);
    velocity(path,time,1e-6).forEach((x,i)=>close(x,prev[i],.003));
  }
}
for(const ratio of [.99, 1, 1.13, 1.19, 1.32]) {
  close(framingAt(0,ratio).scale,ratio);
  close(framingAt(0,ratio).match,1);
  close(framingAt(.27,ratio).scale,1);
  close(framingAt(.27,ratio).match,0);
  for(const p of [0,.103,.105,.27,.68,.915]) {
    const shot=q=>{
      const {match,scale}=framingAt(q,ratio);
      return [match,scale,...rail(travelAt(q))];
    };
    const left=velocity(shot,p,-1e-6);
    velocity(shot,p,1e-6).forEach((x,i)=>close(x,left[i],.003));
  }
}
console.log('Opening crop matches the first camera pose and has continuous velocity');
for (const [i,p] of stops.entries()) {
  const fraction=travelAt(p);
  assert.equal(fraction<.208?0:fraction<.536?1:2, i);
  assert.ok(p>=.154 && p<=.685);
}
console.log('Camera and studio tour join velocities, reverse scroll, three fully visible stops');
close(performanceAt(4400)[0],392);
close(performanceAt(6800)[1],280);
for(let rpm=1000;rpm<=8000;rpm++){
  const [torque,power]=performanceAt(rpm);
  assert.ok(torque<=392 && power<=280);
}
console.log('Torque and power remain within rated peaks');
