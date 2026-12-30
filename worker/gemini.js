// HAITECH: Workers AI + trusted market data + conversation memory.
const ORIGIN='https://hainv-catu.github.io';
const MARKET=ORIGIN+'/DITEHCH/data/market.json';
const MODEL='@cf/google/gemma-4-26b-a4b-it';
const BACKUP='@cf/meta/llama-3.1-8b-instruct-fast';

const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ').trim();
const aliases={mb:['mb','mbbank','mb bank','quan doi'],vcb:['vcb','vietcombank','ngoai thuong'],bidv:['bidv'],acb:['acb','a chau'],tcb:['tcb','techcombank'],vpb:['vpb','vpbank'],stb:['stb','sacombank']};
const words=(s,term)=>(' '+s.replace(/[^a-z0-9]+/g,' ')+' ').includes(' '+term+' ');
function getAmount(s){const m=norm(s).match(/(\d+(?:[.,]\d+)?)\s*(ty|trieu|tr|nghin|ngan|dong|vnd)\b/u);return m?Number(m[1].replace(',','.'))*({ty:1e9,trieu:1e6,tr:1e6,nghin:1e3,ngan:1e3,dong:1,vnd:1}[m[2]]):null;}
function getTerm(s){const m=norm(s).match(/(\d+)\s*(thang|nam)\b/);return m?Number(m[1])*(m[2]==='nam'?12:1):null;}
function parseRate(q,previous=null){
 const s=norm(q),ids=Object.keys(aliases).filter(id=>aliases[id].some(a=>words(s,a)));
 const term=getTerm(s),amount=getAmount(s),channel=/online|truc tuyen|qua app/.test(s)?'online':/tai quay|chi nhanh/.test(s)?'counter':null;
 const excluded=/lai (don|kep)|cong thuc|truoc han|lai suat (la gi|nghia la gi|vay|dieu hanh)|trai phieu|co phieu|lai vay|fed|vay tien|vay mua|la gi|giai thich/.test(s)||/\d\s*%/.test(s);
 if(excluded)return null;
 const explicit=/lai suat|lai ngan hang|lai tiet kiem|tiet kiem.*cao|gui.*cao|ngan hang nao|so sanh.*lai/.test(s)||ids.length>0&&(/(?:^| )lai(?: |$)|bao nhieu|cao|thap|tiet kiem|gui|hom nay|nay|ky han|so sanh/.test(s)||s.split(' ').length<=2);
 const follow=previous&&(/^(dua|cho|liet ke|hien thi|gui|xem|noi|bao|tiep|con|the|vay|thi|co|ok|uh|roi)\b/.test(s)||term!==null||amount!==null||channel!==null||ids.length>0||/cao (k|khong)|bao nhieu|chi tiet/.test(s));
 if(!explicit&&!follow)return null;
 const inherit=Boolean(previous&&(follow||(!ids.length&&(term||channel||amount)))&&!/ngan hang nao|tat ca|cac ngan hang/.test(s));
 return {ids:ids.length?ids:inherit?previous.ids:[],term:term??(inherit?previous.term:null),channel:channel??(inherit?previous.channel:null),amount:amount??(inherit?previous.amount:null),compare:/cao|thap|so sanh|tot nhat/.test(s)||(inherit&&previous.compare)||false};
}
function renderRates(query,data,options={}){
 const banks=Array.isArray(data?.banks)?data.banks:[];
 const today=options.today||new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});
 const amount=query.amount??(Number(options.amount)>0?Number(options.amount):null);
 const isNamed=query.ids.length>0,chosen=isNamed?banks.filter(b=>query.ids.includes(b.id)):banks;
 if(!chosen.length)return 'Chưa có biểu lãi suất phù hợp trong dữ liệu HAITECH. Hãy xác nhận tên ngân hàng hoặc thử ngân hàng khác.';
 const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
 const channelName=c=>c==='online'?'Online':'Tại quầy';
 const termsExplicit=query.term!==null;
 const term=query.term??(isNamed?null:(Number(options.term)||12));
 const fixedChannel=query.channel??(isNamed?null:(options.channel==='counter'?'counter':'online'));
 const groups=[];
 for(const bank of chosen){
  for(const [channel,quote] of Object.entries(bank.quotes||{})){
   if(fixedChannel&&channel!==fixedChannel)continue;
   const available=Object.entries(quote.rates||{}).filter(([m,r])=>Number.isFinite(r)&&(!term||Number(m)===term)).sort((a,b)=>Number(a[0])-Number(b[0]));
   if(!available.length)continue;
   const age=(Date.parse(today)-Date.parse(quote.verified))/86400000;
   const fresh=!quote.archived&&age>=0&&age<=7;
   const tierOk=amount!==null&&(!quote.maxExclusive||amount<quote.maxExclusive)&&(!quote.minInclusive||amount>=quote.minInclusive);
   groups.push({bank,channel,quote,available,fresh,tierOk});
  }
 }
 if(!groups.length)return 'HAITECH chưa có mức lãi của '+(isNamed?chosen.map(b=>b.name).join(', '):'các ngân hàng')+' cho '+(term?term+' tháng':'kỳ hạn đã chọn')+(fixedChannel?' – '+channelName(fixedChannel):'')+'. Hãy thử kênh hoặc kỳ hạn khác; tôi không tự chuyển sang một sản phẩm khác.';
 const header=(isNamed?chosen.map(b=>b.name).join(', '):'Các ngân hàng')+' – '+(term?term+' tháng':'các kỳ hạn có dữ liệu')+(fixedChannel?' • '+channelName(fixedChannel):'')+'.';
 const lines=groups.map(g=>g.bank.name+' • '+channelName(g.channel)+'\n'+g.available.map(([m,r])=>m+' tháng: '+fmt(r)+'%/năm').join(' | ')+'\n'+(g.quote.label?.[0]||'')+'\nĐối chiếu: '+(g.quote.verified||'không rõ')+(!g.fresh?' (dữ liệu cũ, chưa xác minh lại)':'')+(amount!==null&&!g.tierOk?' • Không phù hợp số tiền đã nhập':'')+'\nNguồn: '+(g.quote.source||g.bank.url||'HAITECH'));
 let note='Mức lãi suất thực tế còn tùy điều kiện sản phẩm và thời điểm gửi.';
 if(groups.some(g=>!g.fresh))note='Có dữ liệu chưa được xác minh trong 7 ngày gần nhất; không thể khẳng định đây là lãi suất hôm nay.';
 if(query.compare&&isNamed)note+=' Chưa thể kết luận ngân hàng này cao hay thấp nếu không đối chiếu cùng kỳ hạn, kênh gửi và số tiền.';
 if(query.compare&&!isNamed){const fresh=groups.filter(g=>g.fresh&&g.tierOk&&g.available.length===1);if(fresh.length>=2&&term&&fixedChannel){const rates=fresh.map(g=>g.available[0][1]);note+=' Trong các biểu đủ điều kiện đối chiếu: '+fmt(Math.min(...rates))+'–'+fmt(Math.max(...rates))+'%/năm.';}else note+=' Chưa đủ dữ liệu mới và cùng điều kiện để kết luận mức cao/thấp.';}
 if(amount===null)note+=' Anh gửi bao nhiêu tiền'+(!term?' và kỳ hạn nào':'')+' để tôi so sánh hoặc tính lãi sát hơn?';
 return header+'\n\n'+lines.join('\n\n')+'\n\n'+note;
}
function calcReply(q){const s=norm(q),p=getAmount(s),rm=s.match(/(\d+(?:[.,]\d+)?)\s*%/),tm=s.match(/(\d+(?:[.,]\d+)?)\s*(thang|nam)\b/);if(!p||!rm||!tm||/truoc han|vay/.test(s))return null;const r=Number(rm[1].replace(',','.'))/100,t=Number(tm[1].replace(',','.'))/(tm[2]==='thang'?12:1);if(r<0||r>1||t<=0||t>50)return 'Vui lòng kiểm tra lại lãi suất hoặc kỳ hạn.';const compound=s.includes('kep'),interest=compound?p*((1+r/12)**(12*t)-1):p*r*t;const money=v=>Math.round(v).toLocaleString('vi-VN')+' đ';return 'Tiền lãi ước tính: '+money(interest)+'\nTổng cuối kỳ: '+money(p+interest)+'\nGiả định lãi suất năm cố định, '+(compound?'nhập lãi hằng tháng':'lãi đơn')+', chưa tính phí.';}

