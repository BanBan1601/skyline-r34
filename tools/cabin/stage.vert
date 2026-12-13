#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec2 uv;
out vec2 coord;
out vec3 world;
uniform vec3 eye;
uniform vec2 centre;
uniform vec4 lens;
uniform float needle;
uniform int material;
uniform vec3 axis;
void main(){
 vec2 p=position.xy;
 float z=position.z;
 if(material==4) {
   float s=sin(needle), c=cos(needle);
   p=axis.xy+mat2(c,s,-s,c)*position.xy*axis.z;
 }
 world=vec3((p-centre)*z/1550.,z);
 vec3 rel=world-eye;
 vec2 q=rel.xy*1550.-rel.z*lens.xy;
 gl_Position=vec4(q.x*2./lens.z,q.y*2./lens.w,rel.z-1100.,rel.z);
 coord=uv;
}
