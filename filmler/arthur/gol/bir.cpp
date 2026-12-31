#include <cmath>
#include <cstdlib>
#include <vector>
#include <algorithm>
#include <cstring>
struct Img{const float*p;int w,h,c;};
static inline void ornek(const Img&I,float x,float y,float*o){ x=std::min(std::max(x,0.f),I.w-1.001f);y=std::min(std::max(y,0.f),I.h-1.001f);int a=(int)x,b=(int)y;float f=x-a,g=y-b;const float*p=I.p+(size_t)(b*I.w+a)*4,*q=p+I.w*4;for(int k=0;k<4;k++)o[k]=(p[k]*(1-f)+p[k+4]*f)*(1-g)+(q[k]*(1-f)+q[k+4]*f)*g;}
static inline float hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777215.f;}
static float gn(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float f=x-i,g=y-j,l=z-k;f=f*f*(3-2*f);g=g*g*(3-2*g);l=l*l*(3-2*l);auto L=[](float a,float b,float t){return a+(b-a)*t;};return L(L(L(hs(i,j,k),hs(i+1,j,k),f),L(hs(i,j+1,k),hs(i+1,j+1,k),f),g),L(L(hs(i,j,k+1),hs(i+1,j,k+1),f),L(hs(i,j+1,k+1),hs(i+1,j+1,k+1),f),g),l);}
static float fbm(float x,float y,float z){return gn(x,y,z)*.55f+gn(x*2.03f+7,y*2.03f,z*1.7f)*.29f+gn(x*4.1f,y*4.1f+3,z*2.3f)*.16f;}
struct Dalga{float kx,ky,w,a,ph,k;};
extern "C" {
// bg: çıktı W×H×4 doğrusal. T: katman dönüşümleri {olcek,tx,ty} uzak, ağaç (levha pikseli). kam: K,R,U,F,odak(oran)
void zemin(float*o,int W,int H,const float*uz,const float*ag,const float*ay,const float*h0,const float*h1,const float*h2,int pw,int ph,int hw,int hh,const float*kam,const float*Tu,const float*Ta,float t,const float*par,const float*hk,int nh){
 Img U{uz,pw,ph,4},A{ag,pw,ph,4},Y{ay,pw,ph,4},S[3]={{h0,hw,hh,4},{h1,hw,hh,4},{h2,hw,hh,4}}; float fo=kam[12]*pw, SU=-1.15f; float huz=par[0], dal=par[1], sal=par[2], pus=par[3];
 static std::vector<Dalga> D; if(D.empty()){srand(7);auto r=[]{return rand()/(float)RAND_MAX;};for(int i=0;i<22;i++){float L=.16f*powf(1.27f,i)*(.85f+.3f*r()),a=-1.45f+ (r()-.5f)*2.0f,k=6.2832f/L;D.push_back({k*cosf(a),k*sinf(a),sqrtf(9.81f*k)*.8f,(i<6?.0125f:i<12?.0100f:.0050f),r()*6.28f,k});}}
 float sw[3];{float a=.5f+.5f*sinf(t*.83f),b=.5f+.5f*sinf(t*.57f+1.9f);sw[0]=a*(1-b*.5f);sw[2]=(1-a)*(1-b*.5f);sw[1]=b*.5f;}
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){ float cx=(x+.5f-W*.5f),cy=(y+.5f-H*.5f); float ux=cx*Tu[0]+pw*.5f+Tu[1]-.5f,uy=cy*Tu[0]+ph*.5f+Tu[2]-.5f; float c[4]; ornek(U,ux,uy,c);
  float dx=(ux+.5f-pw*.5f)/fo,dy=-(uy+.5f-ph*.5f)/fo; float d[3];for(int k=0;k<3;k++)d[k]=kam[9+k]+kam[3+k]*dx+kam[6+k]*dy; float n=1/sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);for(int k=0;k<3;k++)d[k]*=n;
  float gd=std::max(0.f,-.2875f*1.f*0+d[0]*-.43297f+d[1]*.84974f+d[2]*.30071f), g7=powf(gd,7.f); float fc[3]={.42f+(1.35f-.42f)*g7,.53f+(.98f-.53f)*g7,.68f+(.62f-.68f)*g7};
  if(c[3]<.999f&&d[2]<-1e-4f){ float s=(SU-kam[2])/d[2],X=kam[0]+d[0]*s,YY=kam[1]+d[1]*s; float ay_=std::max(-d[2],.002f),fp=s/fo,fpy=fp/ay_; float sx=0,sy=0,var=0; for(auto&q:D){float ex=(q.kx*fp)*(q.kx*fp)+(q.ky*fpy)*(q.ky*fpy);float w=expf(-ex*.35f);float a=q.a*dal;if(w>.01f){float v=cosf(q.kx*X+q.ky*YY-q.w*t+q.ph)*a*w;sx+=v*q.kx/q.k;sy+=v*q.ky/q.k;}var+=a*a*(1-w*w)*.5f;}
   float ru=.55f+.9f*gn(X*.11f+t*.05f,YY*.045f-t*.12f,3.f);sx*=ru;sy*=ru;var*=ru*ru;
   for(int i=0;i<nh;i++){const float*q=hk+i*5;float u=t-q[2];if(u<=0)continue;float rx=X-q[0],ry=YY-q[1],r=sqrtf(rx*rx+ry*ry)+1e-3f,k=6.2832f/q[4],front=u*.62f;float e=(r-front*.55f)/(front*.45f+.05f);float v=q[3]*cosf(k*(r-front))*expf(-e*e*2.2f)*expf(-u*.55f)/sqrtf(.25f+r);sx+=v*rx/r;sy+=v*ry/r;}
   float cosv=std::max(.0f,-d[2]+ (sx*d[0]+sy*d[1])*-1.f*.9f);float F=.02f+.98f*powf(1-std::min(1.f,cosv),5.f);F=std::min(1.f,F*1.05f); float ox=2*sx*ay_*fo*1.0f+2*(sx*kam[3])*fo*.12f,oy=2*(sx*kam[9]+sy*kam[10])*fo; float mx=ux+ox,my=ph-1-uy; float sg=2*sqrtf(var)*fo; float rc[4]={0,0,0,0},wt=0;for(int k=-4;k<=4;k++){float g=expf(-k*k*.14f),b[4];ornek(Y,mx+(hs(x,y,k)-.5f)*sg*.12f,my-oy+k*sg*.45f,b);for(int j=0;j<3;j++)rc[j]+=b[j]*g;wt+=g;}
   float f=1-expf(-std::max(s-6,0.f)/620.f*3.6f); float mi=pus*std::max(0.f,fbm(X*.035f-t*.10f,YY*.022f+t*.03f,t*.05f)-.42f)*2.4f*std::min(1.f,std::max(0.f,(s-14)/50.f)); f=std::min(1.f,f+mi*.55f);
   const float dp[3]={.012f,.030f,.031f}; for(int j=0;j<3;j++){float w=rc[j]/wt*F*.97f+dp[j]*(1-F)*1.35f;w=w*(1-f)+fc[j]*f;c[j]+=w*(1-c[3]);} }
  // ağaç: yaprak salınımı
  float ax=cx*Ta[0]+pw*.5f+Ta[1]-.5f,ayy=cy*Ta[0]+ph*.5f+Ta[2]-.5f; float yk=std::min(1.f,std::max(0.f,(ph*.60f-ayy)/(ph*.25f))); float q1=gn(ax*.006f,ayy*.006f,t*.55f)-.5f,q2=gn(ax*.03f,ayy*.03f,t*1.5f)-.5f,q3=gn(ax*.03f+9,ayy*.03f,t*1.5f)-.5f; float a[4];ornek(A,ax+sal*(q1*5+q2*3.2f)*(.25f+yk),ayy+sal*q3*2.4f*(.25f+yk),a);for(int j=0;j<3;j++)c[j]=c[j]*(1-a[3])+a[j];
  if(huz>0){float hx=(ux+.5f)/pw*hw-.5f,hy=(uy+.5f)/ph*hh-.5f,b[4];float v[3]={0,0,0};for(int k=0;k<3;k++){ornek(S[k],hx,hy,b);for(int j=0;j<3;j++)v[j]+=b[j]*sw[k];}float m=.72f+.75f*(fbm(ux/pw*7-t*.13f,uy/pw*7+t*.02f,t*.12f)-.25f);float l=v[1]*huz*m;float op=1-expf(-l*.42f);c[0]=c[0]*(1-op)+v[0]*huz*m;c[1]=c[1]*(1-op)+v[1]*huz*m;c[2]=c[2]*(1-op)+v[2]*huz*m;}
  float*O=o+(size_t)(y*W+x)*4;O[0]=c[0];O[1]=c[1];O[2]=c[2];O[3]=1; } }
