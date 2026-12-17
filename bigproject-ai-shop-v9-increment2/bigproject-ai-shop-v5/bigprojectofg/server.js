// Zero-dependency backend. Run: node server.js  ->  http://localhost:3000
const http=require('http'),fs=require('fs'),path=require('path'),dns=require('dns').promises;
const PORT=process.env.PORT||3000,KEY=process.env.ADMIN_KEY||require('crypto').randomBytes(9).toString('hex'),DATA=path.join(__dirname,'data');
fs.mkdirSync(DATA,{recursive:true});
const F=n=>path.join(DATA,n+'.jsonl'),add=(n,o)=>fs.appendFileSync(F(n),JSON.stringify({ts:new Date().toISOString(),...o})+'\n');
const all=n=>fs.existsSync(F(n))?fs.readFileSync(F(n),'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)):[];
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const cl=s=>String(s==null?'':s).slice(0,300);
const send=(res,c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
const body=req=>new Promise(r=>{let b='';req.on('data',c=>{b+=c;if(b.length>2e4)req.destroy()});req.on('end',()=>{try{r(JSON.parse(b||'{}'))}catch{r({})}})});
const hits={};const limited=ip=>{const m=Math.floor(Date.now()/6e4),k=ip+m;hits[k]=(hits[k]||0)+1;return hits[k]>90};
// ---- web price scraping (SSRF-safe) ----
const priv=ip=>/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1|f[cd]|fe80)/i.test(ip);
async function safeUrl(u){const x=new URL(u);if(!/^https?:$/.test(x.protocol))throw new Error('bad url');const a=await dns.lookup(x.hostname,{all:true});if(a.some(r=>priv(r.address)))throw new Error('blocked address');return x.href}
async function get(u){for(let i=0;i<4;i++){u=await safeUrl(u);const r=await fetch(u,{redirect:'manual',signal:AbortSignal.timeout(9000),headers:{'User-Agent':'Mozilla/5.0 (compatible; PriceCompareBot/1.0)','Accept-Language':'en-IN,en'}});
 if(r.status>=300&&r.status<400&&r.headers.get('location')){u=new URL(r.headers.get('location'),u).href;continue}
 if(!r.ok)throw new Error('site returned '+r.status);return[(await r.text()).slice(0,1.5e6),u]}throw new Error('too many redirects')}
function parse(html,url){let name,price,img,cur;
 for(const m of html.matchAll(/<script[^>]+ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){try{(function w(o){if(!o||typeof o!='object')return;if(Array.isArray(o))return o.forEach(w);
  if(/Product/.test([].concat(o['@type']).join())){name=name||o.name;img=img||[].concat(o.image)[0];const of=[].concat(o.offers||[])[0]||{};price=price||of.price||of.lowPrice||(of.priceSpecification||{}).price;cur=cur||of.priceCurrency}Object.values(o).forEach(w)})(JSON.parse(m[1]))}catch{}}
 const meta=p=>(html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]*content=["']([^"']+)`,'i'))||[])[1];
 name=name||meta('og:title')||(html.match(/<title>([^<]+)/i)||[])[1];price=price||meta('product:price:amount')||meta('og:price:amount');cur=cur||meta('product:price:currency')||meta('og:price:currency');
 if(!price){const m=html.match(/(?:₹|Rs\.?|INR|\$)\s?([\d,]+(?:\.\d+)?)/);if(m){price=m[1];cur=cur||(/\$/.test(m[0])?'USD':'INR')}}
 price=price?parseFloat(String(price).replace(/,/g,'')):null;
 return{name:cl(name).trim(),price:isFinite(price)?price:null,currency:cur||'INR',image:img||meta('og:image')||null,url,site:new URL(url).hostname.replace(/^www\./,'')}}
const qOf=(name,url)=>{let s=name||'';if(!s){try{s=new URL(url).pathname.split('/').filter(a=>/[a-z]{3,}.*-/i.test(a))[0]||''}catch{}}
 s=s.split(/\s[|–—]\s|\s-\s/)[0].replace(/[-_+]/g,' ').replace(/\b(buy|online|at best price|price in india)\b/ig,'').replace(/\s+/g,' ').trim();return s.split(' ').slice(0,9).join(' ')};
const STORES=[['Amazon.in','https://www.amazon.in/s?k='],['Flipkart','https://www.flipkart.com/search?q='],['Nykaa','https://www.nykaa.com/search/result/?q='],['Myntra','https://www.myntra.com/'],['Croma','https://www.croma.com/searchB?q='],['Google Shopping','https://www.google.com/search?tbm=shop&q=']];
const stats=()=>{const ev=all('events'),c=(t)=>ev.filter(e=>e.type==t),top={};c('view_product').forEach(e=>top[e.name]=(top[e.name]||0)+1);
 return{visitors:new Set(ev.map(e=>e.vid)).size,visits:c('visit').length,productViews:c('view_product').length,signups:all('users').length,
 topProducts:Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,10),recent:ev.slice(-40).reverse(),users:all('users').slice(-50).reverse()}};
http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x'),p=u.pathname,ip=req.socket.remoteAddress;
 try{if(p.startsWith('/api/')&&limited(ip))return send(res,429,{error:'slow down'});
  const cx={send,body,add,all,cl,KEY};if(await require('./social')(req,res,u,p,cx)||await require('./orders').route(req,res,u,p,cx))return;
  if(p.startsWith('/api/')){
  if(p=='/api/order'&&req.method=='POST'){const b=await body(req),it=Object.entries(b.items||{}).filter(([k,q])=>/^\d+$/.test(k)&&Number.isInteger(q)&&q>0&&q<=10);
   if(!it.length||!cl(b.name)||!/^\S+@\S+\.\S+$/.test(b.email||'')||!cl(b.phone)||!cl(b.address))return send(res,400,{error:'Name, valid email, phone, address and at least one item are required'});
   const pr=require('./orders').price(it);if(pr.error)return send(res,400,{error:pr.error});const id='TGC'+Date.now().toString(36).toUpperCase();add('orders',{id,total:pr.total,vid:cl(b.vid),name:cl(b.name),email:cl(b.email).toLowerCase(),phone:cl(b.phone),address:cl(b.address),cid:cl(b.cid),items:JSON.stringify(it)});return send(res,200,{id,total:pr.total})}
  if(p=='/api/chat'&&req.method=='POST'){const key=process.env.ANTHROPIC_API_KEY;if(!key)return send(res,503,{error:'no_key'});const b=await body(req);
   const msgs=(Array.isArray(b.messages)?b.messages:[]).slice(-8).map(m=>({role:m.role=='assistant'?'assistant':'user',content:String(m.content||'').slice(0,500)}));if(!msgs.length||msgs[msgs.length-1].role!='user')return send(res,400,{error:'bad request'});
   const cat=JSON.stringify((Array.isArray(b.catalog)?b.catalog:[]).slice(0,40).map(x=>({id:x.id,name:cl(x.name),price:+x.price,rating:+x.rating,eco:+x.eco,category:cl(x.category),tags:[].concat(x.tags||[]).slice(0,8).map(cl)})));
   try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(20000),headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:process.env.CLAUDE_MODEL||'claude-sonnet-4-6',max_tokens:500,system:'You are the shopping assistant for Two Good Co, an Indian home-fragrance and wellness shop. Recommend ONLY products from this catalog (prices in INR): '+cat+'. Never invent products, prices or stock. Be concise. If nothing fits, say so and suggest the closest options.',messages:msgs})}),d=await r.json();
    if(!r.ok)return send(res,502,{error:(d.error&&d.error.message)||'AI provider error'});return send(res,200,{reply:(d.content||[]).filter(c=>c.type=='text').map(c=>c.text).join('\n')})}catch(e){return send(res,502,{error:'AI request failed: '+e.message})}}
  if(p=='/api/track'&&req.method=='POST'){const b=await body(req);add('events',{vid:cl(b.vid),type:cl(b.type),cid:cl(b.cid),pid:cl(b.pid),name:cl(b.name),ids:cl(b.ids),q:cl(b.q),page:cl(b.page),ua:cl(req.headers['user-agent'])});return send(res,200,{ok:1})}
  if(p=='/api/signup'&&req.method=='POST'){const b=await body(req);if(!/^\S+@\S+\.\S+$/.test(b.email||''))return send(res,400,{error:'Valid email required'});
   if(all('users').some(x=>x.email==b.email.toLowerCase()))return send(res,200,{ok:1,existing:1});add('users',{vid:cl(b.vid),name:cl(b.name),email:cl(b.email).toLowerCase(),phone:cl(b.phone)});return send(res,200,{ok:1})}
  if(p=='/api/compare'){const urls=(u.searchParams.get('urls')||'').split(/\s+/).filter(Boolean).slice(0,4);add('events',{type:'compare',q:cl(urls.join(' '))});
   const items=await Promise.all(urls.map(async x=>{try{const[h,f]=await get(x);return parse(h,f)}catch(e){return{url:x,error:e.message,price:null}}}));return send(res,200,{items})}
  if(p=='/api/related'){let o=null,q=cl(u.searchParams.get('q')),src=u.searchParams.get('url');
   if(src){try{const[h,f]=await get(src);o=parse(h,f)}catch(e){o={url:src,error:e.message}}q=qOf(o.name,src)}
   if(!q)return send(res,400,{error:'Could not read a product name from that link'});add('events',{type:'related',q:cl(q)});
   const enc=encodeURIComponent(q),links=STORES.map(([n,b])=>({store:n,url:n=='Myntra'?b+enc:b+enc}));
   if(!process.env.SERPAPI_KEY)return send(res,200,{origin:o,query:q,results:[],links,note:'no_key'});
   const r=await(await fetch(`https://serpapi.com/search.json?engine=google_shopping&gl=in&hl=en&q=${enc}&api_key=${process.env.SERPAPI_KEY}`,{signal:AbortSignal.timeout(12000)})).json();
   const results=(r.shopping_results||[]).slice(0,14).map(x=>({title:cl(x.title),price:x.extracted_price,source:cl(x.source),link:x.product_link||x.link,rating:x.rating,reviews:x.reviews,image:x.thumbnail,delivery:cl(x.delivery)})).filter(x=>x.price&&x.link);
   return send(res,200,{origin:o,query:q,results,links})}
  if(p=='/api/admin'){if((req.headers['x-admin-key']||'')!==KEY)return send(res,401,{error:'unauthorised'});return send(res,200,stats())}
  return send(res,404,{error:'not found'})}
  // static files (with Range support for video)
  let rel=decodeURIComponent(p);if(rel=='/')rel='/index.html';const fp=path.join(__dirname,rel);
  if(!fp.startsWith(__dirname)||/^\/(data|\.git|\.vscode|server\.js|social\.js|orders\.js)/.test(rel)||!fs.existsSync(fp)||fs.statSync(fp).isDirectory()){res.writeHead(404);return res.end('Not found')}
  const st=fs.statSync(fp),t=MIME[path.extname(fp)]||'application/octet-stream',r=req.headers.range;
  if(r){const[s,e]=r.replace('bytes=','').split('-'),a=+s||0,b=e?+e:st.size-1;res.writeHead(206,{'Content-Type':t,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':b-a+1});fs.createReadStream(fp,{start:a,end:b}).pipe(res)}
  else{res.writeHead(200,{'Content-Type':t,'Content-Length':st.size,'Accept-Ranges':'bytes'});fs.createReadStream(fp).pipe(res)}
 }catch(e){send(res,500,{error:e.message})}}).listen(PORT,()=>console.log(`Running: http://localhost:${PORT}   Admin: /admin.html and /social-admin.html (key: ${KEY}${process.env.ADMIN_KEY?'':' - random, set ADMIN_KEY to fix it'})`));
