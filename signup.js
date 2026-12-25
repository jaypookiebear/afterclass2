{let ev=upcoming.find(e=>e.id===new URLSearchParams(location.search).get('event'))||upcoming[0],friends=0;const form=$('#form'),val=i=>$('#'+i).value.trim();
if(!ev){$('.cols').hidden=true;$('#none').hidden=false}
const show=()=>{$('#d').textContent=new Date(ev.s).getDate();$('#m').textContent=day(ev.s,{month:'short'});$('#nm').textContent=ev.name;$('#wh').textContent=`${ev.place}, ${day(ev.s,{weekday:'long'})} ${time(ev.s)}`;$('#art').innerHTML=art(ev.type).replace(/^<svg[^>]*>|<\/svg>$/g,'');$('#teamF').hidden=ev.type!=='tournament';$('#demo').hidden=!demo;document.title=`Sign up for ${ev.name} | afterclass*`;
 for(const b of $('#which').children)b.setAttribute('aria-pressed',b.dataset.id===ev.id);live()};
const live=()=>{$('#who').textContent=val('name')||'Your name';$('#who').classList.toggle('blank',!val('name'));const t=ev.type==='tournament'&&val('team');$('#sub').textContent=[val('cls')&&'Class '+val('cls'),t,friends&&`+${friends} friend${friends>1?'s':''}`].filter(Boolean).join(', ')||until(ev.s);$('#fr').textContent=friends;$('#less').disabled=!friends;$('#more').disabled=friends>=10};
$('#which').innerHTML=upcoming.map(e=>`<button type="button" data-id="${e.id}">${esc(e.name)}</button>`).join('');
$('#which').onclick=e=>{const b=e.target.closest('button');if(!b)return;ev=upcoming.find(x=>x.id===b.dataset.id);history.replaceState(null,'','?event='+ev.id);back();show()};
$('#less').onclick=()=>{friends=Math.max(0,friends-1);live()};$('#more').onclick=()=>{friends=Math.min(10,friends+1);live()};
/* checks */
const digits=()=>val('phone').replace(/\D/g,'').replace(/^(?:0|91)(?=\d{10}$)/,''),RULE={name:()=>val('name').length>1?'':'Tell us your name',cls:()=>val('cls')?'':'Which class are you in?',phone:()=>/^[6-9]\d{9}$/.test(digits())?'':'That needs to be a 10-digit Indian mobile number',par:()=>$('#par').checked?'':'Check with them first, then tick this'};
const check=i=>{const m=RULE[i]();$('#e-'+i).textContent=m;$('#'+i).setAttribute('aria-invalid',!!m);$('#'+i).setAttribute('aria-describedby','e-'+i);return!m};
form.addEventListener('input',e=>{live();const i=e.target.id;if(RULE[i]&&$('#e-'+i).textContent)check(i)});
const text=()=>[`Sign me up for ${ev.name}`,`${day(ev.s,{weekday:'long',day:'numeric',month:'long'})}, ${time(ev.s)}`,'',`Name: ${val('name')}`,`Class: ${val('cls')}`,`Phone: ${digits()}`,ev.type==='tournament'?`Team: ${val('team')||'Needs a team'}`:null,`Friends: ${friends}`,'Parent or guardian knows: yes'].filter(l=>l!==null).join('\n');
form.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(RULE).filter(i=>!check(i));if(bad.length){$('#'+bad[0]).focus();return}
 const n=SIGNUP.whatsapp.replace(/\D/g,''),url=n?`https://wa.me/${n}?text=${encodeURIComponent(text())}`:SIGNUP.email?`mailto:${SIGNUP.email}?subject=${encodeURIComponent('Sign up: '+ev.name)}&body=${encodeURIComponent(text())}`:'',a=$('#again');
 $('#dh').innerHTML=url?'Now hit <em>send</em>':'Almost <em>open</em>';$('#dp').textContent=url?`We've filled in a ${n?'WhatsApp message':'email'} for you. You're on the list once you send it.`:"Sign-ups for this one aren't switched on yet, so nothing has been sent. Check back soon.";
 a.hidden=!url;if(url){a.href=url;a.textContent=n?'Open WhatsApp':'Open email'}form.hidden=true;$('#done').hidden=false;$('#pass').classList.add('torn');$('#done').focus({preventScroll:true});$('#pass').scrollIntoView({block:'nearest'});if(n)window.open(url,'_blank','noopener');else if(url)location.href=url});
const back=()=>{form.hidden=false;$('#done').hidden=true;$('#pass').classList.remove('torn')};$('#edit').onclick=back;
$('#copy').onclick=async()=>{const b=$('#copy');try{await navigator.clipboard.writeText(text());b.textContent='Copied'}catch{b.textContent="Couldn't copy"}setTimeout(()=>b.textContent='Copy my details',1600)};
/* the ticket leans towards the pointer */
if(!still)addEventListener('pointermove',e=>{const r=$('#pass').getBoundingClientRect();$('#pass').style.setProperty('--ry',clamp((e.clientX-r.left-r.width/2)/innerWidth,-.6,.6)*16+'deg');$('#pass').style.setProperty('--rx',-clamp((e.clientY-r.top-r.height/2)/innerHeight,-.6,.6)*12+'deg')},{passive:true});
if(ev)show()}
