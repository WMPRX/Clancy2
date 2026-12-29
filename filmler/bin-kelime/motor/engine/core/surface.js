// Material detail: every surface gets its own pattern AND relief (knit, denim, hair, wood, brick, asphalt...).
// Patterns are computed in object space in metres, so they are sharp in a close-up, never swim, and follow the skin.
// Each layer fades out before its period gets smaller than ~3 pixels (FD), so nothing shimmers in the distance.
export const MATS = { none: 0, plain: 1, skin: 2, knit: 3, denim: 4, cotton: 5, hair: 6, leather: 7, wood: 8, metal: 9, carpaint: 10, glass: 11, stone: 12, asphalt: 13, lane: 14, facade: 15, wall: 16, floor: 17, ceiling: 18, weave: 19, ceramic: 20, leaf: 21, foliage: 22, paper: 23, gold: 24, crowd: 25, lacquer: 26, clay: 27, roof: 28 };
export const SURF_VERT = '';
export const SURF_HEAD = /* glsl */`
uniform float uDetail,uAxis,uVar; uniform vec3 uWall;
#define FD(L) (1.-smoothstep(.18,.36,px/(L)))
vec2 tp(vec3 p,vec3 n){vec3 a=abs(n); return a.y>a.x&&a.y>a.z?p.xz:(a.x>a.z?p.zy:p.xy);}
vec2 dots(vec2 u,float s){ u=mat2(.921,.389,-.389,.921)*u; u.x+=.37*sin(floor(u.y)*2.4+s)*2.; u+=(texture(uFbm,vec3(u*.045,s*.13)).r-.5)*2.2; // turned, staggered and warped: no visible grid
 vec2 g=floor(u),f=fract(u); float r=h13(vec3(g,s)); return vec2(length(f-(.22+.56*vec2(fract(r*17.3),fract(r*91.7)))),r);}
#define CR(v) (abs(v)*px/max(length(vec2(dFdx(v),dFdy(v))),1e-4)) // distance in metres to a noise contour: cracks keep one width
float ln(float d,float w,float px){float W=max(w,px*.75); return (1.-smoothstep(max(0.,min(W*.55,W-px*.6)),W+px*.35,d))*sqrt(w/W);} // a line that thins to a faint trace instead of flickering
float stitch(vec2 u,out float g){ // one knitted V per cell
  float fx=fract(u.x)-.5, s=fract(u.y+abs(fx)*1.15); float a=1.-pow(abs(2.*s-1.),2.2), b=1.-pow(abs(fx)*2.,5.); g=a*b; return g*(.75+.25*cos(fx*6.283)); }
float woodH(vec3 p,float px,inout vec3 base){ // grain runs along uAxis
  vec3 q=uAxis<.5?p.xyz:(uAxis<1.5?p.yxz:p.zxy); float w=fbm(vec3(q.x*1.6,q.yz*7.)+uId*.37), g=fbm(vec3(q.x*3.,q.yz*70.)+w*5.+uId), r=abs(fract((q.y+q.z)*13.+w*4.6)-.5)*2.;
  float ring=smoothstep(.55,.98,r)*(.5+.5*g), fine=smoothstep(.52,.72,fbm(vec3(q.x*9.,q.yz*230.)+uId))*FD(.006);
  base*=1.-.30*ring-.20*fine+.18*(w-.5); base=mix(base,base*vec3(1.10,.96,.80),smoothstep(.45,.7,w)*.6); return -ring*.0012-fine*.0008; }
void surf(vec3 p,vec3 n,vec3 V,float px,float mk,inout vec3 base,inout float glo,inout float H,inout vec3 add){
  float k=uDetail; vec3 b0=base;
#if MAT==1
  float a=fbm(p*vec3(9.,26.,9.)+uId), s=fbm(p*vec3(60.,190.,60.)+uId); vec2 d=dots(tp(p,n)*38.,uId);
  base*=1.+.16*(a-.5)+.20*(s-.5)*FD(.012); base*=1.-.16*step(d.x,.10*step(.72,d.y))*FD(.012); H=(s-.5)*.0010*FD(.012)+(a-.5)*.002;
#elif MAT==2
  float a=fbm(p*17.+uId*.1), s=fbm(p*120.), f=fbm(p*330.)*FD(.0045)+.5*(1.-FD(.0045)); vec2 d=dots(tp(p,n)*62.,3.);
  float st=fbm(p*vec3(26.,90.,26.)+4.); base*=mix(vec3(1.),vec3(1.035,.955,.925),smoothstep(.40,.68,a)*.8); base*=1.+.075*(st-.5)+.05*(s-.5)+.05*(f-.5); base*=1.-vec3(.06,.12,.14)*(1.-smoothstep(.08,.13,d.x))*step(.86,d.y)*FD(.010); H=(f-.5)*.00012+(s-.5)*.00022+(st-.5)*.00025;
#elif MAT==3
  float g1,g2,W=.0125,R=.0108; vec3 w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; float rib=(1.-smoothstep(.640,.652,p.y))*step(abs(p.x),.215);
  float s1=stitch(vec2(p.x/W,p.y/R),g1), s2=stitch(vec2(p.z/W,p.y/R),g2); float s=mix(s1,s2,w.x/(w.x+w.z+.001)), rb=.5+.5*cos(mix(p.x,p.z,step(.5,w.x))*6.283/.017); s=mix(s,rb,rib);
  float fz=fbm(p*vec3(90.,60.,90.)), a=fbm(p*11.), fd=FD(.0125); vec3 cot=b0*(1.+.10*(fbm(p*vec3(300.,40.,300.))-.5)*FD(.006)+.08*(a-.5));
  vec3 kn=b0*(1.+.18*(a-.5)+.16*(fz-.5)); kn*=mix(1.,.66+.50*s,fd*.95); kn=mix(kn,kn*vec3(1.08,1.05,.86),smoothstep(.5,.7,a)*.5);
  base=mix(cot,kn,mk); H=mix((a-.5)*.004,s*.0034*fd+(a-.5)*.006,mk);
#elif MAT==4
  vec2 u=abs(n.x)>.7?p.zy:p.xy; float tw=.5+.5*sin((u.x+u.y*1.0)*6.283/.0105), sl=fbm(vec3(u.x*260.,u.y*22.,1.)), a=fbm(p*9.+2.), wr=fbm(vec3(u.x*9.,u.y*26.,4.)); float isp=step(base.r*1.05,base.b); // only the trousers in a merged mesh
  base*=1.+.24*(sl-.5)*FD(.006)+.20*(a-.5)-.12*(tw-.5)*FD(.0074); base+=isp*vec3(.12,.13,.13)*smoothstep(.50,.66,a)*.7; float sm=min(abs(abs(p.x)-.158),1.); base*=1.-.30*ln(sm,.004,px); H=tw*.0004*FD(.0074)+(wr-.5)*.010;
#elif MAT==5
  vec2 u=abs(n.x)>.7?p.zy:p.xy; float wv=(.5+.5*sin(u.x*6.283/.0056))*(.5+.5*sin(u.y*6.283/.0056)), a=fbm(p*10.+uId), wr=fbm(vec3(u.x*11.,u.y*24.,uId)); base*=1.+.16*(a-.5)-.14*wv*FD(.0056)+.03+.10*(wr-.5); H=wv*.0010*FD(.0056)+(wr-.5)*.010;
#elif MAT==6
  float an=atan(p.x,p.z+.02), rr=length(p.xz)+.03, el=p.y*3.; float a=fbm(vec3(cos(an)*9.,sin(an)*9.,el*1.1)), s=fbm(vec3(cos(an)*34.,sin(an)*34.,el*1.6+a*2.)), f=fbm(vec3(cos(an)*96.,sin(an)*96.,el*2.4+a*3.));
  float st=smoothstep(.34,.66,s); base*=.70+.50*st+.44*(f-.5)*FD(.006); float band=exp(-pow((n.y-.62+(a-.5)*.5)*4.2,2.)); base=mix(base,base*1.35+vec3(.07,.045,.02),band*smoothstep(.45,.62,f*.5+s*.5)*.85); H=st*.0042+(f-.5)*.0022*FD(.006);
#elif MAT==7
  if(uVar>.5){ // garment leather: smooth, soft creases and sheen; painted parts (shirt, zip, chain) keep a plain cloth look
   float a=fbm(p*11.+uId), g=fbm(p*190.)*FD(.008)+.5*(1.-FD(.008)), wr=fbm(vec3(p.x*13.,p.y*30.,p.z*13.)+uId), sh=smoothstep(.56,.72,wr);
   base*=mix(1.+.10*(a-.5)+.07*(wr-.5),1.+.22*(a-.5)+.14*(g-.5)+.30*sh,mk); H=mix((wr-.5)*.006,(wr-.5)*.012+(g-.5)*.0005,mk); glo=mix(0.,max(glo,.16),mk); } else {
  vec2 u=tp(p,n); float c=fbm(p*150.)*FD(.010), a=fbm(p*14.+uId), cr=abs(fbm(vec3(u*70.,uId))-.5); base*=1.+.18*(a-.5)+.16*(c-.5*FD(.010))-.16*(1.-smoothstep(.0,.04,cr))*FD(.02); H=(c-.5)*.0012-(1.-smoothstep(0.,.05,cr))*.0010*FD(.02); glo=max(glo,.10); }
#elif MAT==8
  H=woodH(p,px,base);
#elif MAT==9
  vec3 q=uAxis<.5?p.xyz:(uAxis<1.5?p.yxz:p.zxy); float s=fbm(vec3(q.x*5.,q.yz*210.)+uId), a=fbm(p*7.+uId); vec2 u=tp(p,n), d=dots(u*17.,uId); base*=1.+.18*(s-.5)*FD(.006)+.18*(a-.5); base*=1.-.30*step(d.x,.07*step(.70,d.y))*FD(.025); float sc=ln(CR(fbm(vec3(u*vec2(3.,16.),uId))-.62),.0022,px)*step(.52,a); base+=.13*sc; H=(s-.5)*.0006*FD(.006); glo=max(glo,.16);
#elif MAT==10 || MAT==11
  vec3 r=reflect(-V,normalize(vN)); float w=fbm(vWsafe*1.3+vec3(0.,uTime*0.,0.)), hz=r.y+(w-.5)*.16; vec3 sk=mix(vec3(.96,.93,.86),vec3(.66,.80,.90),smoothstep(.10,.75,hz)); float sky=smoothstep(.015,.05,hz), bld=smoothstep(.16,.20,hz+.10*sin(floor(atan(r.x,r.z)*9.)*2.4));
  float fr=.20+.60*pow(1.-max(dot(normalize(vN),V),0.),2.5);
  #if MAT==10
   float fl=h13(floor(p*420.)); base*=1.+.12*(fbm(p*5.+uId)-.5)+.14*(fl-.5)*FD(.0045); float dirt=smoothstep(.62,.36,p.y)*fbm(p*14.); base=mix(base,vec3(.50,.45,.42),dirt*.34); add=(sk*bld*.80-vec3(.10,.09,.05)*(1.-sky))*fr*(1.-dirt); glo=max(glo,.30);
   float pn=min(min(abs(p.x+.28),abs(p.x-.92)),abs(p.x+1.38)); base*=1.-.55*ln(pn,.007,px)*step(p.y,.89)*step(.4,p.y)*step(.5,abs(n.z)); base+=vec3(.5)*step(abs(p.x+.10),.075)*step(abs(p.y-.76),.012)*step(.5,abs(n.z));
  #else
   float st=smoothstep(.02,.0,abs(fract((p.x+p.y*.7)*1.1+.2)-.5)-.10)*.5+smoothstep(.01,.0,abs(fract((p.x+p.y*.7)*1.1+.45)-.5)-.03)*.5; base*=.78+.34*smoothstep(-.2,.4,p.y-.9); add=sk*bld*fr*.9+st*.13; glo=max(glo,.25);
  #endif
#elif MAT==12
  vec2 u=tp(p,n), g=(u+vec2(1.8,0.))/.9; vec2 c=floor(g), f=abs(fract(g)-.5); float r=h13(vec3(c,5.)), ed=(.5-max(f.x,f.y))*.9+(fbm(vec3(u*22.,1.))-.5)*.008; float gr=ln(ed,.013,px), a=fbm(vec3(u*1.6,r*9.)), m=fbm(vec3(u*12.,r*5.)), s=fbm(vec3(u*85.,2.)); vec2 d=dots(u*46.,1.), d2=dots(u*19.,2.);
  base*=.93+.11*r; base*=mix(vec3(1.),vec3(.97,.94,1.02),step(.6,fract(r*7.))); base*=1.+.18*(a-.5)+.16*(m-.5)+.20*(s-.5)*FD(.026); base*=1.-.24*step(d.x,.20*step(.62,d.y))*FD(.022); base*=1.+.10*step(d2.x,.12*step(.75,d2.y))*FD(.05);
  float ck=ln(CR(fbm(vec3(u*1.9,r*31.))-.5),.0050,px)*step(.86,r); base*=1.-.42*ck; float gum=dots(u*1.7,8.).x; base*=1.-.16*step(gum,.045)*FD(.06); base=mix(base,base*vec3(.50,.46,.50),gr); base*=1.+.10*(smoothstep(.030,.016,ed)-gr)*FD(.03); H=-gr*.006-ck*.003+(s-.5)*.0020*FD(.026)+(m-.5)*.003;
#elif MAT==13 || MAT==14
  vec2 u=tp(p,n); float a=fbm(vec3(u*.55,1.)), m=fbm(vec3(u*6.,2.)), s=fbm(vec3(u*70.,3.)); vec2 d=dots(u*44.,1.), d2=dots(u*27.,2.); float ag=step(d.x,.26*step(.35,d.y))*FD(.024), a2=step(d2.x,.22*step(.60,d2.y))*FD(.038), ck=ln(CR(fbm(vec3(u*.8,7.))-.5),.0085,px)*smoothstep(.56,.62,a), pt=step(.80,h13(vec3(floor(u*vec2(.45,.28)),4.)));
  #if MAT==13
   base*=1.+.22*(a-.5)+.14*(m-.5)+.24*(s-.5)*FD(.03); base*=mix(1.,.86,pt); base*=1.-.24*ag+.24*a2; base*=1.-.50*ck;
  #else
   float wear=smoothstep(.56,.66,fbm(vec3(u*vec2(3.2,1.1),9.))*.65+s*.35); base*=1.+.16*(a-.5)+.14*(m-.5)+.16*(s-.5)*FD(.03)-.13*ag+.12*a2; base=mix(base,vec3(.47,.50,.52),wear*.55); base*=1.-.40*ck;
  #endif
  H=(s-.5)*.0030*FD(.03)+ag*.0016-ck*.004;
#elif MAT==15
  float wm=smoothstep(.9985,.9995,dot(normalize(base+.001),normalize(uWall)))*smoothstep(.50,.62,length(base)/length(uWall)); // wall only: windows, sills and awnings keep their own paint
  vec2 u=tp(p,n); float a=fbm(vec3(u*vec2(.9,.35),uId)), m=fbm(vec3(u*7.,uId)), s=fbm(vec3(u*60.,uId)), dr=fbm(vec3(u.x*2.6,u.y*.5,uId+3.)); vec3 q=base*(1.+.16*(a-.5)+.14*(m-.5)); float h=0.;
  if(uVar>.5&&uVar<1.5){ vec2 b=u/vec2(.29,.105); float row=floor(b.y); b.x+=.5*mod(row,2.); vec2 c=vec2(floor(b.x),row), f=abs(fract(b)-.5); float r=h13(vec3(c,uId)), e=min((.5-f.x)*.29,(.5-f.y)*.105), mo=ln(e,.011,px*.8)*FD(.16); vec3 bq=q*(.86+.26*r)*mix(vec3(1.),vec3(1.05,.96,.92),step(.7,fract(r*13.))); q=mix(q,bq,FD(.16)); q=mix(q,uWall*1.22+.05,mo*.72); q*=1.+.22*(s-.5)*FD(.03); h=-mo*.006+(s-.5)*.002*FD(.03); }
  else { q*=1.+.22*(s-.5)*FD(.03); float ck=ln(CR(fbm(vec3(u*1.1,uId))-.5),.008,px)*step(.58,a); q*=1.-.32*ck; h=(s-.5)*.003*FD(.03)+(m-.5)*.006; }
  q*=1.-.09*smoothstep(.56,.74,dr); base=mix(base*(1.+.07*(m-.5)),q,wm); H=h*wm;
#elif MAT==16
  vec2 u=tp(p,n); float s=fbm(vec3(u*vec2(75.,60.),1.)), m=fbm(vec3(u*vec2(15.,5.),2.)), a=fbm(vec3(u*1.5,3.)), sc=ln(CR(fbm(vec3(u*vec2(2.4,9.),6.))-.60),.0030,px)*smoothstep(.55,.62,a); base*=1.+.11*(a-.5)+.11*(m-.5)+.11*(s-.5)*FD(.028); base*=1.-.08*sc; H=(s-.5)*.0017*FD(.028);
#elif MAT==17
  vec2 u=tp(p,n), g=u/.62; float r=h13(vec3(floor(g),2.)); vec2 f=abs(fract(g)-.5); float ed=(.5-max(f.x,f.y))*.62, gr=ln(ed,.006,px); vec2 d=dots(u*31.+7.,1.), d2=dots(u*52.,2.), d3=dots(u*21.,3.); float a=fbm(vec3(u*1.3,1.)), m=fbm(vec3(u*17.,1.));
  base*=.955+.07*r+.12*(a-.5)+.08*(m-.5); float c1=step(d.x,.15+.13*fract(d.y*7.))*step(.40,d.y)*FD(.032), c2=step(d2.x,.18)*step(.45,d2.y)*FD(.020), c3=step(d3.x,.20)*step(.66,d3.y)*FD(.05); base=mix(base,base*(d.y>.72?vec3(.66,.58,.56):vec3(.72,.78,.80)),c1*.80); base*=1.-.20*c2; base=mix(base,vec3(.97,.95,.92),c3*.6); base*=1.-.42*gr; H=-gr*.002;
  float sc=ln(CR(fbm(vec3(u*vec2(4.,1.4),8.))-.62),.0035,px)*step(.5,a); base*=1.-.12*sc; add=vec3(.055,.052,.045)*smoothstep(.40,.62,a)*pow(1.-max(dot(n,V),0.)*.6,2.);
#elif MAT==18
  vec2 u=tp(p,n), g=u/.6; vec2 f=abs(fract(g)-.5); float ed=(.5-max(f.x,f.y))*.6, gr=ln(ed,.012,px), r=h13(vec3(floor(g),2.)); vec2 d=dots(u*34.,1.); base*=.965+.06*r+.10*(fbm(vec3(u*9.,1.))-.5); base*=1.-.26*step(d.x,.17)*step(.3,d.y)*FD(.03); base=mix(base,base*1.12+.03,gr*.8); base*=1.-.30*ln(abs(ed-.016),.004,px); H=gr*.003;
#elif MAT==19
  vec2 u=tp(p,n)/.0105; vec2 c=floor(u), f=fract(u)-.5; float o=mod(c.x+c.y,2.), th=o>.5?cos(f.x*3.14)*(.7+.3*cos(f.y*6.28)):cos(f.y*3.14)*(.7+.3*cos(f.x*6.28)), a=fbm(p*8.+uId), r=h13(vec3(c,1.)), fd=FD(.0105); base*=1.+.18*(a-.5)+fd*(.36*(th-.62)+.18*(r-.5)); H=th*.0018*fd+(a-.5)*.006;
#elif MAT==20
  float a=fbm(p*30.+uId), s=fbm(p*vec3(40.,400.,40.)); vec2 d=dots(tp(p,n)*150.,2.); base*=1.+.10*(a-.5)+.10*(s-.5)*FD(.004); base*=1.-.22*step(d.x,.16)*step(.8,d.y)*FD(.005); glo=max(glo,.34); H=(s-.5)*.0004*FD(.004);
#elif MAT==21
  float x=p.x*10., y=p.y*10.; float mid=ln(abs(x)*.07,.0036,px), v=abs(fract(y*3.6-abs(x)*1.6)-.5)*.055, vn=ln(v,.0032,px)*step(abs(x),.93); float a=fbm(vec3(p.xy*40.,uId)), s=fbm(vec3(p.xy*190.,uId)); base*=1.+.22*(a-.5)+.16*(s-.5)*FD(.010); base=mix(base,base*1.42+vec3(.05,.06,.0),max(mid,vn*.62)); base*=.86+.26*(y*.5+.5); H=-max(mid,vn*.6)*.0022; glo=max(glo,.10);
#elif MAT==22
  vec2 u=tp(p,n)*8.5; float h=0.; vec3 c=base; for(int i=0;i<3;i++){ vec2 q=u*(1.+float(i)*.33)+float(i)*3.7; vec2 g=floor(q), f=fract(q)-.5; float r=h13(vec3(g,float(i)+uId)); float an=r*6.283; f=mat2(cos(an),-sin(an),sin(an),cos(an))*(f-.16*(vec2(fract(r*17.),fract(r*37.))-.5)); float lf=length(vec2(f.x*2.2,f.y))-.36*(1.-.5*abs(f.y)); float in_=smoothstep(.03,-.03,lf)*FD(.10); c=mix(c,base*(.62+.80*fract(r*7.7))*(1.-.35*ln(abs(f.x)*.1,.004,px)),in_*.82); h=mix(h,.3+.7*fract(r*5.),in_);} base=c; H=h*.016;
#elif MAT==23
  vec2 u=tp(p,n); float s=fbm(vec3(u*vec2(90.,260.),uId)), a=fbm(p*13.+uId), co=.5+.5*sin(u.x*6.283/.014); base*=1.+.16*(a-.5)+.18*(s-.5)*FD(.006)-uVar*.10*co*FD(.014); H=(s-.5)*.0006*FD(.006);
#elif MAT==24
  float r=length(p.xy), an=atan(p.y,p.x), s=fbm(vec3(p.xy*vec2(70.,420.),2.)), a=fbm(p*60.); vec2 d=dots(vec2(an*7.64+.5,r*160.),1.); base*=1.+.22*(a-.5)+.22*(s-.5)*FD(.004); if(r>.075) base*=1.+.16*(fbm(p*vec3(9.,9.,9.)+3.)-.5); float bd=step(abs(r-.0565),.0024)*step(.28,abs(fract(an*7.64)-.5)*2.); base=mix(base,base*1.22+.04,bd*FD(.005)*step(.5,abs(n.z))); if(abs(n.z)<.5&&r<.075&&r>.055&&abs(p.z)<.014&&dot(n.xy,p.xy/r)>.85) base*=.72+.45*step(.5,fract(an*19.1)); vec3 hv=normalize(V+uSun); add=vec3(1.,.86,.48)*.20*smoothstep(.55,.95,sin((p.x+p.y)*(r<.075?38.:5.)+dot(V.xy,vec2(9.))))*step(.5,abs(n.z)); H=bd*.0012+(s-.5)*.0003; glo=max(glo,.45);
#elif MAT==25
  float a=fbm(p*14.+vWsafe.x*0.), s=fbm(p*vec3(120.,50.,120.)); float str=step(.5,fract(p.y*11.))*step(.5,p.y)*step(p.y,1.05); vec2 u=abs(n.x)>.7?p.zy:p.xy; float wv=(.5+.5*sin(u.x*6.283/.013))*(.5+.5*sin(u.y*6.283/.013))*FD(.013); base*=1.+.20*(a-.5)+.08*(s-.5)*FD(.016)-.14*wv+.03; base*=1.-.13*ln(abs(p.x),.006,px)*step(.55,p.y)*step(p.y,1.02)*step(0.,p.z); base*=1.-.20*ln(abs(p.y-.64),.010,px); H=wv*.0012+(a-.5)*.007;
#elif MAT==26
  H=woodH(p,px,base)*.3; vec3 r=reflect(-V,normalize(vN)); float w=fbm(p*2.+4.), b=smoothstep(.10,.16,r.y+(w-.5)*.2)*smoothstep(.62,.50,r.y+(w-.5)*.2); add=vec3(.95,.86,.82)*b*.12; base*=1.-.10*dots(tp(p,n)*19.,2.).x*0.; glo=max(glo,.32);
#elif MAT==27
  float a=fbm(p*12.+uId), s=fbm(p*vec3(22.,240.,22.)), g=fbm(p*160.); base*=1.+.22*(a-.5)+.16*(s-.5)*FD(.008)+.18*(g-.5)*FD(.012); base=mix(base,vec3(.93,.88,.80),smoothstep(.60,.72,a)*.30); H=(s-.5)*.0014*FD(.008)+(g-.5)*.001*FD(.012);
#elif MAT==28
  vec2 u=tp(p,n); float row=floor(u.y/.22), r=h13(vec3(floor(u.x/.30+.5*mod(row,2.)),row,uId)), e=fract(u.y/.22); base*=.84+.30*r; base*=1.-.35*smoothstep(.16,.0,e)*FD(.2); base*=1.+.2*(fbm(vec3(u*30.,1.))-.5); H=(1.-e)*.02*FD(.2);
#endif
  base=mix(b0,base,min(k,1.)); H*=k; add*=k;
}`;
export const SURF_MAIN = /* glsl */`
  float glo=uGloss, H=0.; vec3 addc=vec3(0.), Nb=N;
  #if MAT>0
  { vec3 V0=normalize(cameraPosition-vW), dx=dFdx(vO), dy=dFdy(vO); float px=max(length(dx),length(dy)); surf(vO,normalize(vNO),V0,px,mk,base,glo,H,addc);
    vec3 sx=dFdx(vW), sy=dFdy(vW), r1=cross(sy,N), r2=cross(N,sx); float det=dot(sx,r1); vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2); float gl=length(g), mx=abs(det)*.85; if(gl>mx) g*=mx/gl; Nb=normalize(abs(det)*N-g+1e-12); }
  #endif
`;
