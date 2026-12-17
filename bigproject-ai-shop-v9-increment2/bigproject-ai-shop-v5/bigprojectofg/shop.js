const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const IM=n=>`https://cdn.sanity.io/images/w8f1ak3c/production/${n}?w=600&h=600&auto=format`;
const P=[
{id:1,n:'Grey Rust Candle',e:'🕯️',img:IM('67981d5df16a3773320a12b140c52689e532c068-2000x2000.png/GreyRust.png'),p:1299,cat:'candle',col:[140,120,110],tags:['calm','warm','earthy','home'],eco:88,r:4.6,h:[1499,1450,1399,1349,1299,1299],rv:'Love the earthy scent, burns evenly and lasts long|Beautiful packaging, a bit pricey'},
{id:2,n:'White Lilac Candle',e:'🕯️',img:IM('51bed63763d7dd75a8a04a6452d5806f71b43a67-2000x2000.png/WhiteLilac.png'),p:1199,cat:'candle',col:[225,215,235],tags:['fresh','floral','calm','spa'],eco:85,r:4.4,h:[1099,1149,1199,1199,1249,1199],rv:'Fresh floral scent, perfect for bedroom|Scent is weak after two weeks|Great gift, lovely packaging'},
{id:3,n:'Two Hugs Candle',e:'🕯️',img:IM('d38a94692dcb9250bb49632883f8e31c4a11e123-1408x1408.png/Two%20Hugs%20Candle%20Two%20Good%20Co.png'),p:1499,cat:'candle',col:[220,170,150],tags:['warm','cozy','gift','romantic'],eco:80,r:4.8,h:[1399,1399,1449,1499,1499,1499],rv:'Amazing gift, burns beautifully|Worth every rupee, great scent'},
{id:4,n:"Good Night's Sleep Pack",e:'😴',img:IM('5ff174456e7f3a000b5bcdd6768155d29570c39b-5000x5000.png/Good-Nights-Sleep-Pack-Expanded-Two-Good-Co.png'),p:2499,cat:'set',col:[200,180,210],tags:['sleep','calm','night','gift','spa'],eco:92,r:4.9,h:[2799,2749,2699,2599,2549,2499],rv:'Sleep improved, perfect ritual|Lovely packaging, worth the price|Mist faded fast but love the candle'},
{id:5,n:'Soy Wax Melts',e:'🍯',img:'images/soy-wax-melts.svg',p:499,cat:'wax',col:[235,210,170],tags:['warm','cozy','home','earthy'],eco:90,r:4.2,h:[549,549,529,519,499,499],rv:'Great value, strong scent|Cracked in delivery, late shipping'},
{id:6,n:'Linen Room Mist',e:'🌿',img:'images/linen-room-mist.svg',p:699,cat:'mist',col:[180,205,200],tags:['fresh','calm','spa','sleep'],eco:95,r:4.5,h:[649,679,699,729,749,699],rv:'Fresh and soft, perfect on pillows|Weak scent but cheap'},
{id:7,n:'Brass Candle Snuffer',e:'🔔',img:'images/brass-candle-snuffer.svg',p:599,cat:'accessory',col:[190,150,70],tags:['home','gift','luxe','minimal'],eco:70,r:4.7,h:[599,599,599,599,599,599],rv:'Beautiful finish, great gift|Perfect weight, worth it'},
{id:8,n:'Ceramic Diffuser',e:'🏺',img:'images/ceramic-diffuser.svg',p:1799,cat:'diffuser',col:[235,230,220],tags:['fresh','minimal','home','spa','luxe'],eco:75,r:4.3,h:[1999,1949,1899,1849,1799,1749],rv:'Beautiful and quiet|Pricey, stopped working once'}];
const KW={cozy:['cozy','warm','hygge','winter','blanket'],calm:['calm','aesthetic','minimal','peace','zen','soft','reset'],sleep:['sleep','night','bed','relax','insomnia','stress','bedtime'],fresh:['fresh','clean','linen','morning','spring','lavender','lilac'],floral:['lavender','lilac','floral','flower','rose'],spa:['spa','selfcare','self-care','bath','wellness'],gift:['gift','birthday','anniversary','present','wedding'],earthy:['earth','rust','boho','terracotta','wood','autumn'],romantic:['romantic','date','love','valentine'],luxe:['luxury','luxe','brass','gold','premium'],home:['home','decor','room','apartment','shelf'],minimal:['minimal','white','modern','scandi']};
let W=JSON.parse(localStorage.w||'{}'),T=JSON.parse(localStorage.t||'{}'),C=[],CMP=[];
const sv=()=>{localStorage.w=JSON.stringify(W);localStorage.t=JSON.stringify(T)};
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN'),by=id=>P.find(p=>p.id==id);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.i);toast.i=setTimeout(()=>t.classList.remove('on'),2800)};
const upd=()=>{try{scroll.update()}catch(e){}};
const learn=(tags,w=1)=>{tags.forEach(t=>T[t]=(T[t]||0)+w);sv();prof();rec()};
const tagsOf=txt=>{txt=txt.toLowerCase();return Object.keys(KW).filter(k=>KW[k].some(w=>txt.includes(w)))};
// 3. price prediction (linear regression on price history)
function pred(p){const h=p.h,n=h.length,mx=(n-1)/2,my=h.reduce((a,b)=>a+b)/n;let a=0,b=0;h.forEach((y,x)=>{a+=(x-mx)*(y-my);b+=(x-mx)**2});const s=a/b,pct=s*2/p.p*100;
 return pct<-1.2?{m:`📉 Likely to drop ~${Math.abs(pct).toFixed(1)}% in 2 weeks. Consider waiting.`,c:'g'}:pct>1.2?{m:'📈 Prices rising. Buy now.',c:'r'}:{m:'➡️ Price stable. Fair time to buy.',c:''}}
