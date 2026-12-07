const CONFIG_ID=process.env.PIZZY_ANNOUNCEMENTS_EDGE_CONFIG_ID;
const VERCEL_API_TOKEN=process.env.VERCEL_API_TOKEN;
const TEAM_ID="team_Ud4eedSc6LNBTh5ZRRfpqwAC";
const API_BASE="https://api.vercel.com/v1/global-config/";
async function readItems(){
 const response=await fetch(API_BASE+CONFIG_ID+"/items?teamId="+TEAM_ID,{headers:{Authorization:"Bearer "+VERCEL_API_TOKEN,Accept:"application/json"}});
 if(!response.ok)throw new Error("Global Config read failed: "+response.status+" "+(await response.text()).slice(0,300));
 const rows=await response.json();
 if(!Array.isArray(rows))throw new Error("Unexpected Global Config items response");
 return Object.fromEntries(rows.map(row=>[row.key,row.value]));
}
export default async function handler(req,res){
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
 if(!CONFIG_ID||!VERCEL_API_TOKEN)return res.status(503).json({error:"Feedback is temporarily unavailable."});
 const {name,category,rating,message,website}=req.body||{};
 if(website)return res.status(200).json({ok:true});
 const cleanName=String(name||"").trim().slice(0,80),cleanCategory=String(category||"").trim(),cleanMessage=String(message||"").trim(),score=Number(rating);
 const categories=["Service experience","Therapist feedback","Website suggestion","Complaint or concern","Other"];
 if(!categories.includes(cleanCategory)||!Number.isInteger(score)||score<1||score>5||cleanMessage.length<8||cleanMessage.length>1500)return res.status(400).json({error:"Please complete the feedback category, rating and message."});
 const item={id:"fb-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),name:cleanName||"Anonymous",category:cleanCategory,rating:score,message:cleanMessage,contactPermission:req.body.permission==="yes",publishPermission:req.body.publishPermission==="yes"&&["Service experience","Therapist feedback"].includes(cleanCategory),submittedAt:new Date().toISOString()};
 try{
  const data=await readItems(),items=Array.isArray(data.feedback)?data.feedback:[];
  const saved=[item,...items].slice(0,300);
  const write=await fetch(API_BASE+CONFIG_ID+"/items?teamId="+TEAM_ID,{method:"PATCH",headers:{Authorization:"Bearer "+VERCEL_API_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({items:[{operation:"upsert",key:"feedback",value:saved}]})});
  if(!write.ok)throw new Error("Global Config write failed: "+write.status+" "+(await write.text()).slice(0,300));
  return res.status(201).json({ok:true,message:"Thank you. Your feedback has been sent privately to our team."});
 }catch(e){
  console.error("[feedback] submission failed:",e?.message||e);
  return res.status(502).json({error:"We couldn't save your feedback just now. Please try again shortly."});
 }
}