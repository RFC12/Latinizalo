Texture2D t:register(t0);SamplerState s:register(s0);
cbuffer g:register(b0){float4 G[137];}
cbuffer x:register(b13){float Tm,Solido,Blanco,Arte;float Ui,An,Bot,Jue;float Est,Ma1,Ma2,Ma3;}
struct S{float4 p:SV_Position;float2 u:TEXCOORD0;float4 c:COLOR0;};
float3 calido(float3 c){float m=max(c.r,max(c.g,c.b)),l=dot(c,float3(.3,.55,.15));float k=saturate((c.b-c.r)/max(m,.02)*3.4-.18)*smoothstep(.74,.88,c.b/max(c.g,.01));float3 r=lerp(float3(.085,.045,.03),float3(.80,.58,.25),saturate(l*1.7));r=lerp(r,float3(.98,.91,.72),saturate(l*1.7-.75));return lerp(c*lerp(1,float3(1,.975,.90),saturate(m*2-1)),r,k);}
float3 cal(float3 c){float m=dot(c,float3(.3,.55,.15)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));return Est>2.5?c:lerp(m.xxx,c,1-.34*smoothstep(.25,.9,(mx-mn)/max(mx,.02)));}
float3 verde(float3 c){float m=max(c.r,c.b),k=saturate((c.g-m)/max(c.g,.02)*1.7-.45)*step(Est,2.5);return lerp(c,c.g*float3(.90,.86,.70),k);} /* the bright green of names and routes on the big map */
float4 bl(float4 c){if(Jue>.5)return float4(calido(c.rgb),c.a);float m=max(c.r,max(c.g,c.b));float k=saturate((c.b-c.r)/max(m,.02)*2.6-.25)*Blanco;return float4(verde(lerp(c.rgb,m.xxx,k)),c.a);}
/* upscaling: Catmull-Rom plus a little sharpening, only where a texture is being enlarged */
float4 tn(Texture2D x,float2 u){float2 z;x.GetDimensions(z.x,z.y);float2 g=float2(length(float2(ddx(u.x),ddy(u.x))),length(float2(ddx(u.y),ddy(u.y))))*z;float4 b=x.Sample(s,u);if(max(g.x,g.y)>.95||min(z.x,z.y)<24)return b;
 float2 p=u*z,c=floor(p-.5)+.5,f=p-c;float2 w0=f*(-.5+f*(1-.5*f)),w1=1+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2-1.5*f)),w3=f*f*(-.5+.5*f);float2 w=w1+w2,o=w2/w,t0=(c-1)/z,t1=(c+o)/z,t3=(c+2)/z;
 float4 r=(x.SampleLevel(s,float2(t0.x,t0.y),0)*w0.x+x.SampleLevel(s,float2(t1.x,t0.y),0)*w.x+x.SampleLevel(s,float2(t3.x,t0.y),0)*w3.x)*w0.y+(x.SampleLevel(s,float2(t0.x,t1.y),0)*w0.x+x.SampleLevel(s,t1,0)*w.x+x.SampleLevel(s,float2(t3.x,t1.y),0)*w3.x)*w.y+(x.SampleLevel(s,float2(t0.x,t3.y),0)*w0.x+x.SampleLevel(s,float2(t1.x,t3.y),0)*w.x+x.SampleLevel(s,t3,0)*w3.x)*w3.y;
 float2 e=1/z;float4 l=x.SampleLevel(s,u-float2(e.x,0),0),d=x.SampleLevel(s,u+float2(e.x,0),0),a=x.SampleLevel(s,u-float2(0,e.y),0),v=x.SampleLevel(s,u+float2(0,e.y),0);
 float4 y=float4(.3,.55,.15,.6);float2 gr=float2(dot(d-l,y),dot(v-a,y));float gm=length(gr);if(gm>.02){float2 ta=float2(-gr.y,gr.x)/gm*e;float4 m=(x.SampleLevel(s,u+ta*.8,0)+x.SampleLevel(s,u-ta*.8,0)+x.SampleLevel(s,u+ta*1.6,0)+x.SampleLevel(s,u-ta*1.6,0))*.25;r=lerp(r,r*.45+m*.55,smoothstep(.05,.35,gm));}
 float4 q=(l+d+a+v)*.25,mn=min(min(l,d),min(a,min(v,b))),mx=max(max(l,d),max(a,max(v,b)));return clamp(r+(r-q)*.9,mn-(mx-mn)*.12,mx+(mx-mn)*.12);}

