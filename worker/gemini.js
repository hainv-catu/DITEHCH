// HAITECH: Cloudflare Workers AI on the Workers Free plan.
const ORIGIN = 'https://hainv-catu.github.io';
const MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';
export default {
  async fetch(request, env) {
    const headers = {'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Content-Type':'application/json','Vary':'Origin','Cache-Control':'no-store'};
    const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
    if(request.headers.get('Origin')!==ORIGIN) return reply({error:'Forbidden'},403);
    if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
    if(request.method!=='POST') return reply({error:'Method not allowed'},405);
    if(!env.AI||!env.RATE_LIMITER) return reply({error:'Backend not configured'},503);
    let body;
    try {
      const raw=await request.text();
      if(raw.length>12000) return reply({error:'Request too large'},413);
      body=JSON.parse(raw);
    } catch {return reply({error:'Invalid JSON'},400);}
    const message=body?.message;
    if(typeof message!=='string'||!message.trim()||message.length>2000) return reply({error:'Invalid message'},400);
    try {
      const limit=await env.RATE_LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});
      if(!limit.success) return reply({error:'Vui lòng thử lại sau.'},429);
      const result=await env.AI.run(MODEL,{messages:[{role:'system',content:'Bạn là trợ lý tài chính HAITECH. Luôn trả lời bằng tiếng Việt rõ ràng và ngắn gọn. Giải thích kiến thức tài chính, tính lãi tiết kiệm theo giả định. Không bịa lãi suất hiện hành, không bảo đảm lợi nhuận, không tự nhận là cố vấn đầu tư. Nếu hỏi lãi suất hiện tại, hướng dẫn xem bảng lãi suất HAITECH có nguồn và ngày đối chiếu.'},{role:'user',content:message}],max_tokens:400,temperature:0.2});
      const answer=typeof result?.response==='string'?result.response.trim():'';
      return answer?reply({answer,provider:'Cloudflare Workers AI'}):reply({error:'Không có câu trả lời.'},502);
    } catch(error) {
      const code=String(error?.code||'UNKNOWN').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      console.warn('Workers AI request failed',code);
      return reply({error:'AI tạm thời không khả dụng hoặc đã hết hạn mức miễn phí.'},503);
    }
  }
};
