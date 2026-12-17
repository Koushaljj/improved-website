// Social Hub: campaigns, tracked share links, analytics. Zero dependencies.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const D=path.join(__dirname,'data'),CF=path.join(D,'campaigns.json'),PF=path.join(D,'catalog.json');
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}},wr=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,1));
const TONES={Professional:['Introducing','Crafted for everyday calm.'],Trendy:['Just dropped:','Your new shelf obsession.'],Luxury:['Presenting','An indulgence worth savouring.'],Friendly:['Say hello to','We think you will love it!'],Creative:['Light a spark with','Where scent meets story.']};
const PLAT={instagram:{max:2200,tags:8},facebook:{max:600,tags:3},whatsapp:{max:400,tags:0},pinterest:{max:500,tags:5},youtube:{max:300,tags:4},x:{max:230,tags:2}};
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
// Template generator (not an AI model). Uses only real catalogue facts: name, price, tags.
function draft(p,tone='Friendly',platform='instagram'){const [a,b]=TONES[tone]||TONES.Friendly,pl=PLAT[platform]||PLAT.instagram;
 const tags=[...new Set(['TwoGoodCo',...p.tags.map(t=>t[0].toUpperCase()+t.slice(1))])].slice(0,pl.tags).map(t=>'#'+t);
 let cap=`${a} ${p.name}. ${b} ${inr(p.price)}.`;if(pl.tags)cap+='\n\n'+tags.join(' ');return{caption:cap.slice(0,pl.max),hashtags:tags}}
const shareLinks=(c,base)=>{const t=pl=>`${base}/r/${c.id}/${pl}`,cap=encodeURIComponent(c.captions.instagram||''),out={};
 out.whatsapp='https://wa.me/?text='+encodeURIComponent((c.captions.whatsapp||c.headline)+' '+t('whatsapp'));
 out.facebook='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(t('facebook'));
 out.x='https://twitter.com/intent/tweet?text='+encodeURIComponent((c.captions.x||c.headline).slice(0,200))+'&url='+encodeURIComponent(t('x'));
 const pr=(JSON.parse(fs.readFileSync(PF)).find(p=>p.id==c.pid)||{}).img;
 if(pr&&/^https?:/.test(pr))out.pinterest='https://www.pinterest.com/pin/create/button/?url='+encodeURIComponent(t('pinterest'))+'&media='+encodeURIComponent(pr)+'&description='+encodeURIComponent(c.captions.pinterest||c.headline);
 out.instagram={note:'Instagram has no web share intent. Copy the caption and link, then post from the app.',link:t('instagram')};return out};
function make(p,o={}){const id=crypto.randomBytes(4).toString('hex'),captions={};Object.keys(PLAT).forEach(k=>captions[k]=draft(p,o.tone,k).caption);
 return{id,pid:p.id,name:o.name||`${p.name} campaign`,headline:`${p.name}, ${inr(p.price)}`,tone:o.tone||'Friendly',captions,status:'draft',startAt:o.startAt||null,created:new Date().toISOString(),history:[{ts:new Date().toISOString(),s:'draft'}]}}
