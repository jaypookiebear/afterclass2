/* shared by every page: small helpers, the event list, the motion switch and the crosshair */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const rng=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.codePointAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
let pref=null;try{const u=new URLSearchParams(location.search).get('motion');if(u)localStorage.setItem('motion',u);pref=localStorage.getItem('motion')}catch{}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=calm&&pref!=='on';
const $=s=>document.querySelector(s),root=document.documentElement,mb=$('#motion');
if(calm){mb.hidden=false;mb.textContent=still?'Turn motion on':'Motion off';mb.onclick=()=>{try{localStorage.setItem('motion',still?'on':'off')}catch{}const q=new URLSearchParams(location.search);q.delete('motion');location.href=location.pathname+(q.size?'?'+q:'')}}
if(still)root.classList.add('still');

const now=Date.now(),H1=36e5,D1=24*H1,demo=!EVENTS.length&&EXAMPLES;
const eve=(d,h,l)=>{const t=new Date(now+d*D1);t.setHours(h,0,0,0);return{s:+t,e:+t+l*H1}};
const raw=demo?[{name:'Gully Cricket Cup',type:'tournament',s:eve(-1,16,1).s,e:eve(2,18,1).e,place:'Example ground'},{name:'Film Night',type:'other',...eve(5,17,3),place:'Example rooftop'},{name:'Neon Friday',type:'party',...eve(12,18,3),place:'Example venue'},{name:'Futsal Knockouts',type:'tournament',...eve(19,16,3),place:'Example turf'},{name:'Open Mic',type:'other',...eve(-9,18,3),place:'Example hall'},{name:'Retro Party',type:'party',...eve(-21,17,3),place:'Example venue'},{name:'Chess Finals',type:'tournament',...eve(-34,16,4),place:'Example library'}]
 :EVENTS.map(e=>{const s=+new Date(e.start.replace(' ','T'));return{...e,s,e:e.end?+new Date(e.end.replace(' ','T')):s+3*H1}}).filter(e=>!isNaN(e.s)&&!isNaN(e.e));
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';'),day=(t,o)=>new Date(t).toLocaleDateString('en-IN',o),lng={weekday:'short',day:'numeric',month:'short'},time=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
const mid=t=>new Date(t).setHours(0,0,0,0),until=t=>{const d=Math.round((mid(t)-mid(now))/D1);return d<1?'Today':d===1?'Tomorrow':`In ${d} days`},ok=e=>e.link&&/^https?:/.test(e.link),none=t=>`<p>${t}</p>`;
const art=t=>'<svg viewBox="-100 -100 200 200" aria-hidden="true">'+(t==='party'?Array.from({length:9},(_,i)=>`<circle r="${10+i*11}"/>`).join(''):t==='tournament'?'<path d="M-98-70H98V70H-98ZM0-70V70M-98-34H-58V34H-98M98-34H58V34H98"/><circle r="26"/>':[0,1,2,3].map(i=>`<path d="M0-96V96" transform="rotate(${i*45})"/>`).join('')+'<circle r="60"/>')+'</svg>';
for(const e of raw)e.id=(e.name+'-'+new Date(e.s).toLocaleDateString('en-CA')).toLowerCase().replace(/[^a-z0-9]+/g,'-');
const upcoming=raw.filter(e=>e.s>now).sort((a,b)=>a.s-b.s);

{/* ---- crosshair, with a light trail and stray asterisks ---- */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 const el=$('#aim'),cv=$('#trail'),g=cv.getContext('2d');let pt=[],sp=[],run=0,last=0,x=0,y=0,v=0,acc=0;const LIFE=420;root.classList.add('cross');
 const fit=()=>{const d=Math.min(devicePixelRatio||1,1.5);cv.width=innerWidth*d;cv.height=innerHeight*d;g.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);
 const wake=()=>{if(!run){run=1;last=performance.now();requestAnimationFrame(tick)}},star=(X,Y,p)=>{const a=Math.random()*6.28;sp.length<160&&sp.push({x:X,y:Y,a:Math.cos(a)*p,b:Math.sin(a)*p,s:4+Math.random()*7,r:a,t:0,l:450+Math.random()*500})};
 addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const d=Math.hypot(e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY;el.style.opacity=1;el.style.transform=`translate(${x}px,${y}px)`;const t=e.target.closest?.('a,button,#star,label,input,select'),n=performance.now();el.classList.toggle('on',!!t);el.classList.toggle('shoot',e.target.id==='goal');for(const c of e.getCoalescedEvents?.()||[])pt.push({x:c.clientX,y:c.clientY,t:n});pt.push({x,y,t:n});v=Math.min(1,v+d/160);acc+=d;if(acc>70){acc=0;if(!still)star(x,y,.05)}wake()},{passive:true});
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;x=e.clientX;y=e.clientY;el.classList.add('down');for(let i=0;i<(still?4:14);i++)star(x,y,.12+Math.random()*.25);wake()});addEventListener('pointerup',()=>el.classList.remove('down'));root.addEventListener('pointerleave',()=>{el.style.opacity=0;pt=[]});
 function tick(t){run=0;const dt=Math.min(t-last,40);last=t;const n=performance.now();g.clearRect(0,0,innerWidth,innerHeight);pt=pt.filter(p=>n-p.t<LIFE);v*=Math.exp(-dt*.006);el.style.setProperty('--v',v.toFixed(3));g.lineCap='round';
  for(const [w,c,o] of [[20,'#A31621',.2],[9,'#E0304A',.5],[2.6,'#FFF1E6',.95]]){g.strokeStyle=c;for(let i=1;i<pt.length;i++){const k=1-(n-pt[i].t)/LIFE;if(k<=0)continue;g.globalAlpha=o*k;g.lineWidth=w*k;g.beginPath();g.moveTo(pt[i-1].x,pt[i-1].y);g.lineTo(pt[i].x,pt[i].y);g.stroke()}}
  sp=sp.filter(s=>(s.t+=dt)<s.l);for(const s of sp){s.x+=s.a*dt;s.y+=s.b*dt;s.r+=dt*.004;const k=1-s.t/s.l;g.globalAlpha=k;g.strokeStyle='#FF7683';g.lineWidth=2.4;g.beginPath();for(let i=0;i<3;i++){const a=s.r+i*1.0472;g.moveTo(s.x-Math.cos(a)*s.s,s.y-Math.sin(a)*s.s);g.lineTo(s.x+Math.cos(a)*s.s,s.y+Math.sin(a)*s.s)}g.stroke()}g.globalAlpha=1;if(pt.length||sp.length||v>.01)wake()}}}
