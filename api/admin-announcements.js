const CONFIG_ID=process.env.PIZZY_ANNOUNCEMENTS_EDGE_CONFIG_ID;
const ADMIN_PASSWORD=process.env.PIZZY_ANNOUNCEMENTS_ADMIN_PASSWORD;
const VERCEL_API_TOKEN=process.env.VERCEL_API_TOKEN;
const TEAM_ID="team_Ud4eedSc6LNBTh5ZRRfpqwAC";
const API_BASE="https://api.vercel.com/v1/global-config/";
function authorized(req){const h=req.headers.authorization||"";return h.startsWith("Bearer ")&&ADMIN_PASSWORD&&h.slice(7)===ADMIN_PASSWORD;}
async function readItems(){
 const r=await fetch(API_BASE+CONFIG_ID+"/items?teamId="+TEAM_ID,{headers:{Authorization:"Bearer "+VERCEL_API_TOKEN,Accept:"application/json"}});
 if(!r.ok)throw new Error("Global Config read failed: "+r.status);
 const rows=await r.json();if(!Array.isArray(rows))throw new Error("Unexpected Global Config response");
 return Object.fromEntries(rows.map(x=>[x.key,x.value]));
}
export default async function handler(req,res){
 if(!authorized(req))return res.status(401).json({error:"Admin authentication required."});
 if(!CONFIG_ID||!VERCEL_API_TOKEN)return res.status(503).json({error:"Admin storage is not configured."});
 if(req.method==="GET"){
  try{const d=await readItems();return res.status(200).json({announcements:Array.isArray(d.announcements)?d.announcements:[],feedback:Array.isArray(d.feedback)?d.feedback:[]});}
  catch(e){console.error("[admin] read failed:",e?.message||e);return res.status(502).json({error:"Unable to read announcements and feedback."});}
 }
 if(req.method!=="PUT"){res.setHeader("Allow","GET, PUT");return res.status(405).json({error:"Method not allowed"});}
 const items=req.body?.announcements;
 if(!Array.isArray(items)||items.length>100)return res.status(400).json({error:"Invalid announcement list."});
 const clean=items.map(a=>({id:String(a.id||""),title:String(a.title||"").slice(0,120),body:String(a.body||"").slice(0,2000),category:String(a.category||"Announcement").slice(0,40),status:a.status==="published"?"published":"draft",featured:!!a.featured,whatsapp:!!a.whatsapp,publishDate:String(a.publishDate||""),expiryDate:String(a.expiryDate||"")}));
 if(clean.some(a=>!a.id||!a.title||!a.body))return res.status(400).json({error:"Each announcement needs a title and message."});
 try{
  const r=await fetch(API_BASE+CONFIG_ID+"/items?teamId="+TEAM_ID,{method:"PATCH",headers:{Authorization:"Bearer "+VERCEL_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({items:[{operation:"upsert",key:"announcements",value:clean}]})});
  if(!r.ok)throw new Error("Global Config write failed: "+r.status+" "+(await r.text()).slice(0,300));
  return res.status(200).json({ok:true,announcements:clean});
 }catch(e){console.error("[admin] save failed:",e?.message||e);return res.status(502).json({error:"Could not save announcements. Check the Vercel API token permissions."});}
}