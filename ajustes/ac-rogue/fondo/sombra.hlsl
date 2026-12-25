Texture2D t:register(t0);Texture2D es:register(t1);Texture2D br:register(t2);SamplerState s:register(s0);cbuffer c:register(b0){float T,A,I,H;float Luz,Mov,Nieve,Niebla;float Tela,Foco,Gam,Rojo;float Pau,Sin,Com,z1;}
struct S{float4 p:SV_Position;float2 u:TEXCOORD0;};
S V(uint i:SV_VertexID){S o;o.u=float2((i<<1)&2,i&2);o.p=float4(o.u*float2(2,-2)+float2(-1,1),0,1);return o;}
float h1(float2 p){p=frac(p*float2(123.34,456.21));p+=dot(p,p+45.32);return frac(p.x*p.y);}
float2 h2(float2 p){float n=h1(p);return float2(n,h1(p+n+7.1));}
float no(float2 p){float2 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(h1(i),h1(i+float2(1,0)),f.x),lerp(h1(i+float2(0,1)),h1(i+1),f.x),f.y);}
float fb(float2 p){float v=0,a=.5;for(int i=0;i<5;i++){v+=a*no(p);p=mul(float2x2(1.6,1.2,-1.2,1.6),p)+3.7;a*=.5;}return v;}
float2 cu(float2 u){float r=A/I;return r>1?float2(u.x,u.y/r+Foco*(1-1/r)):float2((u.x-.5)*r+.5,u.y);}
float copos(float2 u,float e,float v,float b,float n){float2 q=float2(u.x*A,u.y)*e;q.x+=T*v*.55+sin(T*.35+n)*.35;q.y-=T*v;float2 i=floor(q),f=frac(q)-.5;float2 r=h2(i+n*17.3);if(r.x<.45)return 0;float2 o=(r-.5)*.62;o.x+=sin(T*(.6+r.y)+r.x*40)*.09;float2 d=f-o;d=float2(d.x*.89+d.y*.45,d.y*.89-d.x*.45);d.y*=.55;float g=(.035+.05*r.y)*(1+b);return smoothstep(g,g*(.25-.2*b),length(d))*(.45+.55*r.y);}
float3 tela(float2 u){ /* no picture: crimson sailcloth and smoke, all drawn here */
 float2 v=float2((u.x-.5)*A,u.y);float d=fb(v*float2(.9,.7)+float2(T*.012,2))-.5;float x=v.x*(1+.12*v.y)+d*.55+sin(v.y*2.2+T*.21)*.035*Mov;
 float p=.5+.5*sin(x*8.3+sin(x*3.1+T*.13)*1.4+T*.17*Mov);float r=.5+.5*sin(x*21+d*9);float f=pow(p,1.7)*.8+r*.2;float hi=fb(float2(v.x*60,v.y*3))*.1+fb(float2(v.x*3,v.y*70))*.06;
 float3 c=lerp(float3(.022,.002,.004),float3(.56,.022,.034),f*(.78+hi*1.8));c+=float3(.5,.10,.09)*pow(p,9)*.18;
 float m=1-smoothstep(.30,.95,abs(v.x)*1.05/A*1.9);float h=fb(float2(v.x*1.6-T*.03,v.y*2+T*.01));float3 g=float3(.17,.175,.185)*(.35+h);c=lerp(g,c,saturate(m+.12));
 return c*lerp(1.15,.55,smoothstep(.2,1.05,u.y));}