/* small pieces: outlines, glows, icons */
float4 P(S i):SV_Target{float4 r=tn(t,i.u)*i.c;return bl(r*G[128]+G[129]);}
/* tiles: the ones not chosen are see-through in the game; here they are solid and darker, so the picture behind does not get in the way */
float so(float a){return 1-pow(saturate(1-a),Solido>.9?1+5*Solido:1+.9*Solido);} /* gentler in the pause menu: some facets go over the text */
float4 arte(S i){float4 x=tn(t,i.u);{float m=dot(x.rgb,float3(.35,.5,.15)),k=saturate((x.b-x.r)/max(x.b,.03)*2.4-.12)*.92*Blanco;x.rgb=lerp(x.rgb,m*float3(1,.985,.97)*1.05,k);x.rgb=saturate(lerp(x.rgb,x.rgb*x.rgb*(3-2*x.rgb),.35)*1.12);}float4 c=bl(float4(i.c.rgb*G[128].rgb,1));float al=saturate(i.c.a*G[128].a);float3 k=x.rgb*c.rgb+G[129].rgb;return float4(k*lerp(1,lerp(.6,1,smoothstep(.45,1,al)),saturate(Solido)*step(.9,Solido)),saturate(x.a*(al>.004?so(al):al)+G[129].a));}
float4 A(S i):SV_Target{return arte(i);}
float4 pieza(S i){float4 x=tn(t,i.u);float os=1-smoothstep(.06,.2,max(x.r,max(x.g,x.b)));x.a=lerp(x.a,1-pow(saturate(1-x.a),Solido>.9?1+1.6*Solido:1),os);float al=saturate(i.c.a*G[128].a);float3 k=x.rgb*i.c.rgb*G[128].rgb+G[129].rgb;float a=x.a*(al>.004?so(al):al);
 return float4(bl(float4(k,1)).rgb*lerp(1,lerp(.5,1,smoothstep(.45,1,al)),saturate(Solido)),saturate(a+G[129].a));}
float4 Q(S i):SV_Target{return pieza(i);}
/* story tile with its own picture: recognised by its 4:3 shape and size on screen */
Texture2D ar:register(t1);
float4 R(S i):SV_Target{
 float dx=abs(ddx(i.u.x)),dy=abs(ddy(i.u.y));float vm=.75*dy/max(dx,1e-7);float4 j=arte(i);if(vm<.6||vm>1.04||1/max(dx,1e-7)<Ui*.55)return j;
 float2 u=float2(i.u.x,1-i.u.y/min(vm,1));float z=1.05+.025*sin(Tm*.13);float2 q=(u-.5)/z+.5+float2(sin(Tm*.19),sin(Tm*.14+1))*.006;
 float w=smoothstep(.72,.95,q.y);float3 k=tn(ar,saturate(q+w*float2(sin(q.y*70+Tm*1.6)*.0022,sin(q.x*40+Tm*1.3)*.0012))).rgb;
 k*=lerp(.6,1,smoothstep(0,.3,u.y+u.x*.5))*lerp(1,.4,smoothstep(.8,1,u.y));
 float al=saturate(i.c.a*G[128].a);return float4(k*1.12*lerp(.5,1,smoothstep(.45,1,al)),so(al)*step(.01,al));}
/* text: the game's own distance field, with its colour made neutral */
struct Z{float4 p:SV_Position;float2 u:TEXCOORD0;};
float d(float2 u){return 1-t.Sample(s,u).w;}
float sm(float a,float b,float v){float k=saturate((v-a)/(b-a));return k*k*(3-2*k);}
float4 X(Z i):SV_Target{
 float4 a=G[132],b=G[133],c=G[134];if(a.x==-1){float w=t.Sample(s,i.u).w;return bl(float4(1,1,1,w)*G[131]+G[129]);}
 float e=d(i.u),e0=e;float3 k=G[128].rgb;
 if(b.x!=-1){float f=any(b.zw!=0)?d(i.u+b.zw):e;if(f>=b.x)k=lerp(G[128].rgb,G[135].rgb,f<b.y?sm(b.x,b.y,f):1);}
 float al=a.x!=a.y?sm(a.y,a.x,e):(a.y>=e?1:0);float4 r=float4(k,al);
 if(c.x!=-1){if(any(c.zw!=0))e=d(i.u+c.zw);if(c.y>=e){float4 h=float4(G[136].rgb,c.x<e?sm(c.y,c.x,e):1);r=h+al*(r-h);}}
 r=bl(r*G[131]+G[129]);float ma=G[131].a;r.a=saturate(r.a*lerp(1,1.45,smoothstep(.12,.3,ma)*(1-smoothstep(.7,1,ma))));r.rgb*=1.06;return r;}
