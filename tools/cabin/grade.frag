#version 300 es
precision highp float;
uniform sampler2D colour;
uniform float baseLod;
uniform float light;
in vec2 uv;
out vec4 outputColour;
void main(){
 vec4 sample0=textureLod(colour,uv,baseLod);
 vec4 avg=textureLod(colour,uv,baseLod+2.4);
 float blur=max(sample0.a,.65*avg.a);
 float level=log2(1.+blur*10.);
 float lod=baseLod+level;
 vec3 raw=textureLod(colour,uv,lod).rgb;
 if(blur>.05){
  // Four offset samples smooth the focus falloff on the highlights.
  vec2 o=blur*4.3*exp2(baseLod)/vec2(textureSize(colour,0));
  vec2 a=o*vec2(1.,.35),b=o*vec2(-.35,1.);
  vec3 lens=(textureLod(colour,uv+a,lod-.65).rgb+textureLod(colour,uv-a,lod-.65).rgb+
             textureLod(colour,uv+b,lod-.65).rgb+textureLod(colour,uv-b,lod-.65).rgb)*.25;
  raw=mix(raw,lens,.76*smoothstep(.05,.19,blur));
 }
 vec3 glow=textureLod(colour,uv,baseLod+4.4).rgb;
 vec3 detail=raw-textureLod(colour,uv,baseLod+level+1.).rgb;
 vec3 c=raw+detail*.20+max(glow-.225,vec3(0.))*.071;
 vec2 st=uv-.5;
 c*=1.024-.59*dot(st,st);
 c*=vec3(1.01,.992,1.);
 c+=vec3(.002,.006,.014)*(1.-c);
 c+=vec3(1.,.63,.34)*.026*exp2(-17.*dot(st+vec2(.45,.38),st+vec2(.45,.38)));
 c+=vec3(.52,.72,1.)*.026*exp2(-23.*dot(st-vec2(.48,-.37),st-vec2(.48,-.37)));
 outputColour=vec4(c*light,1.);
}
