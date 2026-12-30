;window.HAITECH_AI_ENDPOINT='https://haitech-ai.hainv25.workers.dev';
;(()=>{

const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function getAmount(s){
  const m=s.match(/(\d+(?:[.,]\d+)?)\s*(ty|trieu|nghin|ngan|dong|vnd|tr\b)/u);
  if(!m)return null;
  return Number(m[1].replace(',','.'))*({ty:1e9,trieu:1e6,tr:1e6,nghin:1e3,ngan:1e3,dong:1,vnd:1}[m[2]]);
}
function rateAnswer(q,data,selection={}){
  const s=norm(q);
  if(!/(lai suat|ngan hang|tiet kiem.*cao|gui.*cao|mb bank|vietcombank|bidv|vcb)/.test(s)||/lai suat\s+(la gi|nghia la gi)|trai phieu|co phieu|lai suat vay|lai suat dieu hanh|cong thuc|cach tinh|truoc han/.test(s)||/\d\s*%/.test(s))return null;
  const termMatch=s.match(/(\d+)\s*(thang|nam)\b/);
  const term=termMatch?Number(termMatch[1])*(termMatch[2]==='nam'?12:1):Number(selection.term)||12;
  const channel=/online|truc tuyen|qua app/.test(s)?'online':/tai quay|chi nhanh/.test(s)?'counter':selection.channel==='online'?'online':'counter';
  const requested=getAmount(s);
  const amount=requested>0?requested:Number(selection.amount)>0?Number(selection.amount):null;
  const today=selection.today||new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});
  const banks=Array.isArray(data?.banks)?data.banks:[];
  const named=banks.filter(b=>{const name=norm(b.name);return s.includes(name)||new RegExp('(?:^|\\s)'+b.id+'(?:\\s|$|[?,.!])').test(s);});
  const subset=named.length?named:banks;
  const rows=subset.flatMap(bank=>{
    const quote=bank.quotes?.[channel],rate=quote?.rates?.[term];
    if(!Number.isFinite(rate))return [];
    const age=(Date.parse(today)-Date.parse(quote.verified))/86400000;
    const matches=(!quote.maxExclusive||amount!==null&&amount<quote.maxExclusive)&&(!quote.minInclusive||amount!==null&&amount>=quote.minInclusive);
    return [{bank,quote,rate,fresh:!quote.archived&&age>=0&&age<=7,matches}];
  }).sort((a,b)=>b.rate-a.rate);
  const caption=term+' tháng, '+(channel==='online'?'gửi online':'gửi tại quầy')+(amount?' · '+amount.toLocaleString('vi-VN')+' đ':' · chưa nhập số tiền');
  if(!rows.length)return 'Bảng HAITECH chưa có mức phù hợp cho '+caption+'. Hãy chọn kỳ hạn/kênh khác và kiểm tra tại nguồn ngân hàng.';
  const eligible=rows.filter(r=>r.fresh&&r.matches&&amount!==null);
  const lines=rows.map(r=>r.bank.name+': '+r.rate.toLocaleString('vi-VN',{maximumFractionDigits:2})+'%/năm; đối chiếu '+(r.quote.verified||'chưa rõ')+(r.fresh?'':' (dữ liệu cũ/chưa xác minh gần đây)')+(r.matches?'':' (chưa xác nhận phù hợp số tiền)')+'\nNguồn: '+(r.quote.source||r.bank.url||'bảng HAITECH'));
  const summary=eligible.length>=2?'Trong các mức đủ điều kiện đối chiếu, khoảng '+eligible.at(-1).rate.toLocaleString('vi-VN')+'–'+eligible[0].rate.toLocaleString('vi-VN')+'%/năm. Mức cao hay thấp còn tùy kỳ hạn, điều kiện và mốc so sánh.':'Chưa đủ ít nhất 2 mức đã đối chiếu trong 7 ngày và phù hợp số tiền để kết luận lãi suất hôm nay cao hay thấp.';
  return 'Dữ liệu bảng HAITECH ('+caption+'):\n'+lines.join('\n\n')+'\n\n'+summary+'\nĐây là thông tin tham khảo, không phải báo giá trực tiếp hiện tại của ngân hàng.';
}
function currentRateAnswer(q){
  const data=typeof liveData!=='undefined'?liveData:window.bankData;
  return rateAnswer(q,data,{term:document.getElementById('bank-term')?.value,channel:document.getElementById('bank-channel')?.value,amount:document.getElementById('bank-amount')?.valueAsNumber});
}