float4 N(Z i):SV_Target{return float4(0,0,0,1);}

/* glass facets: same shader of the game without vertex colour */
float4 Y(Z i):SV_Target{float4 r=tn(t,i.u);float al=saturate(G[128].a);r=float4(r.rgb*G[128].rgb+G[129].rgb,r.a*al+G[129].a);return bl(r);}
/* ---- controller buttons and pointer, drawn as shapes ---- */
struct B{float4 p:SV_Position;float2 u:TEXCOORD0;float4 c:COLOR0;nointerpolation float n:TEXCOORD1;float2 l:TEXCOORD2;};
static const float4 rc[8]={float4(262,14,277,34),float4(349,14,361,34),float4(303,26,323,43),float4(320,21,335,42),float4(192,14,214,34),float4(214,14,236,34),float4(276,14,294,34),float4(494,0,512,18)};
[maxvertexcount(3)] void O(triangle S v[3],inout TriangleStream<B> o){
 float2 un=min(v[0].u,min(v[1].u,v[2].u)),ux=max(v[0].u,max(v[1].u,v[2].u)),pn=min(v[0].p.xy,min(v[1].p.xy,v[2].p.xy)),px=max(v[0].p.xy,max(v[1].p.xy,v[2].p.xy));
 float n=0;float2 z=float2(.5*(un.x+ux.x)*512,(1-.5*(un.y+ux.y))*1024),w=(ux-un)*float2(512,1024);
 if(max(w.x,w.y)<34)for(int k=0;k<8;k++)if(z.x>rc[k].x&&z.x<rc[k].z&&z.y>rc[k].y&&z.y<rc[k].w)n=k+1;
 float2 c=.5*(pn+px),h=.5*(px-pn);if(n>.5){float q=max(h.y,h.x*An);h=n<4.5?float2(q/An,q)*1.18:float2(q*1.12/An,q*.86);}
 for(int i=0;i<3;i++){B b;float2 l=(v[i].p.xy-pn)/max(px-pn,1e-6)*2-1;b.p=v[i].p;if(n>.5)b.p.xy=c+l*h;b.u=v[i].u;b.c=v[i].c;b.n=n;b.l=float2(l.x,-l.y);o.Append(b);}}
float sg(float2 p,float2 a,float2 b){float2 q=p-a,d=b-a;return length(q-d*saturate(dot(q,d)/dot(d,d)));}
float arc(float2 p,float2 c,float2 r){float2 q=p-c;return q.x>=0?abs(length(q)-r.x):length(float2(q.x,abs(q.y)-r.x));}
float nin(float2 p,float n){ /* Nintendo letters: the same places on the controller, with their own names */
 if(n<1.5)return min(min(sg(p,float2(-.42,-.7),float2(-.42,.7)),min(sg(p,float2(-.42,-.7),float2(.04,-.7)),min(sg(p,float2(-.42,0),float2(.08,0)),sg(p,float2(-.42,.7),float2(.08,.7))))),min(arc(p,float2(.04,-.35),.35),arc(p,float2(.10,.35),.35)));
 if(n<2.5)return min(min(sg(p,float2(-.52,.72),float2(0,-.74)),sg(p,float2(0,-.74),float2(.52,.72))),sg(p,float2(-.32,.24),float2(.32,.24)));
 if(n<3.5)return min(min(sg(p,float2(-.52,-.72),float2(0,.02)),sg(p,float2(.52,-.72),float2(0,.02))),sg(p,float2(0,.02),float2(0,.74)));
 if(n<4.5)return min(sg(p,float2(-.5,-.72),float2(.5,.72)),sg(p,float2(-.5,.72),float2(.5,-.72)));
 p.x*=1.32;float d;bool iz=n<5.5||(n>6.5&&n<7.5);float2 q=p-float2(n>6.5?.56:0,0);
 if(iz)d=min(sg(q,float2(-.38,-.72),float2(-.38,.72)),sg(q,float2(-.38,.72),float2(.36,.72)));
 else d=min(min(sg(q,float2(-.38,-.72),float2(-.38,.72)),sg(q,float2(-.38,-.72),float2(.02,-.72))),min(min(arc(q,float2(.02,-.34),.38),sg(q,float2(-.38,.04),float2(.02,.04))),sg(q,float2(.02,.04),float2(.42,.72))));
 if(n>6.5){q=p+float2(.62,0);d=min(d,min(sg(q,float2(-.38,-.72),float2(.36,-.72)),min(sg(q,float2(.36,-.72),float2(-.38,.72)),sg(q,float2(-.38,.72),float2(.36,.72)))));}
 return d;}
