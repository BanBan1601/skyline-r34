#version 300 es
precision highp float;
layout(location=0) in vec2 point;
out vec2 uv;
void main(){gl_Position=vec4(point,0.,1.);uv=.5+.5*point;}
