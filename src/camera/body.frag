precision highp float;
precision highp int;
in vec3 world;
in vec3 direction;
in vec2 coord;
in float visibility;
uniform vec3 cameraPosition;
uniform sampler2D baseMap;
uniform int kind;
uniform vec3 paint;
uniform float lights;
out vec4 result;

float sq(float x){return x*x;}
// Linear light. Two banks of side lights and suspended ceiling strips.
// Use the reflected ray's height at the curved studio wall so the bands
// travel across the bonnet, shoulder and glass as the camera orbits.
float soft(float x, float w){return exp2(-x*x/(w*w));}
float panel(float x,float width){
  float edge=max(.0008,min(.10,fwidth(x)*.58));
  return (1.-smoothstep(width*.56, width+edge, abs(x)))*width/(width+.46*edge);
}
vec3 booth(vec3 d,float blur){
  float h=d.y+world.y*.165;
  float bright=soft(h-.4,.19+blur)*.45+soft(h-.96,.14+blur)*.35
    +soft(h-.026,.042+blur)*.5;
  float white=panel(h-.485-.07*d.x,.022+blur)+panel(h-.135+.055*d.x,.009+blur)*.87;
  white+=panel(d.z-.25,.04+blur)*smoothstep(.57,.7,d.y);
  return vec3(.71,.82,1.)*(.018+bright+white*3.3/(1.+14.*blur));
}
void main(){
  vec3 n=normalize(direction);
  vec3 view=normalize(cameraPosition-world);
  if(dot(n,view)<0.)n=-n;
  vec3 refl=reflect(-view,n);
  float grazing=pow(1.-clamp(dot(view,n),0.,1.),4.);
  float ao=.06+.94*pow(visibility,1.18);
  float key=.5+.48*dot(n,normalize(vec3(-.8,1.,.55)));
  float fill=.5+.5*dot(n,normalize(vec3(.73,.75,-.62)));
  float hemi=.5+.5*n.y;
  float exposure=.028+.5*sq(key)+.34*sq(fill)+.11*hemi;
  vec4 tex=texture(baseMap,coord);
  vec3 colour=tex.rgb*tex.rgb*exposure;
  float alpha=1.;
  if(kind==13){
    float h=refl.y+world.y*.165;
    float side=smoothstep(.45,.94,abs(n.x));
    float up=smoothstep(.22,.92,n.y);
    float rim=soft(h-.48,.175)+.65*soft(h-.12,.12)+.74*soft(h-.94,.17);
    float base=(.07+.48*sq(key)+.25*sq(fill))*(.17+hemi)*(.42+.66*rim);
    vec3 pigment=paint*vec3(.04,1.04,1.28);
    colour=pigment*base*(.51+.45*side+.32*up);
    float distanceA=h-.481-.072*refl.x;
    float distanceB=h-.125+.04*refl.x;
    float ceiling=refl.z-.377+.045*world.z;
    float cutter=smoothstep(.45,.78,refl.y);
    float keyLine=panel(distanceA,.009)+panel(distanceB,.005)*.3;
    float overhead=panel(ceiling,.023)*cutter+panel(h-.944+.08*refl.z,.021);
    float shoulder=panel(h-.295+.024*refl.z,.006)*smoothstep(.31,.83,abs(refl.z));
    float streak=(keyLine+overhead+.63*shoulder)*(.32+.68*side+.57*up);
    // Fit a cylindrical clear-coat normal across the flatter sections of
    // the stamped panels. This keeps long highlights free of facet seams.
    float flank=side*smoothstep(.66,.796,abs(world.x))*(1.-smoothstep(.91,1.05,world.y));
    float shoulderY=.839-.02*world.z-.019*sq(world.z+.7)+.205*view.y+.013*refl.z;
    float creaseY=.515-.008*world.z+.21*view.y-.014*refl.z;
    float edge=world.y-shoulderY+.019*(h-.48);
    float crease=world.y-creaseY+.026*(h-.18);
    float lines=panel(edge,.0058)+panel(crease,.0043)*.87;
    lines+=panel(crease+.015,.0025)*.17;
    streak=mix(streak,lines+.22*streak,flank);
    colour+=paint*(.41*soft(edge,.04)+.25*soft(crease,.019))*flank;
    float rolloff=soft(distanceA,.04)+.45*soft(distanceB,.035)+.6*soft(ceiling,.082)*cutter;
    colour+=paint*rolloff*.27+vec3(.0003,.006,.026)*rim*rim;
    colour+=vec3(.69,.84,1.)*streak*(.68+4.4*grazing);
    colour+=vec3(.018,.095,.41)*grazing*(rim+.02);
    // Long rear softbox over the bumper lip, with a softer blue bounce.
    float back=smoothstep(1.77,2.1,-world.z)*smoothstep(.28,.82,-n.z);
    float lip=world.y-.593-.045*view.y+.009*(h-.5);
    colour+=back*(paint*(.078+.54*soft(lip,.019))+
      vec3(.19,.47,1.)*panel(lip,.0036)*(.59-.41*view.z));
    float sill=soft(world.y-.215-.055*view.y,.019);
    colour+=side*paint*.82*sill;
  } else if(kind==14 || kind==30){
    alpha=(kind==30?.31:.988)+grazing*.08;
    float h=refl.y+world.y*.165;
    float sideGlass=smoothstep(.42,.78,abs(n.x));
    float sideStrip=world.y-1.042-.018*world.z+.028*sq(world.z)-.29*view.y+.13*(h-.46);
    float line1=mix(panel(h-.35-.022*refl.z,.013),panel(sideStrip,.012),sideGlass);
    float line2=panel(refl.x-.15,.014)*smoothstep(.48,.78,refl.y);
    colour=vec3(.001,.0018,.004)+(.87+grazing)*vec3(.76,.84,1.)*(line1+line2);
    colour+=vec3(.004,.005,.008)*soft(h-.68,.115);
    float rim=panel(abs(world.x)-.426+.23*view.x+.29*(world.y-1.05),.012);
    colour+=vec3(.66,.76,.94)*rim*smoothstep(1.,1.25,-world.z)
      *smoothstep(.34,.67,-view.z);
    if(kind==30)colour=vec3(.027,.036,.05)+.19*booth(refl,.008);
  } else if(kind==15){
    vec2 p=vec2(abs(world.x),world.y);
    vec2 a=(p-vec2(.463,.8))/vec2(.0735,.074);
    vec2 b=(p-vec2(.657,.82))/vec2(.098,.099);
    vec2 pos=dot(a,a)<dot(b,b)?a:b;
    float r=length(pos);
    float angle=atan(pos.y,pos.x);
    float ribs=.5+.5*cos(angle*32.);
    float radial=soft(r-.776,.079)*(.07+.93*pow(ribs,3.));
    float ring=soft(r-.914,.018)+.94*soft(r-.596,.022);
    colour=vec3(.033,.00015,.0004)*(.42+hemi)+.0005*booth(refl,.03);
    vec3 bright=vec3(.044,.00004,.00012)+vec3(1.02,.0001,.001)*smoothstep(.46,.67,r);
    bright+=vec3(1.28,.17,.095)*radial+vec3(1.9,.115,.068)*ring;
    bright+=vec3(1.,.27,.12)*soft(pos.x+.8,.12)*soft(pos.y,.17);
    bright+=vec3(.72,.4,.32)*soft(pos.x+.78,.17)*soft(pos.y-.21,.05);
    colour+=lights*(1.-smoothstep(.93,1.05,r))*bright;
  } else if(kind==12){
    colour=vec3(.001,.0012,.0018)+colour*.003;
  } else if(kind==16){
    colour=vec3(.19,.0015,.004)*exposure+.004*booth(refl,.12);
  } else if(kind==21 || kind==23 || kind==24 || kind==27){
    float strength=kind==27?.09:kind==24?.019:.17;
    vec3 shine=booth(refl,.135)*vec3(1.,.93,.83);
    colour=colour*(kind==27?.65:0.) + (shine*shine+.12*exposure)*strength;
  } else if(kind==25){
    colour=exposure*vec3(.91,.35,.032)+.17*booth(refl,.11);
  } else if(kind==7 || kind==17) {
    colour=vec3(.005)*exposure+.015*booth(refl,.17);
  } else if(kind==22) colour=vec3(.39,.003,.002)*exposure;
  else if(kind==28) colour=colour*.61+(.014+.042*grazing)*booth(refl,.28);
  else if(kind==6 || kind==26) {
    if(tex.a<.48)discard;
    colour=tex.rgb*tex.rgb*(exposure+.83)+.14*booth(refl,.05);
  } else if(kind==11) {
    colour=colour*.77+.21*booth(refl,.12);
  } else {
    colour+=.021*booth(refl,.24);
    if(kind>=1 && kind<=4 || kind==10) colour*=.34;
  }
  colour *= ao*smoothstep(-.24,.29,world.y);
  if(kind==30 || kind==11 || kind==0) {
    vec2 l=(vec2(abs(world.x),world.y)-vec2(.61,.625))/vec2(.064,.053);
    if(world.z>1.91){
      float beam=lights*exp(-dot(l,l)*2.);
      colour+=beam*vec3(3.,5.,9.);
      alpha=max(alpha,beam);
    }
  }
  colour=sqrt(clamp(colour,0.,1.));
  result=vec4(colour,alpha);
}
