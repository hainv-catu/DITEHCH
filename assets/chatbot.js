;window.HAITECH_AI_ENDPOINT='https://haitech-ai.hainv25.workers.dev';
;(()=>{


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
const host=document.createElement('div'); document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>:host{position:fixed;right:18px;bottom:18px;z-index:99999;font:14px system-ui;color:#172b3b}button,input{font:inherit}button{cursor:pointer;border:0;border-radius:12px;background:#126c70;color:white;padding:12px}section{background:white;border:1px solid #ddd;border-radius:16px;box-shadow:0 8px 32px #0003;width:min(370px,calc(100vw - 66px));margin-bottom:8px;padding:14px}section[hidden]{display:none}#log{height:min(340px,40vh);overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}form{display:flex;gap:6px}input{min-width:0;flex:1;padding:8px;border:1px solid #aaa;border-radius:8px}small{display:block;margin:8px 0;color:#555}</style><section><strong>HAITECH • Trợ lý tài chính</strong><small>${window.HAITECH_AI_ENDPOINT?'AI hội thoại • kết nối dữ liệu HAITECH':'Chế độ dữ liệu nội bộ'}</small><div id="log" role="log" aria-live="polite"></div><form><input aria-label="Câu hỏi" maxlength="2000" placeholder="Ví dụ: 100 triệu, 6%, 12 tháng" required><button>Gửi</button></form></section><button id="toggle" aria-expanded="true">💬 Ẩn / mở trợ lý AI</button>`;
const panel=root.querySelector('section'); if(window.matchMedia('(max-width: 760px)').matches){panel.hidden=true;root.querySelector('#toggle').setAttribute('aria-expanded','false');} const log=root.querySelector('#log'), toggle=root.querySelector('#toggle'), input=root.querySelector('input');
function add(who,msg){const p=document.createElement('p');p.textContent=who+': '+msg;log.append(p);log.scrollTop=log.scrollHeight;}
toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)input.focus();};
add('HAITECH','Chào anh! Tôi có thể tra cứu lãi suất từng ngân hàng, tính tiền lãi và giải thích tài chính. Hỏi tự nhiên nhé, ví dụ: Nay lãi MB cao không?');

const history=[];let lastRate=null,busy=false;
const form=root.querySelector('form'),send=form.querySelector('button'),status=root.querySelector('small');
const selection=()=>({term:document.getElementById('bank-term')?.value,channel:document.getElementById('bank-channel')?.value,amount:document.getElementById('bank-amount')?.valueAsNumber});
function remember(role,content){history.push({role,content});if(history.length>12)history.splice(0,history.length-12);}
function reply(who,answer){add(who,answer);remember('assistant',answer);}
async function localData(){try{const response=await fetch('data/market.json',{cache:'no-store',signal:AbortSignal.timeout(5000)});if(response.ok){const data=await response.json();if(Array.isArray(data.banks))return data;}}catch{}return typeof liveData!=='undefined'?liveData:window.bankData;}
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return;const q=input.value.trim();if(!q)return;
 const previous=history.slice(-8);remember('user',q);input.value='';add('Bạn',q);
 const calc=calcReply(q);if(calc){reply('HAITECH • Máy tính',calc);return;}
 const rateQuery=parseRate(q,lastRate);if(rateQuery)lastRate=rateQuery;
 busy=true;send.disabled=true;status.textContent='HAITECH AI đang xử lý…';
 try{
 const response=await fetch(window.HAITECH_AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,history:previous.map(t=>({role:t.role,content:t.content.slice(0,700)})),selection:selection()}),signal:AbortSignal.timeout(35000)});
 const data=await response.json();if(!response.ok||typeof data.answer!=='string'||!data.answer.trim())throw new Error('AI unavailable');
 reply(data.provider==='HAITECH market data'?'HAITECH • Dữ liệu':data.provider==='HAITECH calculator'?'HAITECH • Máy tính':'HAITECH AI',data.answer);
 }catch{
 if(rateQuery){reply('HAITECH • Dữ liệu',renderRates(rateQuery,await localData(),selection()));}
 else{reply('HAITECH','AI tạm thời không khả dụng hoặc đã hết hạn mức miễn phí. Tôi vẫn có thể tra cứu bảng lãi suất và tính tiền lãi.');}
 }finally{busy=false;send.disabled=false;status.textContent='AI hội thoại • kết nối dữ liệu HAITECH';input.focus();}
};
})();