const spark=h=>{const mn=Math.min(...h),mx=Math.max(...h)||1;return `<svg viewBox="0 0 100 30" width="160"><polyline fill="none" stroke="#c9855a" stroke-width="2" points="${h.map((y,i)=>`${i*20},${28-(y-mn)/((mx-mn)||1)*26}`).join(' ')}"/></svg>`};
// 8. review analyzer
function reviews(p){const R=p.rv.split('|'),pos=/love|great|amazing|beautiful|perfect|worth|fresh|soft|lovely|improved/,neg=/weak|pricey|late|cracked|faded|stopped|fast/;
 const asp={scent:/scent|smell|mist/,burn:/burn|last/,packaging:/packag|finish|deliver|ship/,value:/price|pricey|worth|value|rupee|cheap/};let pr=[],co=[],ps=0;
 R.forEach(r=>{const l=r.toLowerCase(),g=pos.test(l)&&!neg.test(l);ps+=pos.test(l)?1:0;for(const k in asp)if(asp[k].test(l))(neg.test(l)&&!pos.test(l)?co:pr).push(k)});
 const u=a=>[...new Set(a)];return{pct:Math.round(ps/R.length*100),pr:u(pr),co:u(co).filter(x=>!pr.includes(x)||neg.test(R.join()))}}
// cards
const card=(p,why)=>`<div class="card" data-id="${p.id}"><div class="im" style="background:rgb(${p.col})">${p.img?`<img loading="lazy" src="${p.img}" alt="${p.n}">`:p.e}</div>${p.eco>=88?'<i class="tag">🌿 Eco pick</i>':''}<button class="heart" data-w="${p.id}">${W[p.id]?'❤️':'🤍'}</button><b>${p.n}</b><span>${inr(p.p)} · ⭐${p.r}</span>${why?`<span class="why">${why}</span>`:''}<label class="cmp"><input type="checkbox" data-c="${p.id}" ${CMP.includes(p.id)?'checked':''}> Compare</label></div>`;
const grid=(el,items,why)=>{$(el).innerHTML=items.length?items.map(p=>card(p,why&&why(p))).join(''):'<p>No matches. Try different words.</p>';upd()};
// 2,10,14 context + recommendations + profile
function ctx(){const d=new Date(),h=d.getHours(),m=d.getMonth(),t=h<11?['fresh','calm']:h<18?['home','fresh']:['sleep','calm','warm'];if(m>9||m<2)t.push('warm','cozy');
 const g=h<12?'Good morning':h<18?'Good afternoon':'Good evening';$('#ctx').textContent=`${g}! ${(m>9||m<2)?'Winter':'Season'} picks for ${h<18?'your day':'a calm night'}: ${t.slice(0,3).join(', ')}`;return t}
const CT=ctx();
const score=p=>p.tags.reduce((s,t)=>s+(T[t]||0)+(CT.includes(t)?1.5:0),0)+p.eco/100+p.r/5;
function rec(){const l=[...P].sort((a,b)=>score(b)-score(a)).slice(0,4);$('#whyT').textContent=Object.keys(T).length?'based on your taste + time of day':'based on time of day, like something? tap ♥';
 grid('#forYou',l,p=>{const t=p.tags.sort((a,b)=>(T[b]||0)+(CT.includes(b)?1.5:0)-(T[a]||0)-(CT.includes(a)?1.5:0))[0];return `Because: ${t}`});}
function prof(){const e=Object.entries(T).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=e[0]?e[0][1]:1;
 $('#prof').innerHTML=e.length?`<b>You're a "${e[0][0]}" shopper</b>`+e.map(([k,v])=>`<span>${k} <span class="pb"><i style="width:${v/mx*100}%"></i></span></span>`).join(''):'Browse, ♥ items or take the quiz, your profile builds itself.'}
// catalog + eco
function cat(){let l=P.filter(p=>(p.n+p.tags+p.cat).toLowerCase().includes($('#q').value.toLowerCase()));const s=$('#sort').value;
 l.sort($('#eco').checked?(a,b)=>b.eco-a.eco:s=='p'?(a,b)=>a.p-b.p:s=='r'?(a,b)=>b.r-a.r:(a,b)=>score(b)-score(a));grid('#cat',l,p=>$('#eco').checked?`🌿 Eco score ${p.eco}/100`:'')}
