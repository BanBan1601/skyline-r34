#version 300 es
precision highp float;
precision highp int;
in vec2 coord;
in vec3 world;
out vec4 outputColour;
uniform vec3 eye;
uniform float focus, aperture, phase, needle, rpm;
uniform int material, gauge;
uniform sampler2D painted;
uniform vec2 size;
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float gauss(float a,float w){return exp2(-sq(a/w));}
float band(float a,float w){return 1.-smoothstep(w*.6,w,abs(a));}
float grit(vec2 p){return fract(52.982*fract(dot(floor(p),vec2(.06711,.00584))))-.5;}
const vec3 blue=vec3(.53,.74,1.);
const vec3 sun=vec3(1.,.71,.41);
void main(){
  vec2 uv=coord;
  vec2 p=uv*size;
  vec3 view=normalize(eye-world);
  vec3 n=normalize(cross(dFdy(world),dFdx(world)));
  n=dot(n,view)<0.?-n:n;
  vec3 r=reflect(-view,n);
  vec3 c=vec3(0.);
  float t=phase;
  if(material==0||material==1||material>=6){
    vec2 lookup=uv;
    // The shadow cast by the wheel is continuous behind the separate rim.
    if(material==0){
      vec2 off=(p-vec2(1238.,382.))/vec2(1.,1.016);
      float rad=length(off);
      vec2 normal=normalize(off);
      float edge=smoothstep(291.,328.,rad);
      if(rad<320.) lookup=(vec2(1238.,382.)+normal*vec2(1.,1.016)*(320.+(320.-rad)*.15))/size;
      c=textureLod(painted,lookup,0.).rgb;
      vec3 well=vec3(.031,.032,.039)+.032*gauss(p.y-236.,66.);
      // The arched binnacle, with a highlight over the instruments.
      float arc=p.y-149.-.00071*sq(p.x-1240.);
      well+=vec3(.066,.073,.088)*gauss(arc,2.)+.034*gauss(arc+15.,12.);
      well+=vec3(.11,.098,.084)*smoothstep(23.,41.,arc)*gauss(p.x-1280.,130.)*gauss(p.y-285.,147.);
      float inner=1.-smoothstep(226.,250.,rad);
      float column=smoothstep(429.,481.,p.y)*inner;
      well=mix(well,min(textureLod(painted,uv,0.).rgb,vec3(.108))*.75,column);
      if(rad<336.) c=mix(well,c,edge);
      if(p.x>580.&&p.x<710.&&p.y>560.&&p.y<740.){
        float dx=p.x-645.;
        float sh=(1.-smoothstep(45.,55.,abs(dx)))*smoothstep(560.,567.,p.y)*(1.-smoothstep(678.,712.,p.y));
        vec2 l=vec2(717.+dx*.12,p.y+.039*(72.-dx));
        c=mix(c,textureLod(painted,l/size,0.).rgb*(.93+dx*.0014),sh);
      }
    }else c=texture(painted,uv).rgb;
    if(material==1){
      float d=length(p-vec2(1226.,388.));
      float chrome=smoothstep(.4,.82,c.r)*(1.-smoothstep(39.,48.,d));
      c+=sun*chrome*gauss(p.x-1156.-135.*t+.45*(p.y-389.),16.)*.24;
    }
    float sheen=gauss(p.x+.22*p.y-(390.+1170.*t),162.);
    c*=.91+.13*t+.12*sheen;
    float edgeLight=smoothstep(.12,.54,c.r)*.82+.18;
    c+=edgeLight*sun*(sheen*.052+.07*gauss(r.x+.47-.5*t,.085));
    c+=edgeLight*blue*(.052*gauss(r.x-.24-.3*t,.09));
    if(material==6||material==7) {
      // A cool skylight and a warm moving kicker on the leather.
      float hit=gauss(r.x+.59-.37*t,.34)*gauss(r.y+.17,.61);
      c+=sun*(.12*hit+.076*gauss(p.x+.1*p.y-548.-250.*t,95.))*edgeLight;
      c+=blue*(.11*gauss(r.x-.9+.53*t,.25))*edgeLight;
    }
    if(material==8)c*=.89+.25*gauss(p.x+235.*t-560.,380.);
  }
  if(material==2) {
    // Metal bezel and deep lip of each gauge barrel.
    vec2 a=uv*2.-1.; float dist=length(a);
    float stripe=gauss(dist-.971,.011)+.38*gauss(dist-.991,.007);
    float l=.12+.3*sq(a.x)+.56*gauss(a.x+.84-.46*t,.31)+.23*gauss(a.x-.86,.19);
    c=vec3(.059,.062,.069)+stripe*l*vec3(.92,.87,.83);
    c+=blue*(.1*gauss(dist-.928,.013)*max(0.,a.y));
    c*=.84+.15*a.y;
    c+=grit(a*655.)*.027;
  }else if(material==3){
    vec2 a=uv*2.-1.;float dist=length(a);
    vec3 ink=texture(painted,uv).rgb;
    float red=sat(ink.r-ink.g);
    float fine=grit(a*695.);
    float inside=1.-smoothstep(.77,1.,dist);
    vec3 backing=vec3(.064,.061,.067)+.035*vec3(1.,.98,.91)*inside;
    backing+=.018*fine+.004*sin(dist*714.);
    float veil=.5+.5*sin(a.x*1.5+1.5*t);
    float bright=.91+.06*veil;
    c=backing+ink*vec3(.93,.914,.885)*bright+red*vec3(.16,-.03,.007);
    float s=sin(needle),co=cos(needle);
    vec2 rot=mat2(co,-s,s,co)*(a-vec2(.018,.044));
    float shade=gauss(rot.x,.029)*(1.-smoothstep(.81,.96,-rot.y))*smoothstep(-.16,.2,-rot.y);
    c*=1.-.55*shade-.65*gauss(dist,.147);
    c+=vec3(.23,.009,.002)*gauss(rot.x+.022,.049)*smoothstep(-.10,.31,-rot.y);
    c*=.815+.185*inside;
    c+=vec3(.042,.055,.071)*gauss(a.x+.37*a.y-1.35*t+.4,.55);
    c+=sun*.09*gauss(a.x+a.y*.64-1.57*t+.73,.096)*gauss(a.y+.77,.47);
    c+=.022*blue*gauss(a.y+.33*a.x+.55,.21);
    float sky=a.x+.44*a.y+.12*dist*dist+.91-.95*t;
    c+=blue*(.026*gauss(sky,.138)+.022*gauss(sky+.135,.034))*sat(.6-.48*a.y);
  }else if(material==4){
    // Red acrylic light pipe, with a thin white-hot centre and raised heel.
    float x=abs(uv.x*2.-1.);
    c=mix(vec3(1.,.37,.22),vec3(.99,.016,.011),smoothstep(.01,.81,x));
    c+=vec3(0.,.18,.15)*gauss(uv.x-.29,.095);
    c*=1.-.35*smoothstep(.83,1.,x);
  }else if(material==5){
    vec2 a=uv*2.-1.;float radius=length(a);
    c=vec3(.072,.068,.077)+.028*grit(a*74.);
    c+=vec3(.115,.126,.144)*gauss(radius-.84,.095)*sat(.61-a.y);
    c+=sun*.06*gauss(a.y+.26,.25)*gauss(a.x+.6-t,.58);
    c*=1.-.72*smoothstep(.82,1.,radius);
  }else if(material==9){
    vec2 a=uv*2.-1.;
    c=vec3(.034,.065,.071)+texture(painted,uv).rgb*.88;
    vec2 pt=(a-vec2(0.,.714))*vec2(1.,.91);
    float angle=-.98+rpm*.132;
    float d=abs(dot(pt,vec2(cos(angle),sin(angle))));
    c+=vec3(1.,.23,.14)*band(d,.022)*step(length(pt),.818)*step(pt.y,.0);
    c+=.084*blue*gauss(uv.x+uv.y*.28-t,.27);
  }
  float coc=sat(abs(world.z-focus)/max(1.,world.z-eye.z)*aperture);
  outputColour=vec4(c,coc);
}
