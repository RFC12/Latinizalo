Texture2D t:register(t0);SamplerState s:register(s0);
cbuffer g:register(b0){float4 G[137];}
cbuffer x:register(b13){float Tm,Solido,Blanco,Arte;float Ui,An,Bot,Jue;}
struct S{float4 p:SV_Position;float2 u:TEXCOORD0;float4 c:COLOR0;};
float4 bl(float4 c){float m=max(c.r,max(c.g,c.b));float k=saturate((c.b-c.r)/max(m,.02)*2.6-.25)*Blanco;return float4(lerp(c.rgb,m.xxx,k),c.a);}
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
float bo(float2 p,float n){ /* distance to the stroke; p goes from -1 to 1 */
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
 if(i.n<.5){float4 r=tn(t,i.u)*m+G[129];if(Jue<.5)r=bl(r);return r;}
 float d=bo(i.l*(i.n<4.5?1.12:1.1),i.n),e=max(length(fwidth(i.l))*.7,.004),a=1-smoothstep(-e,e,d-(i.n<4.5?.15:.13));float3 k=m.rgb+G[129].rgb;if(Jue<.5)k=bl(float4(k,1)).rgb;
 if(Bot>1.5&&i.n<4.5){float3 q=i.n<1.5?float3(.55,.70,.95):i.n<2.5?float3(.95,.36,.36):i.n<3.5?float3(.90,.55,.80):float3(.28,.80,.66);k=max(k.r,max(k.g,k.b))*q;}
 return float4(k,saturate(a*m.a+G[129].a));}
float4 K(S i):SV_Target{return puntero(float2(i.u.x,1-i.u.y)*2-1,saturate(i.c.a*G[128].a));}
cbuffer cur:register(b12){float4 Cu;}
/* the arrow is drawn where the mouse is right now, not on the 1280x720 grid of the game */
[maxvertexcount(3)] void W(triangle S v[3],inout TriangleStream<S> o){
 float2 a=v[0].p.xy/v[0].p.w,b=v[1].p.xy/v[1].p.w,c=v[2].p.xy/v[2].p.w,n=min(a,min(b,c)),x=max(a,max(b,c));float2 d=Cu.xy-float2(n.x+(x.x-n.x)*.03125,x.y-(x.y-n.y)*.03125);if(Cu.z<.5||abs(d.x)>.03||abs(d.y)>.05)d=0;
 for(int i=0;i<3;i++){S s=v[i];s.p.xy+=d*s.p.w;o.Append(s);}}
