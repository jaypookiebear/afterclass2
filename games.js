/* Game rules and physics only, no drawing. Units: the court is 20 wide, you are on the left (x<0), the floor is y=0. */
const RULES={badminton:{g:11,net:2.7,r:.22,reach:1.6,hand:2.7,jump:7.4,apex:5.6,fast:24,aiFast:19,ai:5.2,touches:1,far:1.02,attack:.55,slip:.2,me:10.5,tempo:.06},volleyball:{g:12,net:3.9,r:.5,reach:1.45,hand:3.2,jump:8.4,apex:6.2,fast:20,aiFast:18,ai:6.7,touches:3,far:1.35,attack:.85,slip:.05,me:10,tempo:.05}};
function makeRally(kind,rand=Math.random){const K=RULES[kind],R=(a,b)=>a+rand()*(b-a);
 const s={kind,K,ball:{x:5.5,y:3,vx:0,vy:0},me:{x:-5.5,y:0,vy:0,want:-5.5,cool:0,swing:0,face:1},ai:{x:5.5,y:0,vy:0,want:5.5,cool:0,swing:0,face:-1,err:0,lag:0},pts:[0,0],state:'ready',t:0,side:1,touch:0,msg:'',hits:0};
 /* a high ball that always clears the net */
 const lob=(b,to,apex)=>{for(let a=Math.max(apex,b.y+.6);a<16;a+=.4){const vy=Math.sqrt(2*K.g*(a-b.y)),t=vy/K.g+Math.sqrt(2*a/K.g),vx=(to-b.x)/t;if(b.x*to<0){const n=-b.x/vx,h=b.y+vy*n-K.g*n*n/2;if(h<K.net+K.r+.35)continue}b.vx=vx;b.vy=vy;return}};
 /* a flat, fast one. Slows itself down until it fits over the net */
 const smash=(b,to,v)=>{for(let t=Math.abs(to-b.x)/v;t<1.6;t+=.04){const vx=(to-b.x)/t,vy=(-b.y+K.g*t*t/2)/t,n=-b.x/vx,h=b.y+vy*n-K.g*n*n/2;if(h>K.net+K.r+.12){b.vx=vx;b.vy=vy;return true}}lob(b,to,b.y+1);return false};
 s.land=()=>{const b=s.ball,h=K.r;return b.x+b.vx*(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*K.g*(b.y-h))))/K.g};
 const at=(h)=>{const b=s.ball,d=b.vy*b.vy+2*K.g*(b.y-h);return d<0?b.x:b.x+b.vx*(b.vy+Math.sqrt(d))/K.g};
 s.jump=()=>{const m=s.me;if(s.state==='ready'||s.state==='over'){if(s.state==='over')s.pts=[0,0];s.state='serve';s.t=.7;s.side=1;s.msg='';return}if(m.y===0){m.vy=K.jump;m.swing=1}};
 const serve=()=>{const p=s.side>0?s.ai:s.me,b=s.ball;b.x=p.x;b.y=K.hand;p.swing=1;s.touch=0;s.hits=0;s.state='play';lob(b,s.side>0?R(-7.5,-3.5):R(3.5,7.5),K.apex);(s.side>0?s.ai:s.me).cool=.5;s.ai.err=R(-.5,.5)};
 const contact=(p,foe,dir)=>{const b=s.ball,air=p.y>.35,mine=dir>0;if(p.cool>0||b.x*dir>.25)return;const hx=p.x+dir*.3,hy=K.hand+p.y,cy=air?hy:clampN(b.y,.5,hy),d=Math.hypot(b.x-hx,(b.y-cy)*.8);if(d>(mine?K.reach+(air?.6:0):K.far))return;if(!air&&b.vy>0)return;
  p.cool=.32;p.swing=1;s.hits++;if(s.last!==dir){s.last=dir;s.touch=0}s.touch++;if(b.x*dir>-.3)b.x=-.3*dir;
  if(air){/* aim for the open floor */const to=foe.x*dir>5?dir*R(1.6,3.2):dir*R(7.8,9.2);s.power=smash(b,mine?to:to*.92,mine?K.fast:K.aiFast)?1:0}
  else if(s.touch<K.touches)lob(b,-dir*R(1.7,2.8),K.apex);else lob(b,dir*R(3,8.8),K.apex);if(mine){/* the other side is human too: reacts late, tires, sometimes misjudges */s.ai.mood=rand();s.ai.lag=R(.16,.3)+(air?.16:0);const slip=rand()<K.slip+Math.min(.3,s.hits*.03)+(air?.3:0);s.ai.err=slip?(rand()<.5?-1:1)*R(1.5,2.3):R(-.5,.5)}};
 const move=(p,dt,sp)=>{p.x+=clampN(p.want-p.x,-sp*dt,sp*dt);p.y+=p.vy*dt;p.vy-=21*dt;if(p.y<=0){p.y=0;p.vy=0}p.cool-=dt;p.swing=Math.max(0,p.swing-dt*3.2)};
 s.step=dt=>{if(s.state==='play')dt*=1+Math.min(.45,s.hits*K.tempo);const {me,ai,ball:b}=s;me.want=clampN(me.want,-9.4,-.9);move(me,dt,K.me);s.power=(s.power||0)*Math.exp(-dt*3);
  if(s.state==='play'){const mine=b.vx>0||(b.x>0&&s.last===-1);const tx=at(K.hand);ai.lag-=dt;if(ai.lag>0){}else if(b.x+b.vx*.01>0||tx>0){ai.want=clampN(tx+.45+ai.err,.9,9.4)}else ai.want=5.4;
   move(ai,dt,K.ai+Math.min(1.2,s.hits*.06));if(ai.y===0&&ai.cool<=0&&b.x>.3&&b.x<6.5&&Math.abs(b.x-ai.x)<1.3&&b.vy<0&&b.y>4.1&&b.y<5.6&&ai.mood<K.attack&&(kind==='badminton'||(s.touch>=1&&s.last===-1)))ai.vy=K.jump;
   b.vy-=K.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;contact(me,ai,1);contact(ai,me,-1);
   if(b.y<=K.r){b.y=K.r;const lost=b.x<0;const w=lost?1:0;s.pts[w]++;s.side=lost?1:-1;s.msg=lost?['Their point','So close','Theirs'][s.pts[1]%3]:s.power>.15?['Smashed it!','Untouchable!'][s.pts[0]%2]:['Your point!','Lovely','They missed it'][s.pts[0]%3];b.vx*=.4;b.vy=2.4;s.t=1.1;s.state=s.pts[w]>=3?'over':'point';if(s.state==='over')s.msg=lost?`They win ${s.pts[1]}-${s.pts[0]}. Click for a rematch`:`You win ${s.pts[0]}-${s.pts[1]}! Click to play again`}}
  else{ai.want=5.5;move(ai,dt,6);if(s.state==='point'||s.state==='over'){b.vy-=K.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<K.r){b.y=K.r;b.vy=Math.abs(b.vy)>1?-b.vy*.45:0;b.vx*=.7}if(s.state==='point'&&(s.t-=dt)<0){s.state='serve';s.t=.75;s.msg=''}}
   else{const q=s.side>0?ai:me;b.x=q.x+.5*q.face;b.y=K.hand-.5;b.vx=b.vy=0;if(s.state==='serve'&&(s.t-=dt)<0)serve()}}};
 return s}