// colour matching (1 + 16)
function colorOf(file){return new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0,n=0;for(let k=0;k<d.length;k+=4){r+=d[k];g+=d[k+1];b+=d[k+2];n++}res([r/n,g/n,b/n])};i.src=URL.createObjectURL(file)})}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const look=(items,tot)=>`<p>Shop the whole look: <b>${inr(tot)}</b> for the set <button class="go" data-bundle="${items.map(p=>p.id)}">Add all</button></p>`;
async function shopPost(txt,file,out){let tg=tagsOf(txt),col=file&&await colorOf(file);
 let l=P.map(p=>({p,s:p.tags.filter(t=>tg.includes(t)).length*2+(KW[p.cat]?0:0)+(txt.toLowerCase().includes(p.cat)?3:0)+(col?Math.max(0,(1-dist(col,p.col)/300))*3:0)})).sort((a,b)=>b.s-a.s);
 const top=l.filter(x=>x.s>0).slice(0,4).map(x=>x.p);learn(tg,1);
 $(out).innerHTML=top.length?`<p>Detected vibe: ${tg.map(t=>`<span class="pill">${t}</span>`).join('')||'<span class="pill">visual match</span>'}</p><div class="grid">${top.map(p=>card(p,col?`${Math.round((1-dist(col,p.col)/441)*100)}% visual match`:'matches the vibe')).join('')}</div>${look(top,top.reduce((s,p)=>s+p.p,0))}`:'<p>Couldn\'t detect a vibe. Add a caption or hashtags.</p>';upd()}
