#pragma once
#include <bits/stdc++.h>
using namespace std;
using V=void;using I=int;using U=unsigned;using B=unsigned char;using P=void*;using F=float;
extern "C" {
P eglGetPlatformDisplay(U,P,const I*);
I eglInitialize(P,I*,I*);
I eglBindAPI(U);
I eglChooseConfig(P,I*,P*,I,I*);
P eglCreatePbufferSurface(P,P,I*);
P eglCreateContext(P,P,P,I*);
I eglMakeCurrent(P,P,P,P);
V glEnable(U);
V glDisable(U);
V glClearColor(F,F,F,F);
V glClear(U);
V glViewport(I,I,I,I);
V glReadPixels(I,I,I,I,U,U,P);
U glGetError();
U glCreateShader(U);
V glShaderSource(U,I,const char**,I*);
V glCompileShader(U);
V glGetShaderiv(U,U,I*);
V glGetShaderInfoLog(U,I,I*,char*);
U glCreateProgram();
V glAttachShader(U,U);
V glLinkProgram(U);
V glGetProgramiv(U,U,I*);
V glGetProgramInfoLog(U,I,I*,char*);
V glUseProgram(U);
I glGetUniformLocation(U,const char*);
V glUniform1i(I,I);
V glUniform1f(I,F);
V glUniform3f(I,F,F,F);
V glUniform2f(I,F,F);
V glUniform4f(I,F,F,F,F);
V glGenTextures(I,U*);
V glBindTexture(U,U);
V glActiveTexture(U);
V glTexImage2D(U,I,I,I,I,I,U,U,const void*);
V glTexParameteri(U,U,I);
V glGenerateMipmap(U);
V glGenBuffers(I,U*);
V glBindBuffer(U,U);
V glBufferData(U,long,const void*,U);
V glEnableVertexAttribArray(U);
V glDisableVertexAttribArray(U);
V glVertexAttribPointer(U,I,U,B,I,const void*);
V glDrawArrays(U,I,I);
V glGenFramebuffers(I,U*);
V glBindFramebuffer(U,U);
V glFramebufferTexture2D(U,U,U,U,I);
V glGenRenderbuffers(I,U*);
V glBindRenderbuffer(U,U);
V glRenderbufferStorage(U,U,I,I);
V glFramebufferRenderbuffer(U,U,U,U);
B* WebPDecodeRGBA(const B*,size_t,int*,int*);void WebPFree(void*);
size_t WebPEncodeRGB(const B*,int,int,int,float,B**);
}
int W,H,aa;U screen,frame,depth,pr;
constexpr U m=3553,ab=34962,fb=36160,rb=36161;
string read(string path){ifstream f(path,ios::binary);assert(f);return string(istreambuf_iterator<char>(f),{});}
int loc(const char* name){return glGetUniformLocation(pr,name);}
void un(const char*s,int n){glUniform1i(loc(s),n);}
void un(const char*s,float v){glUniform1f(loc(s),v);}
void un(const char*s,float x,float y){glUniform2f(loc(s),x,y);}
void un(const char*s,float x,float y,float z){glUniform3f(loc(s),x,y,z);}
void un(const char*s,float x,float y,float z,float a){glUniform4f(loc(s),x,y,z,a);}
void bind(U tex,int unit=0){glActiveTexture(33984+unit);glBindTexture(m,tex);}
U texture(int w,int h,const void* pixels=nullptr){
 U t;glGenTextures(1,&t);bind(t);
 glTexImage2D(m,0,32856,w,h,0,6408,5121,pixels);
 glTexParameteri(m,10241,9987);glTexParameteri(m,10240,9729);glTexParameteri(m,10242,33071);glTexParameteri(m,10243,33071);
 if(pixels)glGenerateMipmap(m);return t;
}
U photo(string name){auto data=read("public/images/"+name+".webp");int w=0,h=0;B* pixels=WebPDecodeRGBA((B*)data.data(),data.size(),&w,&h);assert(pixels);auto t=texture(w,h,pixels);WebPFree(pixels);return t;}
void init(){
 P d=eglGetPlatformDisplay(0x31DD,0,0);assert(eglInitialize(d,0,0));eglBindAPI(0x30a0);
 int opts[]={0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3038},n;P c;
 assert(eglChooseConfig(d,opts,&c,1,&n)&&n);
 int surf[]={0x3057,W,0x3056,H,0x3038},es[]={0x3098,3,0x3038};auto p=eglCreatePbufferSurface(d,c,surf);auto ct=eglCreateContext(d,c,0,es);assert(eglMakeCurrent(d,p,p,ct));
 screen=texture(W*aa,H*aa);glGenFramebuffers(1,&frame);glBindFramebuffer(fb,frame);
 glFramebufferTexture2D(fb,36064,m,screen,0);glGenRenderbuffers(1,&depth);glBindRenderbuffer(rb,depth);glRenderbufferStorage(rb,33190,W*aa,H*aa);glFramebufferRenderbuffer(fb,36096,rb,depth);
 assert(!glGetError());
}
U program(string name){
 U p=glCreateProgram();I ok;char info[4096];
 for(int i=0;i<=1;i++){auto src=read(name+(i?".frag":".vert"));const char*s=src.c_str();U shader=glCreateShader(i?35632:35633);glShaderSource(shader,1,&s,0);glCompileShader(shader);glGetShaderiv(shader,35713,&ok);if(!ok){glGetShaderInfoLog(shader,4096,0,info);cerr<<info;exit(3);}glAttachShader(p,shader);}
 glLinkProgram(p);glGetProgramiv(p,35714,&ok);if(!ok){glGetProgramInfoLog(p,4096,0,info);cerr<<info;exit(4);}return p;
}
U buffer(void* v,int size){U id;glGenBuffers(1,&id);glBindBuffer(ab,id);glBufferData(ab,size,v,35044);return id;}
void attr(int i,int k,int stride,long ofs){glEnableVertexAttribArray(i);glVertexAttribPointer(i,k,5126,0,stride*4,(void*)(ofs*4));}
void use(U p){pr=p;glUseProgram(p);}
void save(string path){
 vector<B> rgba(W*H*4),rgb(W*H*3);glReadPixels(0,0,W,H,6408,5121,rgba.data());assert(!glGetError());
 for(int j=0;j<W*H;j++)memcpy(&rgb[j*3],&rgba[j*4],3);
 if(!path.size())fwrite(rgb.data(),1,rgb.size(),stdout);
 else {B* out=nullptr;size_t bytes=WebPEncodeRGB(rgb.data(),W,H,3*W,96,&out);ofstream(path,ios::binary).write((char*)out,bytes);WebPFree(out);}
}
