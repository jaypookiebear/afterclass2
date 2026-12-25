/* the 3D asterisk: drag to spin, click to change shape */
{const box=document.querySelector('#star');
const FS=`precision highp float;uniform vec2 R;uniform vec4 A,B;uniform vec3 C,Q;uniform vec2 D;
float rc(vec2 q,float a,float b,float h){float k=clamp((a-b)/h,-.98,.98),s=sqrt(1.-k*k),e=dot(q,vec2(-k,s));
 if(e<0.)return length(q)-a;if(e>s*h)return length(q-vec2(0,h))-b;return dot(q,vec2(s,k))-a;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float map(vec3 p){p.z/=D.x;float l=length(p.xy),w=A.w*l,cs=cos(w),sn=sin(w);p.xy=mat2(cs,-sn,sn,cs)*p.xy;float d=9.;
 for(int i=0;i<3;i++){float g=float(i)*1.0471976;vec2 u=vec2(sin(g),cos(g)),v=vec2(sin(g+.5235988),cos(g+.5235988));
  d=sm(d,rc(vec2(length(vec2(dot(p.xy,vec2(u.y,-u.x)),p.z)),abs(dot(p.xy,u))),A.y,A.z,A.x),B.w);
  d=sm(d,rc(vec2(length(vec2(dot(p.xy,vec2(v.y,-v.x)),p.z)),abs(dot(p.xy,v))),A.y*.7,B.y,B.x),B.w);}
 d=sm(d,rc(vec2(l,abs(p.z)),A.y,mix(.1,A.z,smoothstep(.3,.9,B.z)),B.z),B.w);
 return (d+D.y*sin(l*46.))*D.x*.82;}
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x)*mat3(c.y,0,-s.y,0,1,0,s.y,0,c.y)*mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1);}
float bx(vec3 r,vec2 c,vec2 h,float f){vec2 q=h-abs(r.xy-c);return smoothstep(0.,f,q.x)*smoothstep(0.,f,q.y)*step(-.2,r.z);}
vec3 env(vec3 r){vec3 e=mix(vec3(.05,.005,.012),vec3(.5,.07,.11),smoothstep(-.9,.9,r.y));
 e+=vec3(1.5,1.42,1.36)*bx(r,vec2(-.42,.62),vec2(.3,.17),.07);e+=vec3(1.3,.4,.46)*bx(r,vec2(.8,.05),vec2(.09,.55),.06);
 e+=vec3(.9,.84,.8)*bx(r,vec2(.3,.8),vec2(.2,.05),.04);e+=vec3(.8,.12,.18)*smoothstep(-.55,-.95,r.y);return e;}
void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;mat3 m=rot(Q);vec3 o=vec3(0,0,5.)*m,r=normalize(vec3(uv*.36,-1.))*m;
 float b=dot(o,r),h=b*b-dot(o,o)+2.9;if(h<0.){gl_FragColor=vec4(0);return;}h=sqrt(h);
 float t=-b-h,e=-b+h,px=.72/R.y,cov=0.,near=1e3;vec3 p,pn;
 for(int i=0;i<72;i++){p=o+r*t;float d=map(p),w=d/(t*px);if(w<near){near=w;pn=p;}if(d<.0012){cov=1.;break;}t+=d;if(t>e)break;}
 if(cov<.5)cov=clamp(1.-near*.9,0.,1.)*.9;if(cov<=.01){gl_FragColor=vec4(0);return;}p=pn;
 vec2 k=vec2(1,-1)*.003;vec3 n=normalize(k.xyy*map(p+k.xyy)+k.yyx*map(p+k.yyx)+k.yxy*map(p+k.yxy)+k.xxx*map(p+k.xxx));
 float ao=clamp(map(p+n*.2)/(.2*D.x*.82),0.,1.);n=m*n;vec3 v=m*r,f=reflect(v,n);
 float df=.5+.5*dot(n,normalize(vec3(-.5,.8,.6))),fr=pow(1.-clamp(-dot(n,v),0.,1.),4.);
 vec3 col=C*mix(.22,1.05,df*df)*mix(.4,1.,ao);col+=env(f)*mix(C*.5+.16,vec3(.9),fr)*mix(.35,1.,ao);
 col=mix(col,1.-exp(-col*1.5),.45);gl_FragColor=vec4(clamp(col,0.,1.)*cov,cov);}`;
const M=[{a:[.98,.2,.33,0],b:[.2,.1,.2,.12],d:[1,0],c:[.62,.04,.08]},{a:[1.36,.3,.03,0],b:[.85,.02,.3,.1],d:[.6,0],c:[.95,.9,.85]},{a:[1,.17,.32,1.05],b:[.2,.1,.2,.1],d:[.8,0],c:[.42,.03,.06]},{a:[.92,.1,.27,0],b:[.12,.1,.92,.09],d:[1,0],c:[.12,.015,.025]}];
let gl,U={},cv=document.createElement('canvas'),n=0,cur=structuredClone(M[0]),rx=-.35,ry=.5,rz=.2,vx=0,vy=0,run=0,vis=false,last=0,drag=null,px=0,slow=16;
try{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});const P=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);gl.attachShader(P,h)}
 gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const u of 'RABCQD')U[u]=gl.getUniformLocation(P,u);box.append(cv)
}catch(e){console.warn('3D off:',e);gl=null;box.innerHTML='<svg viewBox="-70 -70 140 140"><path d="M0-45V45M-39-22.5 39 22.5M-39 22.5 39-22.5" stroke="#A31621" stroke-width="24"/></svg>'}
const size=()=>{px=Math.round(Math.min(box.clientWidth*Math.min(devicePixelRatio||1,2),660));cv.width=cv.height=px;gl&&gl.viewport(0,0,px,px);wake()};
function draw(t){run=0;const dt=Math.min(t-last,50)||16;last=t;let d=0;for(const k of 'abdc')cur[k]=cur[k].map((v,i)=>{const e=M[n][k][i]-v;d+=Math.abs(e);return v+e*(1-Math.exp(-dt*.007))});if(!drag){rx+=vx*dt;ry+=vy*dt;vx*=Math.exp(-dt*.002);vy*=Math.exp(-dt*.002);if(!still)rz+=dt*.00022}
 gl.uniform2f(U.R,px,px);gl.uniform4fv(U.A,cur.a);gl.uniform4fv(U.B,cur.b);gl.uniform3fv(U.C,cur.c);gl.uniform3f(U.Q,rx,ry,rz);gl.uniform2fv(U.D,cur.d);gl.drawArrays(gl.TRIANGLES,0,3);
 slow=mix(slow,dt,.05);if(slow>30&&px>420&&!still){px=Math.round(px*.75);cv.width=cv.height=px;gl.viewport(0,0,px,px);slow=16}if(vis&&(!still||d>.01||drag||Math.abs(vx)+Math.abs(vy)>.00005))wake()}
const wake=()=>{if(gl&&!run){run=1;requestAnimationFrame(draw)}},next=()=>{n=(n+1)%M.length;wake()};
box.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0,t:performance.now()};box.setPointerCapture(e.pointerId);wake()});
box.addEventListener('pointermove',e=>{if(!drag)return;const x=(e.clientX-drag.x)*.008,y=(e.clientY-drag.y)*.008,d=Math.max(performance.now()-drag.t,8);rx+=y;ry+=x;vx=y/d;vy=x/d;drag.m+=Math.abs(x)+Math.abs(y);drag.x=e.clientX;drag.y=e.clientY;drag.t=performance.now()});
box.addEventListener('pointerup',()=>{if(drag&&drag.m<.05)next();drag=null;wake()});box.addEventListener('pointercancel',()=>drag=null);box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}});
size();addEventListener('resize',size);new IntersectionObserver(e=>{vis=e[0].isIntersecting;wake()}).observe(box)}