$('#socGo').onclick=()=>shopPost($('#socUrl').value+' '+$('#socTxt').value.replace(/#/g,' '),$('#socImg').files[0],'#socOut');
$('#visImg').onchange=e=>shopPost('',e.target.files[0],'#visOut');
// 15 gift finder
// gift finder: recipient + interest + occasion + budget
const WHO={Mom:['calm','floral','spa','gift','home'],Partner:['romantic','cozy','warm','gift','luxe'],Friend:['gift','fresh','home','minimal'],Boss:['minimal','luxe','gift'],Myself:['calm','sleep','spa','cozy']};
const OCC={Birthday:['gift'],Anniversary:['romantic','luxe','gift'],Housewarming:['home','minimal','gift'],'Thank you':['gift','fresh'],Diwali:['gift','luxe','warm'],'No occasion':[]};
$('#gGo').onclick=()=>{const v=$('#gVibe').value,b=+$('#gBud').value,w=$('#gWho').value,o=$('#gOcc').value,out=$('#gOut');
 if(!(b>0)){out.innerHTML='<p>Please enter a budget above ₹0.</p>';return}
 const vt=v=='sleep'?['sleep','calm']:[v],sc=p=>(WHO[w]||[]).filter(t=>p.tags.includes(t)).length*1.5+vt.filter(t=>p.tags.includes(t)).length*2+(OCC[o]||[]).filter(t=>p.tags.includes(t)).length*1.5+p.r/5+p.eco/200;
 const rank=a=>[...a].sort((x,y)=>sc(y)-sc(x)),inB=rank(P.filter(p=>p.p<=b)),over=rank(P.filter(p=>p.p>b&&p.p<=b*1.6));
 const why=p=>{const m=[...new Set([...(WHO[w]||[]),...vt,...(OCC[o]||[])].filter(t=>p.tags.includes(t)))];return m.length?`Matches: ${m.slice(0,3).join(', ')}`:`Great for ${w}`};
 const near=rank(P).sort((x,y)=>x.p-y.p)[0];let h='';
 if(!inB.length){h=`<p><b>No gifts found within ${inr(b)}.</b> Our lowest-priced product is ${inr(near.p)} (${near.n}). Try increasing your budget to at least <b>${inr(near.p)}</b>.</p>`;
  if(over.length)h+=`<p>Closest alternatives just above your budget:</p><div class="grid">${over.slice(0,3).map(p=>card(p,why(p)+' · '+inr(p.p-b)+' over budget')).join('')}</div>`}
 else{h=`<div class="grid">${inB.slice(0,3).map(p=>card(p,why(p))).join('')}</div>`;
  if(inB.length<3&&over.length)h+=`<p>Only ${inB.length} product(s) fit ${inr(b)}. Slightly above budget:</p><div class="grid">${over.slice(0,3-inB.length).map(p=>card(p,why(p)+' · '+inr(p.p-b)+' over')).join('')}</div>`;
  h+=`<p><b>Card message:</b> "For ${w==='Myself'?'me':w}${o!='No occasion'?', happy '+o:''}. A little ${v==='sleep'?'calm':v} moment, because you deserve it."</p>`}
 out.innerHTML=h;upd()};
// 11 quiz
const Q=[['Your ideal evening?',[['Reading in bed',['sleep','calm']],['Friends at home',['warm','cozy']],['Spa night',['spa','fresh']]]],['Pick a scent family',[['Floral',['floral','fresh']],['Woody / earthy',['earthy','warm']],['Clean / linen',['fresh','minimal']]]],['Shopping for?',[['Myself',['home']],['A gift',['gift']],['Both',['gift','home']]]]];let qi=0;
function quiz(){const q=Q[qi];$('#qBox').innerHTML=`<b>${qi+1}/3 ${q[0]}</b><br><br>`+q[1].map((o,i)=>`<button class="chip" data-q="${i}">${o[0]}</button> `).join('')}
$('#qBox').onclick=e=>{const i=e.target.dataset.q;if(i==null)return;learn(Q[qi][1][i][1],3);if(++qi<3)return quiz();qi=0;$('#qBox').innerHTML='<b>Done! Your profile is updated.</b>';grid('#qOut',[...P].sort((a,b)=>score(b)-score(a)).slice(0,3),()=>'Your quiz match');upd()};
// compare (6)
function compare(){const l=CMP.map(by),bv=[...l].sort((a,b)=>b.r*b.eco/b.p-a.r*a.eco/a.p)[0],gr=[...l].sort((a,b)=>b.eco-a.eco)[0],ch=[...l].sort((a,b)=>a.p-b.p)[0];
 modal(`<button class="x" data-x="mod">✕</button><h3>Compare</h3><table><tr><th></th>${l.map(p=>`<th>${p.n}</th>`).join('')}</tr>${[['Price',p=>inr(p.p)],['Rating',p=>'⭐'+p.r],['Eco score',p=>p.eco+'/100'],['Review sentiment',p=>reviews(p).pct+'% positive'],['Price trend',p=>pred(p).m.slice(0,2)]].map(r=>`<tr><td>${r[0]}</td>${l.map(p=>`<td>${r[1](p)}</td>`).join('')}</tr>`).join('')}</table><p><b>AI verdict:</b> ${bv.n} is the best overall value; ${gr.n} is the greenest; ${ch.n} is the cheapest.</p>`)}
$('#cmpBar').onclick=compare;
const cb=()=>{$('#cmpBar').hidden=CMP.length<2;$('#cmpBar').textContent=`Compare ${CMP.length} products →`};
// modal: details, prediction, reviews, bundle (7), alerts (9)
function modal(h){$('#modB').innerHTML=h;$('#mod').hidden=false;try{scroll.stop()}catch(e){}}
function open(p){learn(p.tags,.5);const r=reviews(p),pd=pred(p),bd=P.filter(x=>x.id!=p.id&&x.cat!=p.cat&&x.tags.some(t=>p.tags.includes(t))).slice(0,2),bt=p.p+bd.reduce((s,x)=>s+x.p,0);
 modal(`<button class="x" data-x="mod">✕</button><div class="row"><div>${p.img?`<img src="${p.img}">`:`<div class="card"><div class="im" style="background:rgb(${p.col})">${p.e}</div></div>`}</div><div><h3>${p.n}</h3><p>${inr(p.p)} · ⭐${p.r} · 🌿 Eco ${p.eco}/100</p>
 <h4>Smart price prediction</h4><span class="pill ${pd.c}">${pd.m}</span><br>${spark(p.h)}
 <h4>AI review summary (${r.pct}% positive)</h4>${r.pr.map(x=>`<span class="pill g">👍 ${x}</span>`).join('')}${r.co.map(x=>`<span class="pill r">⚠ ${x}</span>`).join('')}
 <h4>Complete the look</h4><p>${bd.map(x=>x.n).join(' + ')||'-'}<br><b>${inr(bt)}</b></p>
 <button class="go" data-bundle="${[p,...bd].map(x=>x.id)}">Add bundle</button> <button class="go" data-bundle="${p.id}">Add to bag</button></div></div>`)}
// wishlist alerts
function wl(){const l=Object.keys(W).map(by);$('#wl').innerHTML=l.length?l.map(p=>`<p><b>${p.n}</b> ${inr(p.p)}<br>Alert me below ₹<input type="number" data-t="${p.id}" value="${W[p.id]}" style="width:80px"> <button class="chip" data-sim="${p.id}">Test alert</button></p>`).join(''):'Nothing saved yet.';$('#wBtn').className=l.length?'ri-heart-fill':'ri-heart-line'}
function chk(){Object.keys(W).forEach(id=>{const p=by(id);if(p.p<=W[id])toast(`🔔 ${p.n} is now ${inr(p.p)}, at your target!`)})}
// 5 assistant
function ask(t){const l=t.toLowerCase(),m=l.match(/(?:under|below|within|<)\s*₹?\s*(\d+)/);let r=[...P],a='';const tg=tagsOf(l);learn(tg,1);
 if(/eco|green|sustain/.test(l)){r.sort((a,b)=>b.eco-a.eco);a='Greenest picks: '}
 if(m)r=r.filter(p=>p.p<=+m[1]);if(/gift/.test(l)){r=r.filter(p=>p.tags.includes('gift'));a+='Gift ideas: '}
 if(tg.length)r=r.filter(p=>p.tags.some(x=>tg.includes(x)));if(/best|top/.test(l))r.sort((a,b)=>b.r-a.r);
 if(/compare/.test(l)&&r.length>1){CMP=r.slice(0,2).map(p=>p.id);setTimeout(compare,300);return 'Comparing the top two for you…'}
 r=r.slice(0,3);return r.length?`${a||'Try these: '}${r.map(p=>`<a href="#" data-o="${p.id}"><u>${p.n} (${inr(p.p)})</u></a>`).join(', ')}`:'Nothing fits. Try a higher budget or different words.'}
$('#cf').onsubmit=e=>{e.preventDefault();const v=$('#ci').value.trim();if(!v)return;$('#msgs').innerHTML+=`<div class="u">${v.replace(/</g,'&lt;')}</div><div>${ask(v)}</div>`;$('#ci').value='';$('#msgs').scrollTop=1e5};
// global events
document.addEventListener('click',e=>{const t=e.target,d=t.dataset,c=t.closest('.card');
 if(d.x){$('#'+d.x).hidden=true;try{scroll.start()}catch(_){}return}
 if(d.o){e.preventDefault();return open(by(d.o))}
 if(d.bundle){const ids=d.bundle.split(',');addCart(ids);return toast(`Added ${ids.length} item(s) to bag 🛍️`)}
 if(d.sim){const p=by(d.sim);return toast(`🔔 ${p.n} dropped to ${inr(W[p.id])}! (test alert)`)}
 if(d.w){e.stopPropagation();const p=by(d.w);if(W[p.id])delete W[p.id];else{W[p.id]=Math.round(p.p*.9);learn(p.tags,2);toast('Saved. We\'ll alert you at '+inr(W[p.id]))}sv();wl();return rec(),cat()}
 if(d.c!==undefined){const i=+d.c;CMP=t.checked?[...CMP,i].slice(-3):CMP.filter(x=>x!=i);return cb()}
 if(t.dataset.t&&t.tagName=='BUTTON'&&t.closest('.tabs')){$$('.tabs button').forEach(b=>b.classList.toggle('on',b==t));$$('.panel').forEach(p=>p.hidden=p.id!=d.t);if(d.t=='quiz')quiz();return upd()}
 if(c&&!t.closest('label')&&!t.closest('button'))open(by(c.dataset.id))});
document.addEventListener('change',e=>{if(e.target.dataset.t&&e.target.type=='number'){W[e.target.dataset.t]=+e.target.value;sv();chk()}});
$('#wBtn').onclick=()=>{$('#drw').hidden=!$('#drw').hidden;wl()};$('#fab').onclick=()=>{$('#chat').hidden=!$('#chat').hidden;if(!$('#msgs').innerHTML)$('#msgs').innerHTML='<div>Hi! Ask me anything, like "eco gift under 1500" or "help me sleep better".</div>'};
$('#goShop').onclick=e=>{e.preventDefault();try{scroll.scrollTo('#shop')}catch(_){location.hash='shop'}};
$('#q').oninput=$('#sort').onchange=$('#eco').onchange=cat;
rec();prof();cat();wl();chk();
// fill sparse page2 captions
['Sleep rituals →','Cozy corners →','Fresh starts →'].forEach((t,i)=>{const d=$$('#page2 .dets')[i];if(d){d.textContent=t;d.onclick=()=>{$('#q').value=['sleep','cozy','fresh'][i];cat();scroll.scrollTo('#cat')}}});
// 4. room try-on
$$('#tryP,#nrP').forEach(s=>s.innerHTML=P.map(p=>`<option value="${p.id}">${p.n}</option>`).join(''));
function tryOn(){const p=by($('#tryP').value),o=$('#ov');o.style.backgroundImage=p.img?`url(${p.img})`:'none';o.textContent=p.img?'':p.e;o.style.borderRadius=p.img?'50%':0;learn(p.tags,.5)}
$('#tryP').onchange=tryOn;tryOn();
$('#tryImg').onchange=e=>{$('#stage').style.background=`url(${URL.createObjectURL(e.target.files[0])}) center/cover`};
$('#tryS').oninput=e=>{const o=$('#ov');o.style.width=o.style.height=e.target.value+'px'};
(()=>{const o=$('#ov'),s=$('#stage');let d=null;o.onpointerdown=e=>{d=[e.offsetX,e.offsetY];o.setPointerCapture(e.pointerId)};o.onpointerup=()=>d=null;
 o.onpointermove=e=>{if(!d)return;const r=s.getBoundingClientRect();o.style.left=Math.min(r.width-40,Math.max(-40,e.clientX-r.left-d[0]))+'px';o.style.top=Math.min(r.height-40,Math.max(-40,e.clientY-r.top-d[1]))+'px'}})();
// 12. nearby availability
function near(){const p=by($('#nrP').value);
 $('#nrOut').innerHTML=`<p><b>Live store stock isn't connected.</b> We have no store-inventory feed, so we don't show stock levels or store names for ${p.n}.</p><p>You can search for retailers near you yourself:</p><a class="go" style="display:inline-block;text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent('Two Good Co '+p.n+' near me')}">Search Google Maps</a>`}
$('#nrGo').onclick=near;$('#nrP').onchange=()=>$('#nrOut').innerHTML&&near();
window.addEventListener('load',()=>setTimeout(upd,800));
// page3 3D tilt
$$('#page3 .tilt').forEach(t=>{t.addEventListener('mousemove',e=>{const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;gsap.to(t,{rotateY:x*10,rotateX:-y*10,duration:.5,ease:'power2.out'})});t.addEventListener('mouseleave',()=>gsap.to(t,{rotateX:0,rotateY:0,duration:.8,ease:'elastic.out(1,.5)'}))});
// ===== backend: tracking, signup, web compare =====
const VID=localStorage.vid||(localStorage.vid=Math.random().toString(36).slice(2)+Date.now().toString(36));
const api=(u,o)=>fetch(u,o).then(r=>r.json());
const track=(type,o={})=>fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({vid:VID,type,...o})}).catch(()=>{});
track('visit',{page:location.pathname});
{const q=new URLSearchParams(location.search),c=q.get('utm_campaign');if(c){try{sessionStorage.cid=c}catch(e){}track('campaign_visit',{cid:c,q:q.get('utm_source')||''})}}
const _open=open;open=function(p){track('view_product',{pid:p.id,name:p.n});_open(p)};
document.addEventListener('click',e=>{const d=e.target.dataset;if(d.bundle)track('add_to_bag',{ids:d.bundle});if(d.w)track('wishlist',{pid:d.w,name:by(d.w).n})});
$('#socGo').addEventListener('click',()=>track('social_shop',{q:$('#socUrl').value}));
$('#newsF').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{const d=await api('/api/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({vid:VID,name:f.get('name'),email:f.get('email')})});
 toast(d.error||(d.existing?'You\'re already subscribed 👍':'Subscribed! 🎉'));if(!d.error)e.target.reset()}catch{toast('Backend not running. Start: node server.js')}};