float bo(float2 p,float n){ if(Bot>2.5)return nin(p,n); /* distance to the stroke; p goes from -1 to 1 */
 if(n<1.5)return min(sg(p,float2(-.6,-.6),float2(.6,.6)),sg(p,float2(-.6,.6),float2(.6,-.6)));
 if(n<2.5)return abs(length(p)-.68);
 if(n<3.5){float2 q=abs(p)-.58;return abs(length(max(q,0))+min(max(q.x,q.y),0));}
 if(n<4.5){float2 a=float2(0,-.74),b=float2(.74,.52),c=float2(-.74,.52);return min(sg(p,a,b),min(sg(p,b,c),sg(p,c,a)));}
 p.x*=1.32;float d;bool iz=n<5.5||(n>6.5&&n<7.5);float2 q=p+float2(.62,0);
 if(iz)d=min(sg(q,float2(-.38,-.72),float2(-.38,.72)),sg(q,float2(-.38,.72),float2(.36,.72)));
 else d=min(min(sg(q,float2(-.38,-.72),float2(-.38,.72)),sg(q,float2(-.38,-.72),float2(.02,-.72))),min(min(arc(q,float2(.02,-.34),.38),sg(q,float2(-.38,.04),float2(.02,.04))),sg(q,float2(.02,.04),float2(.42,.72))));
 q=p-float2(.68,0);if(n<6.5)d=min(d,min(sg(q,float2(.06,-.72),float2(.06,.72)),sg(q,float2(.06,-.72),float2(-.24,-.48))));
 else{float2 k=q-float2(0,-.36);float a=k.y<0||k.x>.2?abs(length(k)-.36):9;d=min(d,min(min(a,length(q-float2(-.36,-.36))),min(sg(q,float2(.30,-.16),float2(-.38,.72)),sg(q,float2(-.38,.72),float2(.4,.72)))));}
 return d;}
float cr(float2 p){p=abs(p);if(p.y>p.x)p=p.yx;return max(p.x-1,(p.y-(.16+.40*p.x*p.x))*.8);} /* cross pattee */
float po(float2 p,float2 a,float2 b,float2 c,float2 d){float2 v[4]={a,b,c,d};float m=dot(p-a,p-a),g=1;for(int i=0,j=3;i<4;j=i,i++){float2 e=v[j]-v[i],w=p-v[i],k=w-e*saturate(dot(w,e)/dot(e,e));m=min(m,dot(k,k));bool3 q=bool3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(q)||all(!q))g=-g;}return g*sqrt(m);}
float4 puntero(float2 l,float fade){ /* arrowhead with a templar medallion; units: 64 per side, tip at 2,2 */
 float2 p=(l*.5+.5)*64-2;float e=max(length(fwidth(p))*.7,.02);float a=po(p,float2(0,0),float2(6.5,24),float2(11.6,11.6),float2(24,6.5));float2 q=p-19.6;float d=length(q);
 float fo=min(a-1.1,d-9.2);float3 k=float3(.03,.03,.035);float al=1-smoothstep(-e,e,fo);
 float so=1-smoothstep(0,4.5,min(po(p-float2(1.2,1.8),float2(0,0),float2(6.5,24),float2(11.6,11.6),float2(24,6.5)),length(q-float2(1.2,1.8))-9));
 float me=p.x>p.y?1:.72;k=lerp(k,float3(.96,.95,.93)*me,1-smoothstep(-e,e,a));
 k=lerp(k,lerp(float3(.62,.6,.57),float3(.93,.91,.87),saturate(.6-q.y*.05)),1-smoothstep(-e,e,d-8.1));k=lerp(k,float3(.90,.88,.84),1-smoothstep(-e,e,d-7.1));
 k=lerp(k,lerp(float3(.45,0,.01),float3(.80,.02,.035),saturate(.6-q.y*.06)),1-smoothstep(-e/5.6,e/5.6,cr(q/5.6)));
 return float4(k*al/max(al+(1-al)*so*.5,1e-4),(al+(1-al)*so*.5)*fade);}
