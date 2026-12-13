precision highp float;
uniform vec3 cameraPosition;
uniform sampler2D shadow;
uniform sampler2D mirrorMap;
uniform sampler2D noiseMap;
uniform float lights;
in vec3 nearPoint;
in vec2 screenUV;
out vec4 result;

void main(){
  vec3 ray=normalize(nearPoint-cameraPosition);
  float dip=ray.y+.076*cameraPosition.y;
  float wash=exp(-abs(dip)*7.);
  float edge=1.-smoothstep(.26,.74,abs(screenUV.x-.5));
  vec3 base=vec3(.021,.033,.058)+vec3(.115,.125,.15)*wash;
  base+=vec3(.11,.113,.125)*exp(-abs(dip)*31.);
  float grit=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))-.5;
  if(dip<.0){
    vec2 p=cameraPosition.xz+ray.xz*(cameraPosition.y/max(.001,-ray.y));
    float radius=length(p);
    float visible=texture(shadow,clamp(p*.125+.5,0.,1.)).r;
    float open=smoothstep(.0,.98,visible);

    // World-locked noise across the rough lacquer floor. The mirror camera
    // sees the real underbody, tyres and light housings from below.
    float n=textureLod(noiseMap,p*.105,0.).r-.5;
    float coarse=textureLod(noiseMap,p*.028,0.).r-.5;
    float fine=textureLod(noiseMap,p*.42,0.).r-.5;
    float ripple=n*.52+coarse*.59+fine*.38+grit*.23;
    vec2 uv=vec2(screenUV.x,1.-screenUV.y)+vec2(.007*(n+fine),.088*ripple)*(.28+.72*open);
    vec4 mirror=textureLod(mirrorMap,uv,.88+.73*open);
    vec4 haze=textureLod(mirrorMap,uv,3.9);
    mirror=mix(mirror,haze,.24);
    float red=max(0.,mirror.r-mirror.b);
    mirror.rgb+=vec3(2.1,.09,.102)*red+vec3(.72,.02,.04)*max(0.,haze.r-haze.b);
    float floorLight=exp(-radius*radius*.052);
    vec3 ground=vec3(.055,.062,.081)+vec3(.43,.47,.54)*floorLight;
    float scatter=.66+.83*ripple+.28*grit;
    ground*=max(.15,scatter);
    ground=ground*(1.-.94*mirror.a)+mirror.rgb*(.45+.78*scatter);
    ground*=.09+.91*open;
    vec2 tail=(vec2(abs(p.x),p.y)-vec2(.63,-2.60))*vec2(2.35,1.24);
    vec2 lamp=(vec2(abs(p.x),p.y)-vec2(.65,3.05))*vec2(1.7,.88);
    ground+=lights*open*(vec3(.11,.004,.012)*exp(-dot(tail,tail))+vec3(.15,.21,.32)*exp(-dot(lamp,lamp)))*scatter;
    base=mix(base,ground,smoothstep(.0,.034,-dip));
  }
  float strip=abs(dip);
  float back=1.-smoothstep(1.55,3.,cameraPosition.y);
  base+=vec3(1.,.06,.09)*back*(.98*exp(-strip*910.)+.14*exp(-strip*105.));
  base+=vec3(.59,.37,.38)*back*.56*exp(-strip*1000.);
  result=vec4(base*(.53+.47*edge)+grit*.013,1.);
}
