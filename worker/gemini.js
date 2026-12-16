// Deploy as a Cloudflare Worker. Set GEMINI_API_KEY and GEMINI_MODEL as environment bindings.
function getSecret(env,name) { return env[name] || ""; }
function getApiKey(env) { return getSecret(env,"GOOGLE_API_KEY") || getSecret(env,"GEMINI_API_KEY"); }
function getAIClient(env) { const apiKey=getApiKey(env); return apiKey ? {apiKey,model:getSecret(env,"GEMINI_MODEL")} : null; }
const origin = "https://hainv-catu.github.io";
export default {
 async fetch(request, env) {
  const headers = {"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json","Vary":"Origin"};
  const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(request.headers.get("Origin")!==origin) return reply({error:"Forbidden"},403);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers});
  if(request.method!=="POST") return reply({error:"Method not allowed"},405);
  const client=getAIClient(env);
  if(!client || !client.model || !env.RATE_LIMITER) return reply({error:"Backend not configured"},503);
  try {
   const limit=await env.RATE_LIMITER.limit({key:request.headers.get("CF-Connecting-IP")||"unknown"});
   if(!limit.success) return reply({error:"Vui lòng thử lại sau."},429);
   const raw=await request.text();
   if(raw.length>12000) return reply({error:"Request too large"},413);
   const {message}=JSON.parse(raw);
   if(typeof message!=="string"||!message.trim()||message.length>2000) return reply({error:"Invalid message"},400);
   const result=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(client.model)+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":client.apiKey},body:JSON.stringify({systemInstruction:{parts:[{text:"Bạn là trợ lý HAITECH. Trả lời tiếng Việt, giải thích tài chính và tiết kiệm, không bịa lãi suất hiện hành, nêu giả định khi tính toán, không bảo đảm lợi nhuận."}]},contents:[{role:"user",parts:[{text:message}]}],generationConfig:{maxOutputTokens:800}})});
   if(!result.ok) return reply({error:"Dịch vụ AI tạm thời không khả dụng."},502);
   const data=await result.json();
   const answer=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("");
   return answer?reply({answer}):reply({error:"Không có câu trả lời."},502);
  } catch {return reply({error:"Không xử lý được yêu cầu."},400);}
 }
};