float4 E(B i):SV_Target{
 float4 m=i.c*G[128];
 if(i.n<.5){float4 r=tn(t,i.u)*m+G[129];r=bl(r);return r;}
 float d=bo(i.l*(i.n<4.5?1.12:1.1),i.n),e=max(length(fwidth(i.l))*.7,.004),a=1-smoothstep(-e,e,d-(i.n<4.5?.15:.13));float3 k=m.rgb+G[129].rgb;k=bl(float4(k,1)).rgb;
 if(Bot>1.5&&Bot<2.5&&i.n<4.5){float3 q=i.n<1.5?float3(.55,.70,.95):i.n<2.5?float3(.95,.36,.36):i.n<3.5?float3(.90,.55,.80):float3(.28,.80,.66);k=max(k.r,max(k.g,k.b))*q;}
 return float4(k,saturate(a*m.a+G[129].a));}
float4 K(S i):SV_Target{return puntero(float2(i.u.x,1-i.u.y)*2-1,saturate(i.c.a*G[128].a));}
cbuffer cur:register(b12){float4 Cu;}
/* the arrow is drawn where the mouse is right now, not on the 1280x720 grid of the game */
[maxvertexcount(3)] void W(triangle S v[3],inout TriangleStream<S> o){
 float2 a=v[0].p.xy/v[0].p.w,b=v[1].p.xy/v[1].p.w,c=v[2].p.xy/v[2].p.w,n=min(a,min(b,c)),x=max(a,max(b,c));float2 d=Cu.xy-float2(n.x+(x.x-n.x)*.03125,x.y-(x.y-n.y)*.03125);if(Cu.z<.5||abs(d.x)>.03||abs(d.y)>.05)d=0;
 for(int i=0;i<3;i++){S s=v[i];s.p.xy+=d*s.p.w;o.Append(s);}}
/* ---- minimap as an engraved nautical chart: the game gives the place of each pixel inside the circle, always with north up ---- */
Texture2D mA:register(t1);Texture2D mW:register(t2);Texture2D mF:register(t3);SamplerState s1:register(s1);SamplerState s2:register(s2);SamplerState s3:register(s3);
float hz(float2 p){p=frac(p*float2(123.34,456.21));p+=dot(p,p+45.32);return frac(p.x*p.y);}
float nz(float2 p){float2 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(hz(i),hz(i+float2(1,0)),f.x),lerp(hz(i+float2(0,1)),hz(i+1),f.x),f.y);}
float ln(float d,float w,float e){return 1-smoothstep(w-e,w+e,abs(d));}
float punta(float2 p,float an,float r,float w){float c=cos(an),n=sin(an);p=float2(c*p.x+n*p.y,-n*p.x+c*p.y);return max(abs(p.x)/w+(-p.y)/r-1,p.y);} /* long thin star point, up */
float letra(float2 p,int k){ /* N E S W, p from -1 to 1, y down */
 float d;if(k==0)d=min(min(sg(p,float2(-.55,-.8),float2(-.55,.8)),sg(p,float2(.55,-.8),float2(.55,.8))),sg(p,float2(-.55,-.8),float2(.55,.8)));
 else if(k==1)d=min(min(sg(p,float2(-.45,-.8),float2(-.45,.8)),sg(p,float2(-.45,-.8),float2(.5,-.8))),min(sg(p,float2(-.45,0),float2(.3,0)),sg(p,float2(-.45,.8),float2(.5,.8))));
 else if(k==2){float2 a=p-float2(0,-.4),b=p-float2(0,.4);float x=(a.x<.12||a.y<0)?abs(length(a)-.4):9,y=(b.x>-.12||b.y>0)?abs(length(b)-.4):9;d=min(x,y);d=min(d,min(length(p-float2(.36,-.56)),length(p-float2(-.36,.56))));}
 else d=min(min(sg(p,float2(-.8,-.8),float2(-.4,.8)),sg(p,float2(-.4,.8),float2(0,-.3))),min(sg(p,float2(0,-.3),float2(.4,.8)),sg(p,float2(.4,.8),float2(.8,-.8))));return d;}
