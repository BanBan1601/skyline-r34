precision highp float;
in vec3 position;
uniform mat4 inverseVP;
out vec3 rayPoint;
void main(){
  gl_Position=vec4(position.xy,0.,1.);
  vec4 p=inverseVP*vec4(position.xy,.96,1.);
  rayPoint=p.xyz/p.w;
}