const STAT=['draft','approved','scheduled','live','ended'];
module.exports=async function(req,res,u,p,ctx){const{send,body,add,all,cl,KEY}=ctx,base=process.env.PUBLIC_URL||`http://${req.headers.host}`,cats=()=>rd(CF,[]),prods=()=>rd(PF,[]);
 // tracked redirect: logs a real click, then lands on the product with UTM params
 let m=p.match(/^\/r\/(\w+)\/(\w+)$/);if(m){const c=cats().find(x=>x.id==m[1]);if(!c||!PLAT[m[2]]){res.writeHead(404);res.end('Unknown link');return true}
  add('events',{type:'social_click',cid:c.id,platform:m[2],pid:String(c.pid),ua:cl(req.headers['user-agent'])});
  res.writeHead(302,{Location:`/?pid=${c.pid}&utm_source=${m[2]}&utm_medium=social&utm_campaign=${c.id}#shop`});res.end();return true}
 if(!p.startsWith('/api/'))return false;
 if(p=='/api/products'){send(res,200,prods());return true}
 if(p=='/api/social/feed'){// only approved/live campaigns, real catalogue data, no invented engagement
  const pr=prods();send(res,200,cats().filter(c=>['approved','scheduled','live'].includes(c.status)).map(c=>({id:c.id,name:c.name,caption:c.captions.instagram,product:pr.find(x=>x.id==c.pid),shop:`/r/${c.id}/website`})));return true}
 if(!p.startsWith('/api/admin/'))return false;
 if((req.headers['x-admin-key']||'')!==KEY){send(res,401,{error:'unauthorised'});return true}
 const id=(p.match(/^\/api\/admin\/campaigns\/(\w+)/)||[])[1],list=cats(),c=list.find(x=>x.id==id),st=(c,s)=>{c.status=s;c.history.push({ts:new Date().toISOString(),s})};
 if(p=='/api/admin/products'&&req.method=='POST'){const b=await body(req),pr=prods();// new product -> auto-created DRAFT campaign (never auto-published)
  if(!cl(b.name)||!(+b.price>0))return send(res,400,{error:'name and positive price required'})||true;
  const np={id:Math.max(0,...pr.map(x=>x.id))+1,name:cl(b.name),price:+b.price,cat:cl(b.cat||'other'),tags:[].concat(b.tags||[]).slice(0,8).map(cl),eco:+b.eco||0,rating:0,img:/^https?:|^images\//.test(b.img||'')?b.img:''};
  pr.push(np);wr(PF,pr);const camp=make(np,{tone:b.tone});list.push(camp);wr(CF,list);send(res,200,{product:np,campaign:camp});return true}
 if(p=='/api/admin/campaigns'&&req.method=='GET'){send(res,200,list.map(c=>({...c,links:shareLinks(c,base)})));return true}
 if(p=='/api/admin/campaigns'&&req.method=='POST'){const b=await body(req),pr=prods().find(x=>x.id==b.pid);if(!pr)return send(res,400,{error:'unknown product'})||true;
  const n=make(pr,b);list.push(n);wr(CF,list);send(res,200,n);return true}
 if(id&&!c){send(res,404,{error:'campaign not found'});return true}
 if(id&&req.method=='PUT'){const b=await body(req);if(c.status!='draft')return send(res,409,{error:'only drafts can be edited'})||true;
  if(b.name)c.name=cl(b.name);if(b.headline)c.headline=cl(b.headline);if(b.startAt!==undefined)c.startAt=b.startAt;
  if(b.captions)Object.keys(PLAT).forEach(k=>{if(typeof b.captions[k]=='string')c.captions[k]=b.captions[k].slice(0,PLAT[k].max)});wr(CF,list);send(res,200,c);return true}
 if(id&&req.method=='DELETE'){wr(CF,list.filter(x=>x.id!=id));send(res,200,{ok:1});return true}
 if(id&&/\/approve$/.test(p)){if(c.status!='draft')return send(res,409,{error:'already '+c.status})||true;st(c,c.startAt&&new Date(c.startAt)>new Date()?'scheduled':'approved');wr(CF,list);send(res,200,{...c,links:shareLinks(c,base)});return true}
 if(id&&/\/regenerate$/.test(p)){const b=await body(req),pr=prods().find(x=>x.id==c.pid);if(c.status!='draft')return send(res,409,{error:'only drafts can be edited'})||true;c.tone=b.tone||c.tone;Object.keys(PLAT).forEach(k=>c.captions[k]=draft(pr,c.tone,k).caption);wr(CF,list);send(res,200,c);return true}
 if(p=='/api/admin/analytics'){const ev=all('events'),od=all('orders'),pr=prods();const out=list.map(c=>{const e=ev.filter(x=>x.cid==c.id),o=od.filter(x=>x.cid==c.id);const byP={};e.filter(x=>x.type=='social_click').forEach(x=>byP[x.platform]=(byP[x.platform]||0)+1);
  return{id:c.id,name:c.name,status:c.status,clicks:e.filter(x=>x.type=='social_click').length,clicksByPlatform:byP,visits:e.filter(x=>x.type=='campaign_visit').length,addToBag:e.filter(x=>x.type=='add_to_bag').length,orders:o.length,orderItemUnits:o.reduce((s,x)=>s+JSON.parse(x.items||'[]').reduce((a,i)=>a+i[1],0),0)}});
  send(res,200,{note:'Counts come from recorded events only. Shares are not countable: platforms do not report them back.',campaigns:out});return true}
 return false};
