#include "gl.h"
const F pi=M_PI;
struct Vert{F x,y,z,u,v;};
struct Piece {U id;int count,mat,tex,axis;};
vector<Piece> pieces;
F sx=1752,sy=897;U textures[8],shader,grade,triangle;
F sat(F x){return max(0.f,min(1.f,x));}
F s(F x){x=sat(x);return (3.f-2.f*x)*x*x;}
F ramp(F a,F b,F x){return s((x-a)/(b-a));}
F mix(F a,F b,F t){return a+(b-a)*t;}
F sq(F x){return x*x;}
F g(F x,F w){return expf(-sq(x/w));}
F spline(F x,initializer_list<pair<F,F>> v){
 auto last=*v.begin();
 for(auto p:v){if(p.first>=x)return p.first==last.first?p.second:mix(last.second,p.second,(x-last.first)/(p.first-last.first));last=p;}
 return last.second;
}
Vert paint(F x,F y,F z){return {x,y,z,x/sx,y/sy};}
template<typename Fn>void grid(int m,int n,int mat,int tx,Fn fn,int ax=-1){
 vector<Vert> row(m+1),mesh;mesh.reserve(6*m*n);
 for(int j=0;j<=n;j++){
 Vert diag{},left{};
 for(int i=0;i<=m;i++){
  Vert p=fn(F(i)/m,F(j)/n);
  if(i&&j)mesh.insert(mesh.end(),{diag,row[i],left,left,row[i],p});
  left=p;diag=row[i];row[i]=p;
 }}
 pieces.push_back({buffer(mesh.data(),mesh.size()*sizeof(Vert)),(int)mesh.size(),mat,tx,ax});
}
struct Meter {F x,y,r,scale;};
Meter instrument[]={{1176,265,80,1},{1342,267,80,1},{1059,300,40,.96},{1456,307,40,.98}};
void cluster(int k){
 auto [x,y,r,scale]=instrument[k];F z=1540;
 auto circle=[=](F u,F v,F depth){F co=cosf(u*2*pi),si=sinf(u*2*pi);return Vert{x+r*co*v,y+r*si*v*scale,depth,.5f+co*v*.5f,.5f+si*v*.5f};};
 grid(200,10,2,0,[=](F u,F v){
   F a=spline(v,{{0,.91},{.3,.937},{.4,.95},{.7,.98},{1,1.028}});
   F dz=spline(v,{{0,0},{.3,-26},{.4,-29},{.7,-31},{1,-27}});
   return circle(u,a,z+dz);
 },k);
 grid(192,1,3,k+3,[=](F u,F v){return circle(u,v*.94f,z);},k);
 // Thin, tapered pointer in front of the printed scale.
 grid(4,2,4,0,[=](F u,F v){return Vert{(u*2-1)*mix(.011f,.029f,v),mix(-.887f,.07f,v),z-7-1.6f*(1-abs(2*u-1)),u,v};},k);
 grid(72,5,5,0,[=](F u,F v){Vert p=circle(u,v*.115f,z-13+v*v*4.f);p.u=.5+(p.u-.5)/.115;p.v=.5+(p.v-.5)/.115;return p;},k);
}
void dashboard(){
 // Photo-matched windscreen, sculpted fascia, centre stack and tunnel.
 grid(222,152,0,0,[](F u,F v){
   F x=u*sx,y=v*sy;
   F z=spline(y,{{0,2050},{106,2020},{133,1970},{203,1800},{320,1710},{520,1700},{685,1860},{900,1500}});
   F window=ramp(119,90,y)*ramp(120,296,x)*ramp(1660,1570,x);
   z+=window*480;
   F centre=ramp(490,589,x+.16f*(y-359))*ramp(1000,930,x+.16f*(y-359));
   z=mix(z,spline(y,{{125,1910},{214,1670},{253,1590},{527,1497},{610,1460},{702,1200},{900,827}}),centre);
   z-=ramp(1518,1680,x)*198+ramp(240,36,x)*276;
   z-=84*g(x-1231,342)*g(y-171,99);
   z=mix(z,1710,ramp(975,1034,x)*ramp(1560,1480,x)*ramp(138,198,y)*ramp(522,390,y));
   z=mix(z,960,ramp(722,850,y)*max(ramp(488,372,x),ramp(810,993,x)));
   return paint(x,y,z);
 });
 // Raised multifunction display and luminous OEM boost scale.
 grid(62,27,8,0,[](F u,F v){
   F y=107+125*v;F hw=spline(v,{{0,100},{.06,121},{.23,135},{.78,147},{1,126}});
   return paint(774+(2*u-1)*hw,y,1594-60*v+54*powf(abs(2*u-1),4));
 });
 grid(3,3,9,7,[](F u,F v){
  return Vert{710-8*v+148*u,133+3*u+86*v,1554-44*v,u,v};
 });
 for(int i=0;i<4;i++)cluster(i);
 // The stalks sit between the gauge glass and wheel.
 for(int side : {-1,1}){
  grid(32,14,1,0,[=](F u,F v){
    F x=side<0?983+65*u:1491-68*u;
    F y=(side<0?326:351)+u*(side<0?17:10)+(2*v-1)*(15-9*u);
    return paint(x,y,1365-9*sinf(pi*v));
  });
 }
 // Toroidal leather rim, its grips and spokes project into the dashboard opening.
 auto tilt=[](F y){return 1170.f-(y-383.f)*.22f;};
 grid(300,28,1,0,[=](F u,F v){
   F th=2*pi*u,ring=pi*v,si=sinf(th),co=cosf(th);
   F x=1238+co*(283.7f+28.3f*cosf(ring));
   F y=382+si*(287.f+29.f*cosf(ring));
   return paint(x,y,tilt(y)-24.f*sinf(ring));
 });
 grid(100,54,1,0,[=](F u,F v){
   F x=952+563*u;
   F y0=spline(x,{{952,330},{984,345},{1035,343},{1083,329},{1127,315},{1174,298},{1204,289},{1235,288},{1254,291},{1289,300},{1330,309},{1395,345},{1452,368},{1481,370},{1515,348}});
   F y1=spline(x,{{952,468},{985,437},{1008,425},{1068,422},{1110,440},{1144,482},{1161,520},{1164,582},{1260,585},{1266,532},{1288,488},{1347,451},{1379,449},{1436,455},{1473,475},{1515,504}});
   F y=mix(y0,y1,v);
   F bulge=g(x-1226,132)*g(y-390,154);
   return paint(x,y,tilt(y)-17-62*bulge+9*sq(v*2-1));
 });
 grid(30,24,1,0,[=](F u,F v){
  F y=550+117*v;F hw=50+55*v*v*v;
  return paint(1211+(u*2-1)*hw,y,tilt(y)-8);
 });
 grid(142,15,1,0,[=](F u,F v){
  F x=1226+45*v*cosf(2*pi*u),y=388+44*v*sinf(2*pi*u);
  return paint(x,y,tilt(y)-88+3*v*v);
 });
 grid(50,42,1,0,[](F u,F v){
  F y=569+156*v;
  F hw=spline(v,{{0,11},{.05,27},{.18,42},{.32,47},{.52,43},{.65,36},{.93,32},{1,24}});
  return paint(645+(2*u-1)*hw,y,1288-28*sqrtf(max(0.f,1-sq(2*u-1)))-v*120);
 });
}
void shift(){
 // The shifter and gaiter have independent contours, with the angled
 // brushed tunnel, radio stack and distant passenger door behind them.
 grid(138,104,8,1,[](F u,F v){
  F x=sx*u,y=sy*v; F z=2075-580*ramp(495,1190,x)-210*ramp(0,300,y);
  z=mix(z,1850.f-y*.98f,ramp(584,800,y));
  z+=370*ramp(231,10,y)*ramp(1000,855,x);
  return paint(x,y,z);
 });
 grid(100,95,6,1,[](F u,F v){
  F y=116+488*v;
  F l=spline(y,{{116,706},{120,679},{130,630},{146,585},{170,565},{200,550},{238,541},{275,540},{334,554},{393,573},{452,581},{510,587},{555,585},{590,590},{604,610}});
  F r=spline(y,{{116,772},{120,797},{130,826},{146,857},{169,875},{205,896},{248,907},{286,906},{331,894},{386,875},{433,860},{496,851},{548,851},{587,845},{604,831}});
  F z=1080-(r-l)*.40f*sqrtf(max(0.f,1-sq(u*2-1)))+56*g(y-114,59);
  return paint(mix(l,r,u),y,z);
 });
 grid(124,96,7,1,[](F u,F v){
  F y=594+430*v;
  F l=spline(y,{{594,612},{610,591},{653,562},{707,526},{752,480},{850,385},{927,281},{1024,206}});
  F r=spline(y,{{594,831},{614,851},{647,871},{692,899},{756,899},{828,873},{951,754},{1024,686}});
  F z=1083-162*ramp(635,961,y)-107*sinf(pi*u)-20*sinf(7*pi*u+v)*v;
  return paint(mix(l,r,u),y,z);
 });
}
void seats(){
 grid(135,94,8,2,[](F u,F v){
  F x=sx*u,y=sy*v;F z=1880+240*g(y,280)-455*g(x-1162,229)-245*g(y-717,202); return paint(x,y,z);
 });
 grid(170,125,6,2,[](F u,F v){
  F y=sy*v,x=0;
  F r=spline(y,{{0,633},{74,646},{132,650},{153,718},{198,783},{246,816},{293,835},{328,838},{394,846},{455,898},{503,930},{539,958},{623,990},{677,1009},{731,1011},{814,957},{850,968},{1024,1300}});
  x=mix(5,r,u);
  F z=1280-120*v+78*g(x-627,150)-234*g(x-386-.17f*y,130)-132*g(x-724-.26f*y,100)-217*g(x-157,111);
  z-=168*ramp(761,985,y);
  return paint(x,y,z);
 });
}
struct Shot {F x,y,z, width,ex,ey,ez,focus,aperture,rpm,phase,light=1.f;};
Shot shot(int k,F t){
 F u=.42f*t+.58f*s(t),stops=.5-.5*cosf(2*pi*t);
 auto lerp=[&](F a,F b){return mix(a,b,u);};
 F rev=.93+4.82*ramp(.06,.56,t)-3.42*ramp(.53,1.08,t);
 switch(k){
 case 0:return {lerp(848,1000),lerp(416,381),1510,lerp(1570,1325),lerp(-32,28),lerp(-8,-27),lerp(-12,141),lerp(1300,1380),.36f,.92f+.14f*u,u};
 case 1:return {lerp(1275,1212),lerp(241,248),1540,lerp(415,327),lerp(-83,50),lerp(-94,-126),lerp(241,318),1536,3.85f,rev,u};
 case 2:return {lerp(773,670),lerp(428,359),981,lerp(1410,1190),lerp(-32,35),lerp(0,-15),lerp(0,95),lerp(1050,955),1.3f,0,u};
 case 3:return {lerp(1213,1128),lerp(361,354),1170,lerp(725,1020),lerp(26,-26),lerp(-2,-40),lerp(155,65),lerp(1095,1250),1.06f,2.4f-1.47f*ramp(0,.65,t),u,1-.88f*ramp(.86,1,t)};
 case 4:return {lerp(824,712),lerp(502,484),1110,lerp(1340,1270),lerp(-49,35),lerp(14,-8),lerp(-12,94),lerp(1155,996),1.42f,0,u};
 case 5:return {lerp(1190,1253),lerp(260,242),1540,lerp(570,359),lerp(54,-61),lerp(-38,-110),lerp(132,253),lerp(1340,1534),2.9f,rev,u};
 case 6:return {lerp(671,787),lerp(393,425),986,lerp(1185,1360),lerp(25,-26),lerp(-8,5),lerp(125,45),lerp(961,1010),1.2f,0,1-u};
 case 7:return {lerp(1110,863),lerp(353,406),1460,lerp(1100,1635),lerp(27,-12),lerp(-26,4),lerp(126,-12),lerp(1150,1410),.42f,1.2f-u*.3f,u};
 case 8:return {mix(1120,1200,stops),mix(340,273,stops),1375,mix(1050,734,stops),24*sinf(2*pi*t),mix(-5,-57,stops),mix(62,190,stops),mix(1112,1535,stops),1.1f,.93f+4.45f*stops,stops};
 default:abort();}
}
void setup(int k){
 init();shader=program("stage");grade=program("grade");
 F tri[]={-1,-1,3,-1,-1,3};triangle=buffer(tri,sizeof(tri));
 if(k==2||k==6){sx=1536;sy=1024;textures[1]=photo("shifter");shift();}
 else if(k==4){sx=1536;sy=1024;textures[2]=photo("seats");seats();}
 else{
  textures[0]=photo("cockpit");
  int j=3;for(string name:{"rev","speed","temp","fuel","boost"}){
    auto data=read(name+".bin");
    textures[j++]=texture(2048,2048,data.data());
  }
  dashboard();
 }
}
void draw(Shot a){
 glBindFramebuffer(fb,frame);glViewport(0,0,W*aa,H*aa);glClearColor(.009,.01,.014,1);glClear(16640);glEnable(2929);use(shader);
 un("painted",0);un("size",sx,sy);un("centre",sx*.5f,sy*.5f);un("eye",a.ex,a.ey,a.ez);
 un("phase",a.phase);un("rpm",a.rpm);un("aperture",a.aperture);un("focus",a.focus);
 F factor=a.z/(a.z-a.ez);
 un("lens",((a.x-sx*.5f)-a.ex*1550/a.z)*factor,((a.y-sy*.5f)-a.ey*1550/a.z)*factor,a.width*factor,a.width*factor*H/W);
 for(auto ob:pieces){
  un("material",ob.mat);un("gauge",ob.axis);
  if(ob.axis>=0){
    auto [x,y,r,scale]=instrument[ob.axis];
    un("axis",x,y,r);
    F angle=ob.axis==0?-125.f+25.f*a.rpm:ob.axis==1?-125.f:ob.axis==2?-49.f:52.f;
    un("needle",angle*pi/180.f);
  }
  bind(textures[ob.tex]);glBindBuffer(ab,ob.id);attr(0,3,5,0);attr(1,2,5,3);glDrawArrays(4,0,ob.count);
 }
 glBindFramebuffer(fb,0);glViewport(0,0,W,H);glDisable(2929);use(grade);bind(screen);glGenerateMipmap(m);
 glBindBuffer(ab,triangle);glDisableVertexAttribArray(1);attr(0,2,2,0);
 un("colour",0);un("baseLod",log2f(aa));un("light",a.light);glDrawArrays(4,0,3);
}
int main(int argc,char**argv){
 assert(argc>=6);
 int k=atoi(argv[1]);W=atoi(argv[2]);H=atoi(argv[3]);aa=atoi(argv[4]);setup(k);
 if(string(argv[5])=="movie"){
  int total=atoi(argv[6]);for(int i=0;i<total;i++){draw(shot(k,F(i)/(total-(k==8?0:1))));save("");}
 }else for(int i=5;i<argc;i++){
  int f=atoi(argv[i]);draw(shot(k,f*.01f));save("test"+to_string(k)+"-"+to_string(f)+".webp");
 }
}
