precision highp float;
uniform vec3 cameraPosition;
in vec3 rayPoint;
out vec4 result;
float halo(vec3 ray, vec3 bulb, float radius, vec3 normal) {
  vec3 delta=bulb-cameraPosition;
  float side=smoothstep(.04,.34,-dot(normal,normalize(delta)));
  vec3 axis=cross(ray,delta)/radius;
  float r2=dot(axis,axis);
  return side*(.132*exp(-r2*.49)+.028*exp(-r2*.088));
}
void main(){
  vec3 d=normalize(rayPoint-cameraPosition);
  float red=0.,blue=0.;
  for(int i=0;i<2;i++){
    float s=i==0?-1.:1.;
    red+=halo(d,vec3(s*.655,.82,-2.106),.117,vec3(s*.33,0.,-.945));
    red+=halo(d,vec3(s*.463,.8,-2.146),.085,vec3(s*.138,0.,-.99));
    blue+=halo(d,vec3(s*.61,.624,2.154),.092,vec3(s*.39,0.,.91));
  }
  result=vec4(red*vec3(1.,.001,.003)+blue*vec3(.52,.74,1.),0.);
}