void disk(const float*in,float*o,int W,int H,float R){ int r=(int)ceilf(R);std::vector<float> P((size_t)(W+1)*H*3); 
 #pragma omp parallel for
 for(int y=0;y<H;y++){double s[3]={0,0,0};for(int k=0;k<3;k++)P[(size_t)y*(W+1)*3+k]=0;for(int x=0;x<W;x++)for(int k=0;k<3;k++){s[k]+=in[((size_t)y*W+x)*4+k];P[((size_t)y*(W+1)+x+1)*3+k]=s[k];}}
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float s[3]={0,0,0},n=0;for(int d=-r;d<=r;d++){int yy=std::min(H-1,std::max(0,y+d));float q=R*R-d*d;if(q<0)continue;int h=(int)sqrtf(q);int a=std::max(0,x-h),b=std::min(W,x+h+1);const float*p=&P[(size_t)yy*(W+1)*3];for(int k=0;k<3;k++)s[k]+=p[b*3+k]-p[a*3+k];n+=b-a;}for(int k=0;k<3;k++)o[((size_t)y*W+x)*4+k]=s[k]/n;o[((size_t)y*W+x)*4+3]=1;} }
void ustune(float*o,int W,int H,const float*im,int w,int h,float sc,float tx,float ty){Img I{im,w,h,4};
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float a[4];ornek(I,(x+.5f-W*.5f)*sc+w*.5f+tx-.5f,(y+.5f-H*.5f)*sc+h*.5f+ty-.5f,a);float*O=o+((size_t)y*W+x)*4;for(int k=0;k<3;k++)O[k]=O[k]*(1-a[3])+a[k];}}
void bitir(const float*in,unsigned char*o,int W,int H,const float*lut,int n,float t,float karar,float vig,float poz){ int w=W/4,h=H/4;std::vector<float>b((size_t)w*h*4),c;
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++)for(int k=0;k<3;k++){float s=0;for(int j=0;j<4;j++)for(int i=0;i<4;i++){s+=std::min(12.f,std::max(0.f,in[((size_t)(y*4+j)*W+x*4+i)*4+k]-.95f));}b[((size_t)y*w+x)*4+k]=s/16;}
 c=b;float R=H/1080.f*9;for(int i=0;i<3;i++){disk(b.data(),c.data(),w,h,R*(1+i*.7f));std::swap(b,c);} Img B{b.data(),w,h,4};int z=(int)(t*60);
 #pragma omp parallel for
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float g[4];ornek(B,(x+.5f)/4-.5f,(y+.5f)/4-.5f,g);float u=(x-W*.5f)/W,v=(y-H*.5f)/W;float vg=1-vig*(u*u+v*v)*2.2f;float l[3];for(int k=0;k<3;k++){float q=(in[((size_t)y*W+x)*4+k]+g[k]*.22f)*vg*poz;l[k]=std::min(1.f,std::max(0.f,(log2f(std::max(q,1e-6f))+10.f)/16.5f))*(n-1.001f);}
  int i=l[0],j=l[1],m=l[2];float f=l[0]-i,e=l[1]-j,d=l[2]-m;for(int k=0;k<3;k++){float s=0;for(int q=0;q<8;q++){int a=q&1,bb=q>>1&1,cc=q>>2;s+=(a?f:1-f)*(bb?e:1-e)*(cc?d:1-d)*lut[(((size_t)(i+a)*n+(j+bb))*n+(m+cc))*3+k];}float gr=(hs(x,y,z*3)+hs(x+1,y,z*3+1)-1)*.016f*(1-.5f*s);s=(s+gr)*karar*255+hs(x,y,z*3+2)-.0f;o[((size_t)y*W+x)*3+k]=(unsigned char)std::min(255.f,std::max(0.f,s));}}}
}
