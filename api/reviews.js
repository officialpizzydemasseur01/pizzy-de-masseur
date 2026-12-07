const CONFIG_ID=process.env.PIZZY_ANNOUNCEMENTS_EDGE_CONFIG_ID;
const VERCEL_API_TOKEN=process.env.VERCEL_API_TOKEN;
const TEAM_ID="team_Ud4eedSc6LNBTh5ZRRfpqwAC";
export default async function handler(req,res){
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 if(!CONFIG_ID||!VERCEL_API_TOKEN)return res.status(503).json({reviews:[],error:"Reviews unavailable"});
 try{
  const response=await fetch("https://api.vercel.com/v1/global-config/"+CONFIG_ID+"/items?teamId="+TEAM_ID,{headers:{Authorization:"Bearer "+VERCEL_API_TOKEN,Accept:"application/json"}});
  if(!response.ok)throw new Error("Global Config read failed: "+response.status);
  const rows=await response.json(),items=Object.fromEntries(rows.map(row=>[row.key,row.value]));
  const reviews=(Array.isArray(items.feedback)?items.feedback:[]).filter(f=>f.publishPermission===true&&["Service experience","Therapist feedback"].includes(f.category)&&Number(f.rating)>=1&&Number(f.rating)<=5&&typeof f.message==="string").map(f=>({name:f.name||"Anonymous",rating:Number(f.rating),message:f.message,submittedAt:f.submittedAt})).slice(0,60);
  return res.status(200).setHeader("Cache-Control","public, s-maxage=60, stale-while-revalidate=300").json({reviews});
 }catch(error){console.error("[reviews] read failed:",error?.message||error);return res.status(502).json({reviews:[],error:"Unable to load reviews"});}
}