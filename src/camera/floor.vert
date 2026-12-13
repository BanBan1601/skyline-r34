precision highp float;
in vec3 position;
uniform mat4 inverseVP;
out vec3 nearPoint;
out vec2 screenUV;
void main(){
  screenUV=position.xy*.5+.5;
  gl_Position=vec4(position.xy,.99,1.);
  vec4 p=inverseVP*vec4(position.xy,.96,1.);
  nearPoint=p.xyz/p.w;
}
