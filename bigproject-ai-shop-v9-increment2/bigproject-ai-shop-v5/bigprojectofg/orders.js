// Server-side order pricing + status tracking. Only statuses an admin has actually recorded are ever shown.
const fs=require('fs'),path=require('path');
const FLOW=['Order Placed','Order Confirmed','Processing','Packed','Shipped','Out for Delivery','Delivered'],END=['Cancelled','Returned'];
const catalog=()=>JSON.parse(fs.readFileSync(path.join(__dirname,'data','catalog.json'),'utf8'));
// Prices come from the server catalogue, never from the browser.
exports.price=items=>{const cat=catalog();let total=0,lines=[];for(const[k,q]of items){const p=cat.find(x=>x.id==k);if(!p)return{error:'Unknown product '+k};lines.push({id:p.id,name:p.name,price:p.price,qty:q});total+=p.price*q}return{total,lines}};
const timeline=(o,st)=>[{status:'Order Placed',ts:o.ts},...st.filter(s=>s.id==o.id).map(s=>({status:s.status,ts:s.ts}))];
exports.route=async function(req,res,u,p,{send,body,add,all,cl,KEY}){
 if(p=='/api/order-status'){const id=cl(u.searchParams.get('id')),em=cl(u.searchParams.get('email')).toLowerCase(),o=all('orders').find(x=>x.id==id);
  if(!o||o.email!=em)return send(res,404,{error:'No order found for that ID and email'})||true; // same reply for both, so IDs can't be probed
  const t=timeline(o,all('order_status')),items=exports.price(JSON.parse(o.items||'[]'));
  send(res,200,{id:o.id,placed:o.ts,items:items.lines||[],total:o.total??null,payment:'Cash on delivery: unpaid until delivery',timeline:t,current:t[t.length-1].status,tracking:'No courier tracking number recorded',estimatedDelivery:null});return true}
 const m=p.match(/^\/api\/admin\/orders(?:\/(\w+)\/status)?$/);if(!m)return false;
 if((req.headers['x-admin-key']||'')!==KEY){send(res,401,{error:'unauthorised'});return true}
 const st=all('order_status');
 if(!m[1]){send(res,200,all('orders').map(o=>{const t=timeline(o,st);return{...o,items:undefined,lines:exports.price(JSON.parse(o.items||'[]')).lines,current:t[t.length-1].status}}).reverse());return true}
 const o=all('orders').find(x=>x.id==m[1]);if(!o){send(res,404,{error:'order not found'});return true}
 const b=await body(req),cur=timeline(o,st).pop().status,s=b.status;
 if(![...FLOW,...END].includes(s)||s=='Order Placed')return send(res,400,{error:'invalid status'})||true;
 const ok=END.includes(cur)?false:s=='Cancelled'?FLOW.indexOf(cur)<FLOW.indexOf('Shipped'):s=='Returned'?cur=='Delivered':cur=='Delivered'?false:FLOW.indexOf(s)>FLOW.indexOf(cur);
 if(!ok)return send(res,409,{error:`cannot move from ${cur} to ${s}`})||true;
 add('order_status',{id:o.id,status:s});send(res,200,{id:o.id,status:s});return true};