let WC=[];
function showWC(){const ok=WC.filter(x=>x.price),cur=[...new Set(ok.map(x=>x.currency))],m=ok.length?Math.min(...ok.map(x=>x.price)):0,best=ok.find(x=>x.price==m);
 $('#wcOut').innerHTML='<table style="width:100%;font-size:14px">'+WC.map((x,i)=>`<tr><td>${x.image?`<img src="${x.image}" width="46" style="border-radius:8px">`:''}</td><td><b>${(x.name||x.url).slice(0,70).replace(/</g,'&lt;')}</b><br><small>${x.site||''} ${x.error?'⚠ '+x.error:''}</small></td><td>${x.price?x.currency+' '+x.price.toLocaleString('en-IN')+(x.price==m&&ok.length>1?' ✅':''):`<input type="number" placeholder="Type price" data-wc="${i}" style="width:100px">`}</td><td>${x.price&&ok.length>1&&x.price>m?`<span class="pill r">+${(x.price-m).toLocaleString('en-IN')} (${((x.price/m-1)*100).toFixed(0)}% more)</span>`:''}</td></tr>`).join('')+'</table>'
 +(ok.length>1?(cur.length>1?'<p>Prices are in different currencies, so I can\'t rank them.</p>':`<p><b>Verdict:</b> ${best.name.slice(0,50)} on ${best.site} is cheapest at ${best.currency} ${m.toLocaleString('en-IN')}. Check ratings, delivery and seller before buying.</p>`):'<p>Add prices for at least two products to compare.</p>');upd()}