float mar_(float2 g){return ln(frac((g.y+sin(g.x*40)*.006)*30)-.5,.07,.05)*step(.45,nz(g*18+3));}
/* the whole compass: sea paper, rose and brass ring */
float3 anillo(float3 k,float2 p,float e){float r=length(p);
  float an=atan2(p.x,-p.y);float ri=smoothstep(.815-e,.815+e,r);float re=.5+.5*sin(an*2+1.1);float3 br=lerp(Est>2.5?float3(.30,.20,.09):Est>1.5?float3(.07,.07,.075):float3(.22,.18,.13),Est>2.5?float3(.93,.75,.40):Est>1.5?float3(.34,.34,.36):float3(.74,.66,.50),.35+.45*re)*(.86+.22*nz(float2(an*30,r*60)));
  float bi=1-abs((r-.90)/.085);br*=.72+.42*saturate(bi*1.4);float ma15=ln((frac(an*3.8197+.5)-.5)*.2618*r,.0065,e)*step(.83,r)*step(r,.885),ma5=ln((frac(an*11.459+.5)-.5)*.08727*r,.0035,e)*step(.83,r)*step(r,.86);
  float3 os=Est>2.5?float3(.12,.07,.03):float3(.05,.05,.055),cl=Est>2.5?float3(.98,.86,.56):Est>1.5?float3(.62,.10,.10):float3(.90,.86,.74);br=lerp(br,Est>1.5&&Est<2.5?float3(.72,.70,.66):os,saturate(ma15+ma5*.8));k=lerp(k,br,ri);k=lerp(k,os,saturate(ln(r-.815,.011,e)+ln(r-.985,.02,e)));return lerp(k,cl,ln(r-.966,.005,e)*.8);}
float3 trazo(float3 k,float2 p,float e){float3 ros=Est>2.5?float3(.24,.15,.09):Est>1.5?float3(.50,.48,.45):float3(.17,.17,.18);float st=1;for(int n=0;n<4;n++)st=min(st,punta(p,n*1.5708,.70,.085));float s4=1;for(int n2=0;n2<4;n2++)s4=min(s4,punta(p,.7854+n2*1.5708,.50,.07));
  float dk=((p.x*p.y>0)!=(abs(p.x)>abs(p.y)))?1.:0.;k=lerp(k,ros,(1-smoothstep(-.02,.02,min(st,s4)))*(.16+.16*dk));return lerp(k,ros,ln(length(p)-.42,.004,e)*.35);}