function historyOf(body){
 return Array.isArray(body.history)?body.history.slice(-8).filter(x=>x&&['user','assistant'].includes(x.role)&&typeof x.content==='string').map(x=>({role:x.role,content:x.content.slice(0,700)})):[];
}
async function marketData(){
 try{const res=await fetch(MARKET,{cf:{cacheTtl:60,cacheEverything:true},signal:AbortSignal.timeout(6000)});if(!res.ok)return null;const d=await res.json();return Array.isArray(d.banks)?d:null;}catch{return null;}
}
function marketSummary(data){return data?JSON.stringify({checked:data.checked,errors:data.errors,banks:data.banks.map(b=>({id:b.id,name:b.name,url:b.url,quotes:b.quotes}))}).slice(0,12500):'Không tải được bảng lãi suất. Không đưa ra số liệu hiện tại.';}
function answerOf(r){const v=r?.choices?.[0]?.message?.content??r?.response;return typeof v==='string'?v.trim():'';}
const SYSTEM='Bạn là HAITECH, trợ lý tài chính thông minh, thân thiện, trả lời tiếng Việt tự nhiên. Hiểu cách viết không dấu, lỗi gõ, từ viết tắt như k=không, MB=MB Bank, VCB=Vietcombank, tr=triệu. Dùng lịch sử hội thoại để hiểu câu tiếp nối như đưa ra đây, còn 6 tháng, tính tiếp. Không tự nhiên từ chối câu hỏi tài chính thông thường; nếu chưa rõ thì hỏi lại đúng một câu. Trả lời trực tiếp, ngắn gọn, phân biệt dữ liệu chính thức đã đối chiếu và dữ liệu cũ, không tự tạo số lãi suất hiện hành, không bảo đảm lợi nhuận hoặc tự nhận là cố vấn tài chính. Khi sử dụng bảng lãi suất, nêu kỳ hạn, kênh, điều kiện và ngày đối chiếu. Nếu không có dữ liệu thì nói rõ.';
export default {
 async fetch(request,env){
 const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Content-Type':'application/json','Vary':'Origin','Cache-Control':'no-store'};
 const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(request.headers.get('Origin')!==ORIGIN)return reply({error:'Forbidden'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return reply({error:'Method not allowed'},405);
 if(!env.AI||!env.RATE_LIMITER)return reply({error:'Backend not configured'},503);
 let body;try{const raw=await request.text();if(raw.length>16000)return reply({error:'Request too large'},413);body=JSON.parse(raw);}catch{return reply({error:'Invalid JSON'},400);}
 const message=body?.message;if(typeof message!=='string'||!message.trim()||message.length>2000)return reply({error:'Invalid message'},400);
 const history=historyOf(body);
 try{
 const limit=await env.RATE_LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});if(!limit.success)return reply({error:'Vui lòng thử lại sau.'},429);
 const calc=calcReply(message);if(calc)return reply({answer:calc,provider:'HAITECH calculator'});
 let prior=null;for(const turn of history){if(turn.role==='user'){const next=parseRate(turn.content,prior);if(next)prior=next;}}
 const rateQuery=parseRate(message,prior);
 const needsMarket=Boolean(rateQuery||prior&&/lai|gui|tiet kiem|ngan hang|bao nhieu|dua ra|so sanh/.test(norm(message))||/lai suat|ngan hang|tiet kiem/.test(norm(message)));
 const data=needsMarket?await marketData():null;
 if(rateQuery&&data){
   const options=body.selection&&typeof body.selection==='object'?body.selection:{};
   const answer=renderRates(rateQuery,data,options);
   return reply({answer,provider:'HAITECH market data'});
 }
 const system=SYSTEM+(needsMarket?'\nDữ liệu máy chủ HAITECH bên dưới là dữ liệu tham khảo, tuyệt đối không tự tạo số liệu. Trường verified là ngày đối chiếu, archived là dữ liệu lưu trữ. Hôm nay '+new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})+'\n'+marketSummary(data):'');
 const messages=[{role:'system',content:system},...history,{role:'user',content:message}];
 let answer='',model=MODEL;
 try{answer=answerOf(await env.AI.run(MODEL,{messages,max_completion_tokens:600,temperature:0.25,chat_template_kwargs:{enable_thinking:false}}));}catch{console.warn('Primary AI unavailable');}
 if(!answer){model=BACKUP;answer=answerOf(await env.AI.run(BACKUP,{messages,max_tokens:450,temperature:0.2}));}
 return answer?reply({answer,provider:'Cloudflare Workers AI',model}):reply({error:'Không có câu trả lời.'},502);
 }catch(error){console.warn('HAITECH request failed',String(error?.code||'UNKNOWN').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40));return reply({error:'AI tạm thời không khả dụng hoặc đã hết hạn mức miễn phí.'},503);}
 }
};