$('#wcGo').onclick=async()=>{const u=$$('.wcu').map(i=>i.value.trim()).filter(Boolean);if(u.length<2)return toast('Add at least 2 product links');$('#wcOut').textContent='Fetching live prices…';
 try{WC=(await api('/api/compare?urls='+encodeURIComponent(u.join(' ')))).items;showWC()}catch{$('#wcOut').textContent='Backend not running. Start it with: node server.js'}};
document.addEventListener('change',e=>{if(e.target.dataset.wc!=null&&e.target.value){WC[e.target.dataset.wc].price=+e.target.value;showWC()}});
// ===== Social-to-Shop: any product link -> related products across sites =====
const SOC=/instagram|pinterest|youtube|youtu\.be|facebook|tiktok|twitter|x\.com/i,TR=/amazon|flipkart|nykaa|croma|myntra|tata ?cliq|reliance|ajio|apple|samsung/i;
const rank=rs=>{const pr=rs.map(x=>x.price),mn=Math.min(...pr),mx=Math.max(...pr);return rs.map(x=>({...x,s:(1-(x.price-mn)/((mx-mn)||1))*.5+((x.rating||3.5)/5)*.3*Math.min(1,Math.log10((x.reviews||10)+1)/3)+(TR.test(x.source)?.2:0)-(x.rating&&x.rating<3.8?.5:0)-(x.rating&&(x.reviews||0)<10?.15:0)})).sort((a,b)=>b.s-a.s)};
const row=(x,best,mn,avg)=>`<div class="store" style="${best?'background:#fff6ea;padding:14px;border-radius:14px;border:1px solid #c9855a':''}"><span style="display:flex;gap:12px;align-items:center">${x.image?`<img src="${x.image}" width="56" style="border-radius:10px">`:''}<span>${best?'<span class="pill g">🏆 Best pick</span><br>':''}<b>${x.title.slice(0,70).replace(/</g,'&lt;')}</b><br><small>${x.source}${x.rating?' · ⭐'+x.rating+(x.reviews?' ('+x.reviews+')':''):''}${x.delivery?' · '+x.delivery:''}</small>${x.price>mn?`<br><small style="color:#b44">+${inr(x.price-mn)} vs cheapest</small>`:'<br><small style="color:#2a7a2a">Cheapest</small>'}</span></span><span style="text-align:right"><b>${inr(x.price)}</b><br><a class="go" style="display:inline-block;margin-top:6px;text-decoration:none" target="_blank" rel="noopener sponsored" href="${x.link}" data-out="${x.source}">Buy at ${x.source.slice(0,14)} →</a></span></div>`;
async function related(q){const out=$('#socOut');out.innerHTML='🔎 Reading the product and searching other sites…';
 try{const d=await api('/api/related?'+(q.url?'url=':'q=')+encodeURIComponent(q.url||q.q));if(d.error)return out.innerHTML='⚠ '+d.error;
  const o=d.origin,oh=`<p>Searching for: <b>${d.query}</b>${o&&o.price?` · your link: <b>${inr(o.price)}</b> on ${o.site}`:o&&o.error?` <small>(couldn't read that page: ${o.error}; used the link text instead)</small>`:''}</p>`;
  if(!d.results.length){out.innerHTML=oh+(d.note=='no_key'?'<p>Live multi-site prices need a free <b>SerpAPI</b> key: run <code>SERPAPI_KEY=yourkey node server.js</code>. Until then, open the same search on each store:</p>':'<p>No priced results found. Try these stores:</p>')+d.links.map(l=>`<a class="chip" style="display:inline-block;margin:4px;text-decoration:none;color:#111" target="_blank" rel="noopener" href="${l.url}">${l.store} ↗</a>`).join('');return upd()}
  const rs=rank(d.results),mn=Math.min(...rs.map(x=>x.price)),avg=rs.reduce((s,x)=>s+x.price,0)/rs.length,b=rs[0];
  out.innerHTML=oh+`<p><b>Verdict:</b> ${b.source} gives the best balance of price, rating and trust at ${inr(b.price)}, ${inr(avg-b.price)} ${b.price<avg?'below':'above'} the average of ${inr(avg)}.${o&&o.price&&b.price<o.price?` You save <b>${inr(o.price-b.price)}</b> vs your link.`:''}</p>`+rs.map((x,i)=>row(x,i==0,mn,avg)).join('')+'<p><small>Prices come from Google Shopping and may change. You complete the order on the seller\'s site.</small></p>';upd()
 }catch{out.innerHTML='Backend not running. Start it with: node server.js'}}
$('#socGo').onclick=()=>{const u=$('#socUrl').value.trim();if(/^https?:\/\//i.test(u)&&!SOC.test(u)){track('related',{q:u});return related({url:u})}
 shopPost(u+' '+$('#socTxt').value.replace(/#/g,' '),$('#socImg').files[0],'#socOut')};
document.addEventListener('click',e=>{if(e.target.dataset.out)track('outbound',{name:e.target.dataset.out})});

// ===== cart (persisted in localStorage) =====
let CART={};try{CART=JSON.parse(localStorage.cart||'{}')}catch(e){}
Object.keys(CART).forEach(k=>{if(!by(k)||!(CART[k]>0))delete CART[k]});
function saveCart(){try{localStorage.cart=JSON.stringify(CART)}catch(e){}$('#cc').textContent=Object.values(CART).reduce((a,b)=>a+b,0)}
function addCart(ids){ids.forEach(i=>{if(by(i))CART[i]=Math.min(10,(CART[i]||0)+1)});saveCart();renderCart()}
const cartSub=()=>Object.keys(CART).reduce((t,i)=>t+by(i).p*CART[i],0);
function renderCart(){const ids=Object.keys(CART);saveCart();
 $('#crtB').innerHTML=ids.length?ids.map(i=>{const p=by(i);return `<div class="ci"><b>${p.n}</b><span>${inr(p.p)} × ${CART[i]} = ${inr(p.p*CART[i])}</span><span><button class="chip" data-cq="${i}" data-dq="-1" aria-label="Decrease">−</button> ${CART[i]} <button class="chip" data-cq="${i}" data-dq="1" aria-label="Increase">+</button> <button class="chip" data-cq="${i}" data-dq="0">Remove</button></span></div>`}).join('')+`<p>Subtotal: ${inr(cartSub())}<br><b>Total: ${inr(cartSub())}</b></p><button class="go" id="chkBtn">Checkout</button>`:'Your bag is empty.'}
function checkout(){modal(`<button class="x" data-x="mod">✕</button><h3>Checkout</h3><p>${Object.keys(CART).map(i=>by(i).n+' × '+CART[i]).join(', ')}<br><b>Total: ${inr(cartSub())}</b> · pay on delivery</p><form id="coF"><input name="name" required placeholder="Full name"><input name="email" type="email" required placeholder="Email"><input name="phone" required pattern="[0-9+ ]{8,15}" placeholder="Phone"><textarea name="address" required placeholder="Delivery address"></textarea><button class="go">Place order</button><p id="coMsg"></p></form>`)}
document.addEventListener('click',e=>{const d=e.target.dataset;
 if(d.cq){const i=d.cq,q=+d.dq;if(q===0)delete CART[i];else{CART[i]=(CART[i]||0)+q;if(CART[i]<1)delete CART[i];if(CART[i]>10)CART[i]=10}renderCart()}
 if(e.target.id==='chkBtn'){$('#crt').hidden=true;checkout()}});
document.addEventListener('submit',async e=>{if(e.target.id!=='coF')return;e.preventDefault();const f=new FormData(e.target),m=$('#coMsg'),btn=e.target.querySelector('button');btn.disabled=true;m.textContent='Placing order…';
 try{const r=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({vid:VID,name:f.get('name'),email:f.get('email'),phone:f.get('phone'),address:f.get('address'),cid:(()=>{try{return sessionStorage.cid||''}catch(e){return''}})(),items:CART})}),d=await r.json();
  if(!r.ok)throw new Error(d.error||'Order failed');d.total=d.total??cartSub();CART={};renderCart();$('#modB').innerHTML=`<button class="x" data-x="mod">✕</button><h3>Order placed ✔</h3><p>Order ID <b>${d.id}</b>. Total ${inr(d.total)} (pay on delivery). We'll email ${f.get('email').replace(/</g,'&lt;')}.</p>`}
 catch(err){btn.disabled=false;m.textContent='Could not place the order: '+(err.message=='Failed to fetch'?'order server not reachable (run node server.js)':err.message)}});
$('#cBtn').setAttribute('role','button');$('#cBtn').setAttribute('tabindex','0');
$('#cBtn').onclick=()=>{$('#drw').hidden=true;$('#crt').hidden=!$('#crt').hidden;renderCart()};
$('#cBtn').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();$('#cBtn').click()}};
$('#wBtn').addEventListener('click',()=>{if(!$('#drw').hidden)$('#crt').hidden=true});
renderCart();
// ===== modal: click outside + Escape =====
const closeMod=()=>{$('#mod').hidden=true;try{scroll.start()}catch(_){}};
$('#mod').addEventListener('click',e=>{if(e.target.id==='mod')closeMod()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#mod').hidden)return closeMod();['crt','drw','chat'].forEach(id=>$('#'+id).hidden=true)});
// ===== eco / rating stats from real product data =====
(()=>{const a=k=>P.reduce((s,p)=>s+p[k],0)/P.length;$('#stEco').textContent=Math.round(a('eco'));$('#stRate').textContent=a('r').toFixed(1)+'★'})();
// ===== shopping assistant: LLM via /api/chat with conversation context, local fallback =====
const HIST=[];
$('#cf').onsubmit=async e=>{e.preventDefault();const v=$('#ci').value.trim();if(!v)return;const M=$('#msgs');M.innerHTML+=`<div class="u">${v.replace(/</g,'&lt;')}</div>`;$('#ci').value='';
 const node=document.createElement('div');node.textContent='…';M.appendChild(node);M.scrollTop=1e5;learn(tagsOf(v.toLowerCase()),1);
 try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...HIST,{role:'user',content:v}].slice(-8),catalog:P.map(p=>({id:p.id,name:p.n,price:p.p,rating:p.r,eco:p.eco,category:p.cat,tags:p.tags}))})}),d=await r.json();
  if(!r.ok)throw new Error(d.error||'chat failed');HIST.push({role:'user',content:v},{role:'assistant',content:d.reply});node.innerHTML=d.reply.replace(/</g,'&lt;').replace(/\n/g,'<br>')}
 catch(err){const why=err.message=='no_key'?'AI model not configured (set ANTHROPIC_API_KEY on the server)':'AI unavailable';node.innerHTML=`<small>${why}. Using basic keyword search:</small><br>`+ask(v)}
 M.scrollTop=1e5};