/* the two materials of the map, sea and land, for each look: 1 chart, 2 dark, 3 classic */
float3 agua(float2 g){float pa=nz(g*26)*.5+nz(g*71)*.3+nz(g*190)*.2;float3 k;if(Est>2.5)k=lerp(float3(.80,.70,.51),float3(.93,.86,.69),pa)*float3(.52,.70,.72);else if(Est>1.5)k=float3(.060,.064,.072)*(.90+.22*pa);else k=float3(.235,.275,.315)*(.92+.16*pa);return lerp(k,Est>1.5&&Est<2.5?k*1.55:k*.80,mar_(g)*.5);}
float3 suelo(float2 g,float lu){float pa=nz(g*26)*.5+nz(g*71)*.3+nz(g*190)*.2;float3 k;if(Est>1.5)k=float3(.165,.158,.155)*(.88+.26*pa)*lerp(.86,1.75,saturate(lu*1.5));else k=float3(.545,.515,.460)*(.90+.18*pa)*lerp(.84,1.16,saturate(lu*1.5));return k*(.94+.10*nz(g*120));}
/* wide screens: the game only darkens the top and the bottom of the 16:9 centre, this does the same at both sides */
float lados(float2 p){float x=(p.x-Ui*An*.5)/Ui,y=p.y/Ui;if(Jue>.5||abs(x)<.8889)return 1;float f=y<.11?.31:y<.30?lerp(.31,.95,smoothstep(.10,.27,y)):y<.78?1:lerp(1,.31,smoothstep(.78,.935,y));if(x<0&&y<.26)f=min(f,lerp(.17,1,max(smoothstep(.17,.26,y),smoothstep(.89,1.06,-x))));return f;}
float3 rosa(float2 p,float e,int z){float2 g=p*.5;float pa=nz(g*26)*.5+nz(g*71)*.3+nz(g*190)*.2;float3 m=lerp(float3(.80,.70,.51),float3(.93,.86,.69),pa)*float3(.46,.62,.66);m=Est<2.5?agua(g):lerp(m,m*.72,mar_(g)*.5);return anillo(trazo(m,p,e),p,e);}
/* where the minimap is on screen, as the game places it from the centre of the picture */
float2 mini_(float2 p){return (float2((p.x-Ui*An*.5)/Ui,p.y/Ui)-float2(-.6487,.7893))/.1104;}
float4 M(S i):SV_Target{
 float2 uv=i.u;float4 b=t.Sample(s,uv);float A=0;for(int j=0;j<8;j++){float a=j*.7854;A+=t.Sample(s,uv+float2(cos(a),sin(a))*.0042).a;}A/=8;
 float2 v=float2(uv.x,1-uv.y),q=v*G[130].xy+G[129].xy,p=(q-.5)*2;bool mini=Jue>.5;if(mini){float2 sp=mini_(i.p.xy),dx_=normalize(float2(ddx(uv.x),ddy(uv.x))),dy_=normalize(float2(ddx(uv.y),ddy(uv.y)));p=float2(dot(sp,dx_),-dot(sp,dy_));}float ma=mA.Sample(s1,q).a;float fo=mF.Sample(s3,uv).y;float e=max(length(fwidth(p))*.7,1e-4);
 float r=length(p),x=lerp(1,G[131].x>0?ma:1,1);
 /* paper, sea and land */
 float2 g=uv*G[130].xy;float pa=nz(g*26)*.5+nz(g*71)*.3+nz(g*190)*.2;float3 pap=lerp(float3(.80,.70,.51),float3(.93,.86,.69),pa);
 float wv=ln(frac((g.y+sin(g.x*40)*.006)*30)-.5,.07,.05)*step(.45,nz(g*18+3));float3 mar=pap*float3(.52,.70,.72);mar=lerp(mar,mar*.72,wv*.55);
 float3 col=i.c.rgb*G[128].rgb;float lu=dot(b.rgb,float3(.3,.59,.11));float3 tie=pap*lerp(float3(.86,.84,.62),float3(1.04,1.0,.90),saturate(lu*1.5));tie*=.9+.16*nz(g*120);
 float cos_=1-smoothstep(.10,.42,abs(A-.5));float3 k=lerp(mar,tie,smoothstep(.42,.58,A));k=lerp(k,float3(.20,.12,.07),cos_*.85);k=lerp(k,mar*.80,(1-smoothstep(.02,.30,abs(A-.16)))*.35*(1-smoothstep(.4,.6,A)));
 float ha=ln(frac((p.x+p.y)*22)-.5,.10,.08);k=lerp(k,lerp(k*.62,k*.45,ha),(1-fo)*.75);
 if(Est<2.5){bool osc=Est>1.5;float2 h=mini?p*.5:i.p.xy/Ui*1.6;float3 S1=agua(h),T1=suelo(h,lu);k=lerp(S1,T1,smoothstep(.42,.58,A));float cer=(1-smoothstep(.02,.30,abs(A-.16)))*(1-smoothstep(.4,.6,A));k=lerp(k,S1*(osc?2.1:.78),cer*.45);k=lerp(k,osc?float3(.66,.62,.56):float3(.10,.10,.105),cos_*(osc?.80:.85));
  float nie=smoothstep(.12,.75,1-fo),h2=ln(frac((i.p.x+i.p.y)/Ui*46)-.5,.09,.10);k=lerp(k,k*lerp(.80,.62,h2),nie*(mini?.5:.7));k*=lados(i.p.xy);}
 float al=.96;
 if(mini){
  k=anillo(trazo(k,p,e),p,e);float lt=0;float3 cn=Est>2.5?float3(.62,.05,.05):float3(.50,.07,.07),cp=Est>2.5?float3(.90,.82,.63):Est>1.5?float3(.13,.13,.14):float3(.80,.77,.69);
  float3 kk=k;for(int c=0;c<4;c++){float a=c*1.5708;float2 o=float2(sin(a),-cos(a))*.90;float2 w=p-o;float ca=cos(a),sa=sin(a);w=float2(ca*w.x+sa*w.y,-sa*w.x+ca*w.y);float di=length(w);lt=max(lt,1-smoothstep(.098-e,.098+e,di));k=lerp(k,c==0?cn:cp,1-smoothstep(.088-e,.088+e,di));k=lerp(k,float3(.12,.07,.03),ln(di-.088,.010,e));float l=letra(w/.047,c)*.047;k=lerp(k,c==0||(Est>1.5&&Est<2.5)?float3(.95,.92,.86):float3(.12,.10,.09),1-smoothstep(.0075-e,.0075+e,l));}
  al=1-smoothstep(1-e,1+e,r);}
 else al=1;
 return float4(k,al*G[132].x*(mini?1:Est>2.5?.96:1));}