const host=document.createElement('div'); document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>:host{position:fixed;right:18px;bottom:18px;z-index:99999;font:14px system-ui;color:#172b3b}button,input{font:inherit}button{cursor:pointer;border:0;border-radius:12px;background:#126c70;color:white;padding:12px}section{background:white;border:1px solid #ddd;border-radius:16px;box-shadow:0 8px 32px #0003;width:min(370px,calc(100vw - 66px));margin-bottom:8px;padding:14px}section[hidden]{display:none}#log{height:min(340px,40vh);overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}form{display:flex;gap:6px}input{min-width:0;flex:1;padding:8px;border:1px solid #aaa;border-radius:8px}small{display:block;margin:8px 0;color:#555}</style><section><strong>HAITECH • Trợ lý tài chính</strong><small>${window.HAITECH_AI_ENDPOINT?'Workers AI • có dữ liệu dự phòng':'Chế độ dữ liệu nội bộ'}</small><div id="log" role="log" aria-live="polite"></div><form><input aria-label="Câu hỏi" maxlength="2000" placeholder="Ví dụ: 100 triệu, 6%, 12 tháng" required><button>Gửi</button></form></section><button id="toggle" aria-expanded="true">💬 Ẩn / mở trợ lý AI</button>`;
const panel=root.querySelector('section'); if(window.matchMedia('(max-width: 760px)').matches){panel.hidden=true;root.querySelector('#toggle').setAttribute('aria-expanded','false');} const log=root.querySelector('#log'), toggle=root.querySelector('#toggle'), input=root.querySelector('input');
function add(who,msg){const p=document.createElement('p');p.textContent=who+': '+msg;log.append(p);log.scrollTop=log.scrollHeight;}
toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)input.focus();};
add('HAITECH','Xin chào! Tôi có thể tính lãi tiết kiệm đơn hoặc kép, giải thích rút trước hạn và tra cứu bảng lãi suất HAITECH có ghi nguồn và ngày đối chiếu.');
root.querySelector('form').onsubmit=async e=>{e.preventDefault();const q=input.value.trim();if(!q)return;input.value='';add('Bạn',q);
const basic=norm(q);const hasInputs=Boolean(getAmount(basic)&&/\d+(?:[.,]\d+)?\s*%/.test(basic)&&/\d+(?:[.,]\d+)?\s*(thang|nam)/.test(basic));
const direct=currentRateAnswer(q);if(direct){add('HAITECH • Dữ liệu',direct);return;}
const endpoint=window.HAITECH_AI_ENDPOINT;
if(endpoint&&!hasInputs){const button=root.querySelector('form button');button.disabled=true;try{const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q}),signal:AbortSignal.timeout(25000)});const data=await response.json();if(!response.ok||typeof data.answer!=='string')throw new Error('AI unavailable');add('HAITECH AI',data.answer);return;}catch{add('HAITECH','AI tạm thời không khả dụng hoặc đã hết hạn mức; chuyển sang chế độ dữ liệu nội bộ.');}finally{button.disabled=false;}}
const s=norm(q);const principal=getAmount(s),rate=s.match(/(\d+(?:[.,]\d+)?)\s*%/),term=s.match(/(\d+(?:[.,]\d+)?)\s*(thang|nam)/u);const n=x=>Number(x.replace(',','.'));let a;
if(principal>0&&rate&&term&&!s.includes('truoc han')){const p=principal,r=n(rate[1])/100,t=n(term[1])/(term[2]==='thang'?12:1);const interest=s.includes('kep')?p*((1+r/12)**(12*t)-1):p*r*t;const fmt=v=>Math.round(v).toLocaleString('vi-VN')+' đ';a=Number.isFinite(interest)&&r>=0&&r<=1&&t>0&&t<=50?'Lãi ước tính: '+fmt(interest)+'. Tổng cuối kỳ: '+fmt(p+interest)+'. Giả định lãi suất năm cố định, '+(s.includes('kep')?'ghép lãi hàng tháng':'lãi đơn')+', chưa tính phí.':'Vui lòng nhập kỳ hạn từ 0 đến 50 năm, lãi suất 0–100%/năm.';}
else if(s.includes('truoc han'))a='Rút trước hạn thường áp dụng lãi suất không kỳ hạn cho phần rút sớm, tùy điều khoản ngân hàng. Hãy sử dụng công cụ rút trước hạn trên HAITECH.';
else if(s.includes('ngan hang')||s.includes('lai suat'))a='Bạn có thể xem bảng lãi suất ngân hàng trên HAITECH để so sánh theo kỳ hạn. Hãy nêu ngân hàng, kỳ hạn và số tiền gửi để đối chiếu đúng điều kiện.';
else a='Hãy nhập số tiền, lãi suất năm và kỳ hạn, ví dụ: 100 triệu, 6%, 12 tháng. Thêm từ lãi kép nếu muốn ghép lãi hàng tháng.';
add('HAITECH',a);};
})();