const clampN=(v,a,b)=>Math.min(b,Math.max(a,v));
/* basketball: a real ball, a real rim. The rim is two points and the board is a wall */
function makeHoops(rand=Math.random){const G=15,r=.46,s={state:'aim',ball:{},hoop:{},n:0,made:0,msg:'',net:0,t:0,from:{x:-6.6,y:3.3},rimW:.92};
 const place=()=>{s.hoop={x:clampN([3.6,5.2,1.8,6.2,4.4][s.n%5]+(rand()-.5)*1.2,1,6.6),y:[5,5.4,5.8,4.8,6.1][s.n%5]};s.ball={x:s.from.x,y:s.from.y,vx:0,vy:0,a:0};s.state='aim';s.hit=0;s.scored=false;s.t=0};
 s.reset=()=>{s.n=s.made=0;s.msg='';place()};s.G=G;s.r=r;
 s.shoot=(vx,vy)=>{if(s.state!=='aim')return;const v=Math.hypot(vx,vy);if(v<4)return;const m=Math.min(1,19/v);s.ball.vx=vx*m;s.ball.vy=vy*m;s.state='fly';s.t=0;s.msg=''};
 const bounce=(px,py,e)=>{const b=s.ball,dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy);if(d>=r||d===0)return;const nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x=px+nx*r;b.y=py+ny*r;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;s.hit++}};
 s.step=dt=>{s.net*=Math.exp(-dt*5);if(s.state==='fly'){const b=s.ball,h=s.hoop,q=dt/4;for(let i=0;i<4;i++){const py=b.y;b.vy-=G*q;b.x+=b.vx*q;b.y+=b.vy*q;b.a+=b.vx*q*.6;bounce(h.x-s.rimW,h.y,.5);bounce(h.x+s.rimW,h.y,.5);const bx=h.x+s.rimW+.42;bounce(bx,clampN(b.y,h.y-.35,h.y+2.6),.55);
    if(!s.scored&&py>=h.y&&b.y<h.y&&Math.abs(b.x-h.x)<s.rimW){s.scored=true;s.net=1;s.made++;s.msg=s.hit?['Off the glass!','Rattled in!'][s.made%2]:['Swish!','Nothing but net!'][s.made%2]}
    if(s.scored&&b.y<h.y&&b.y>h.y-1.3){b.vx*=.93;b.x+=(h.x-b.x)*.05}
    if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)*.62;b.vx*=.8;s.floor=(s.floor||0)+1}}
   s.t+=dt;if((s.floor>=1&&s.t>.9)||s.t>4.5||Math.abs(b.x)>13){if(!s.done){s.done=1;s.n++;if(!s.scored)s.msg=s.hit?['Off the rim','So close'][s.n%2]:'Airball';s.wait=.65;s.state='rest'}}}
  else if(s.state==='rest'){const b=s.ball;b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)*.6;b.vx*=.8}if((s.wait-=dt)<0){s.done=s.floor=0;if(s.n>=5){s.state='over';s.msg=`${s.made} out of 5. Click to go again`}else place()}}};
 place();return s}
if(typeof module!=='undefined')module.exports={makeRally,makeHoops,RULES};
