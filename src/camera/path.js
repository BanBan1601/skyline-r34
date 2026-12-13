// Stage units are metres. The camera orbits the car first, then tracks
// towards the right-hand seat as the windscreen takes over the picture.
const rad = Math.PI / 180;
export function ease(from, to, x) {
  const u = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return u*u*(3 - 2*u);
}
export function cameraAt(t) {
  // Constant-speed middle arc, with C1 joins and a slow lead-in.
  const x = Math.max(0,Math.min(1,t/.81));
  const ramp=.16;
  const sweep = (x < ramp ? x*x/(2*ramp)
    : x > 1-ramp ? 1-ramp-(1-x)**2/(2*ramp) : x-ramp/2) / (1-ramp);
  const arc = (-147 + 121*sweep) * rad;
  const push = ease(.68,1.02,t);
  const lens = 7.25 + 1.25*ease(0,.32,t);
  const range = lens*Math.exp(-1.52*push);
  const pitch = (-2.75 + 10.45*ease(.018,.78,t) + 3*push)*rad;
  const target = [.46*(1-ease(.01,.34,t))-.32*push,.65 + .114*(1-ease(0,.36,t)) + .422*push,.06+.20*push];
  // Follow the visible body centre, including the near bumper, as the
  // lens swings past each wheel. Ease out for the final cockpit move.
  const pan=-.088*ease(.032,.19,t)*(1-ease(.20,.39,t))
    +.194*ease(.43,.69,t)*(1-ease(.73,.96,t));
  target[0]+=pan*Math.cos(arc);
  target[2]-=pan*Math.sin(arc);
  const eye = [
    target[0] + Math.sin(arc)*range*Math.cos(pitch),
    target[1] + Math.sin(pitch)*range,
    target[2] + Math.cos(arc)*range*Math.cos(pitch)
  ];
  const width = 5.47 + .64*Math.sin(sweep*Math.PI) - .69*ease(.57,.83,t);
  return {eye, target, fov:2*Math.atan((width+.64*push)/lens*9/32)/rad};
}
