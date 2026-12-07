const CONFIG_ID=process.env.PIZZY_ANNOUNCEMENTS_EDGE_CONFIG_ID;
const READ_TOKEN=process.env.PIZZY_ANNOUNCEMENTS_READ_TOKEN;
export default async function handler(req,res){
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 if(!CONFIG_ID||!READ_TOKEN)return res.status(503).json({announcements:[],error:"Announcements are not configured yet."});
 try{
  const upstream=await fetch("https://global-config.vercel.com/"+CONFIG_ID+"/items?token="+encodeURIComponent(READ_TOKEN));
  if(!upstream.ok)throw new Error("Storage request failed");
  const data=await upstream.json();
  return res.status(200).setHeader("Cache-Control","s-maxage=60, stale-while-revalidate=300").json({announcements:Array.isArray(data.announcements)?data.announcements:[]});
 }catch(e){return res.status(502).json({error:"Unable to load announcements."});}
}