float4 F(S i):SV_Target{
 if(z1>.5){ /* behind the big map: only sea, the same as in the chart */ float2 g=i.p.xy/H*1.6;float pa=no(g*26)*.5+no(g*71)*.3+no(g*190)*.2;bool os=z1>1.5;float3 k=os?float3(.060,.064,.072)*(.90+.22*pa):float3(.235,.275,.315)*(.92+.16*pa);float wa=(1-smoothstep(.02,.12,abs(frac((g.y+sin(g.x*40)*.006)*30)-.5)))*step(.45,no(g*18+3));k=lerp(k,k*(os?1.55:.8),wa*.5);
  float ha=1-smoothstep(-.01,.19,abs(frac((i.p.x+i.p.y)/H*46)-.5));k*=lerp(.86,.73,ha);float y=i.p.y/H,x=abs((i.p.x-H*A*.5)/H);if(x>.8889)k*=y<.11?.31:y<.30?lerp(.31,.95,smoothstep(.10,.27,y)):y<.78?1:lerp(1,.31,smoothstep(.78,.935,y));return float4(k,1);}
 float2 u=i.u,m=float2(sin(T*.23),sin(T*.17+1.3))*Mov;float zo=1.045+.02*sin(T*.11)*Mov;float2 q=(cu(u)-.5)/zo+.5;
 float bo=smoothstep(.30,.47,abs(q.x-.5));float cen=1-smoothstep(.0,.26,length((q-float2(.5,.42))*float2(1.25,.55)));
 q+=m*float2(.0045,.003)*(1-2.6*bo-1.1*cen);
 float3 b=t.SampleLevel(s,q,2).rgb;float ro=saturate((b.r-max(b.g,b.b))*3.2);float ve=ro*smoothstep(.09,.17,abs(q.x-.5))*(1-bo)*smoothstep(.13,.3,q.y);
 q+=float2(sin(q.y*21+T*1.5+q.x*9)*.0024,sin(q.x*17+T*1.15)*.0016)*ve*Tela*Mov;
 float3 k=t.Sample(s,q).rgb;if(Sin>0)k=tela(u);if(Pau>0){float3 y=0;for(int j=0;j<8;j++){float w=j*.7854;y+=t.SampleLevel(s,q+float2(cos(w),sin(w))*float2(.0065,.011),3.2).rgb;}k=lerp(k,y/8,.9*Pau);k=lerp(k,k*float3(1.45,.8,.8),Pau*saturate((k.r-max(k.g,k.b))*4));}if(Com>0){float3 y=0;for(int j2=0;j2<12;j2++){float w=j2*.5236,ra2=(j2&1)?1:.55;y+=t.SampleLevel(s,q+float2(cos(w),sin(w))*float2(.017,.030)*ra2,4.4).rgb;}if(Sin>0)y=k*12;y/=12;float ro4=saturate((y.r-max(y.g,y.b))*4);float g4=dot(y,float3(.3,.59,.11));y=lerp(float3(.045,.055,.07)+g4*float3(.17,.185,.21),float3(.30,.018,.026)*(.35+1.1*y.r),ro4);k=lerp(k,y,Com);}
 k*=1+ve*.16*sin(q.x*19-T*1.6+q.y*7)*Tela;
 float re=dot(k,float3(.3,.59,.11));float fo=(1-ro)*smoothstep(.35,.75,re)*(1-cen);
 float n=fb(float2(u.x*A*1.5-T*.05,u.y*2.2+T*.012)),n2=fb(float2(u.x*A*2.6+T*.075,u.y*3.4-n));float ni=smoothstep(.35,.95,n*.65+n2*.5)*(smoothstep(.35,1.05,u.y)*.75+fo*.35);
 k=lerp(k,float3(.74,.79,.84)*(1-.72*Com),ni*.55*Niebla);k+=ve*float3(.10,.006,.004)*(.5+.5*sin(T*.7));
 float c=copos(u,16,.9,.0,1)*.35+copos(u,10,1.05,.0,2)*.5+copos(u,6,1.1,.25,3)*.6+copos(u,3.2,1.2,.9,4)*.42;k+=c*Nieve*(1-.55*Com)*float3(.92,.96,1);
 float ra=pow(saturate(1-length((u-float2(.5,-.12))*float2(A*.42,1))),2);k+=ra*.22*(.75+.25*sin(T*.4+n*6))*(1-.75*Com)*float3(.95,.97,1);
 float2 w=u-.5;k*=1-dot(w,w)*float(.95);k*=lerp(.78,1,smoothstep(.0,.55,u.x));k=saturate(k*lerp(Luz,1,Com)*(1-.36*Pau));k=pow(k,Gam);
 if(Rojo>0){float3 e=es.Sample(s,u).rgb;float l=max(e.r,max(e.g,e.b));float3 g=br.Sample(s,u).rgb;float hg=max(g.r,max(g.g,g.b));float pu=.88+.12*sin(T*1.3);
  float al=smoothstep(.02,.16,l)*Rojo;float so=1-smoothstep(.1,.62,length((u-.5)*float2(A*.62,1)));k*=1-.62*so*Rojo;
  float3 ro3=lerp(float3(.16,.004,.008),float3(.86,.03,.035),smoothstep(.05,.7,l));ro3+=float3(1,.42,.3)*pow(saturate(l),6)*.35;k=lerp(k,ro3*pu,al);k+=hg*float3(.75,.03,.03)*1.6*pu*Rojo;}
k+=(h1(u*H+frac(T))-.5)/200;return float4(k,1);}