/* ---- gameplay HUD: coloured icons, brass and leather in place of the blue ---- */
static const float3 PA[14]={float3(1,1,1),float3(1,.80,.31),float3(.97,.88,.66),float3(.90,.15,.12),float3(.84,.58,.35),float3(.80,.87,.94),float3(.52,.82,.36),float3(.42,.79,.95),float3(1,.57,.18),float3(.96,.93,.84),float3(.93,.48,.29),float3(.27,.065,.055),float3(1,.80,.31),float3(.96,.93,.84)};
Texture2D<float> cI:register(t1);
float4 H(S i):SV_Target{float4 x=tn(t,i.u);x=float4(saturate(x.rgb),saturate(x.a));int k=(int)round(cI.Load(int3(int2(float2(i.u.x,1-i.u.y)*256),0))*255);float mx=max(x.r,max(x.g,x.b)),mn=min(x.r,min(x.g,x.b)),l=dot(x.rgb,float3(.3,.59,.11));float3 v=i.c.rgb*G[128].rgb;float vs=(max(v.r,max(v.g,v.b))-min(v.r,min(v.g,v.b)))/max(max(v.r,max(v.g,v.b)),.02);
 float g=k>=12?1:1-smoothstep(.18,.34,(mx-mn)/max(mx,.05));if(k>0&&k<14&&vs<.25){float3 a=k==11?lerp(PA[11],float3(.95,.77,.42),l):lerp(float3(.09,.05,.035),PA[k]*lerp(1.06,.94,frac(i.u.y*16)),smoothstep(.05,.95,l));x.rgb=lerp(x.rgb,a,g);}
 if(Jue>.5&&k==0)v=calido(v);return float4(Jue>.5||k>0?cal(x.rgb*v+G[129].rgb):x.rgb*v+G[129].rgb,x.a*i.c.a*G[128].a+G[129].a);}
/* health: crimson for the hull and Shay, gold for the crew */
float3 barra(float3 c,float2 p){float2 q=float2((p.x-Ui*An*.5)/Ui,p.y/Ui);float en=step(-.74,q.x)*step(q.x,-.36)*step(.085,q.y)*step(q.y,.146)*smoothstep(.45,.7,min(c.r,min(c.g,c.b)));bool h=q.y<.1215;float s=saturate((q.y-(h?.097:.124))/.012);float3 a=h?lerp(float3(.90,.13,.10),float3(.56,.02,.04),s):lerp(float3(1,.86,.45),float3(.80,.53,.17),s);return lerp(c,cal(a),en);}
float4 J(S i):SV_Target{float4 r=tn(t,i.u)*i.c*G[128]+G[129];return float4(barra(calido(r.rgb),i.p.xy),r.a);}
float4 C(Z i):SV_Target{float4 r=t.Sample(s,i.u)*G[128]+G[129];float mr=length(mini_(i.p.xy));if(Jue>.5&&mr<1.25){r.a*=(1-smoothstep(.79,.82,mr))*.55;return r;}return float4(barra(calido(r.rgb),i.p.xy),r.a);}
/* minimap sheet: the glass disc becomes the compass, the ship and the arrow keep their shape */
float4 D(S i):SV_Target{float2 a=float2(i.u.x,1-i.u.y)*256;if((a.x>17&&a.x<133.5&&a.y<118)||(a.y>118&&a.x<208))return 0;float4 x=tn(t,i.u)*i.c*G[128]+G[129];float mr=length(mini_(i.p.xy));if(a.x<228&&mr<1.25)x.a*=(1-smoothstep(.79,.82,mr))*.7;return float4(x.rgb*(a.x>228?float3(1,.93,.74):1),x.a);}
/* the sheet of frames, weapons and faces: only a shape, the colour comes from the game */
float4 L(S i):SV_Target{float w;t.GetDimensions(w,w);float a=saturate(tn(t,i.u).a);float3 v=saturate(i.c.rgb*G[128].rgb+G[129].rgb);float2 px=i.u*512;int k=(int)round(cI.Load(int3(int2(i.u*256),0))*255);float mx=max(v.r,max(v.g,v.b)),mn=min(v.r,min(v.g,v.b));float3 c;
 if(px.y>480&&px.x<240&&px.y<512){c=barra(v,i.p.xy);c=lerp(calido(v),c,any(c!=v));}
 else if(k>0&&k<14&&(mx-mn)/max(mx,.02)<.45&&mx>.4)c=cal(PA[k]*mx*lerp(.86,1.1,saturate(a*a)));
 else{c=barra(v,i.p.xy);c=lerp(calido(v),c,any(c!=v));}
 return float4(c,a*i.c.a*G[128].a+G[129].a);}
float4 I(S i):SV_Target{if(length(mini_(i.p.xy))<1.25&&Jue>.5)return 0;float a=t.Sample(s,i.u).g;return float4(barra(calido(saturate(i.c.rgb*G[128].rgb+G[129].rgb)),i.p.xy),a*i.c.a*G[128].a+G[129].a);}
