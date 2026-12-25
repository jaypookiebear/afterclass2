{$('#demo').hidden=!demo;
if(!matchMedia('(hover:hover)').matches)$('#hint').textContent='Tap the city for a power surge.';
let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-ly)>6){$('nav').classList.toggle('up',y>ly&&y>80);ly=y}},{passive:true});
const foot=$('.foot');for(const [n,v] of Object.entries(LINKS))if(v){const a=document.createElement('a');a.textContent=n;a.href=n==='Email'&&!v.startsWith('mailto:')?'mailto:'+v:v;foot.insertBefore(a,foot.lastElementChild)}

/* ---- events ---- */
const on=raw.filter(e=>e.s<=now&&e.e>now),up=raw.filter(e=>e.s>now).sort((a,b)=>a.s-b.s),old=raw.filter(e=>e.e<=now).sort((a,b)=>b.s-a.s);
$('#ongoing').innerHTML=on.map(e=>`<article class="live">${art(e.type)}<div><h4>${esc(e.name)}</h4></div><div><p><b>${esc(e.place)}</b></p><p>Ends ${day(e.e,lng)}, ${time(e.e)}</p><div class="bar"><i style="width:${Math.round((now-e.s)/(e.e-e.s)*100)}%"></i></div>${ok(e)?`<a class="btn" href="${esc(e.link)}">Details</a>`:''}</div></article>`).join('')||none('Nothing running this minute.');
$('#upcoming').innerHTML=up.length?'<div class="ticks">'+up.map(e=>{return`<a class="tick" href="${ok(e)?esc(e.link):'signup.html?event='+e.id}">${art(e.type)}<time datetime="${new Date(e.s).toISOString()}">${new Date(e.s).getDate()}<em>${day(e.s,{month:'short'})}</em></time><h4>${esc(e.name)}</h4><p>${esc(e.place)}, ${time(e.s)}</p><p class="go"><b>${until(e.s)}</b><span>Sign up</span></p></a>`}).join('')+'</div>':none('Nothing booked yet. The next one goes up here.');
$('#happened').innerHTML=old.length?'<ul class="gone">'+old.map(e=>`<li><strong>${esc(e.name)}</strong><span>${day(e.s,{day:'numeric',month:'long',year:'numeric'})}</span></li>`).join('')+'</ul>':none('Nothing yet. Give it a week.');

}
