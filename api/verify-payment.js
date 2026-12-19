// Verify Paystack transaction server-side and update the private booking record.
const CONFIG_ID=process.env.PIZZY_ANNOUNCEMENTS_EDGE_CONFIG_ID,TOKEN=process.env.VERCEL_API_TOKEN,TEAM="team_Ud4eedSc6LNBTh5ZRRfpqwAC";
async function markPaid(reference){if(!CONFIG_ID||!TOKEN)return;const url="https://api.vercel.com/v1/global-config/"+CONFIG_ID+"/items?teamId="+TEAM,h={Authorization:"Bearer "+TOKEN,Accept:"application/json"};const r=await fetch(url,{headers:h});if(!r.ok)throw Error("Booking storage read failed");const rows=await r.json(),data=Object.fromEntries(rows.map(x=>[x.key,x.value])),list=Array.isArray(data.bookings)?data.bookings:[],i=list.findIndex(b=>b.reference===reference);if(i<0)return;list[i]={...list[i],status:["confirmed","completed","cancelled"].includes(list[i].status)?list[i].status:"payment_verified",paymentVerifiedAt:new Date().toISOString()};const w=await fetch(url,{method:"PATCH",headers:{...h,"Content-Type":"application/json"},body:JSON.stringify({items:[{operation:"upsert",key:"bookings",value:list}]})});if(!w.ok)throw Error("Booking storage update failed");}
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="GET")return res.status(405).json({success:false,error:"Method not allowed."});
 const secret=process.env.PAYSTACK_SECRET_KEY;
 if(!secret)return res.status(503).json({success:false,error:"Online payment verification is not configured yet."});
 const reference=String((req.query&&req.query.reference)||"").trim();
 if(!reference||reference.length>100||!/^[A-Za-z0-9._-]+$/.test(reference))return res.status(400).json({success:false,error:"Invalid payment reference."});
 try{
  const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{headers:{Authorization:"Bearer "+secret,Accept:"application/json"}});
  const result=await response.json(),tx=result&&result.data;
  if(!response.ok||!result.status||!tx||tx.status!=="success"||tx.currency!=="NGN")return res.status(402).json({success:false,error:"This payment has not been verified as successful."});
  const meta=tx.metadata||{},total=Number(meta.service_total_naira),percent=Number(meta.deposit_percent),standard=Number(meta.standard_service_total_naira),discount=Number(meta.discount_amount_naira||0),discountPercent=Number(meta.discount_percent||0);
  if(!Number.isFinite(total)||!Number.isFinite(percent)||percent!==30||!Number.isFinite(standard)||!Number.isFinite(discount)||!Number.isFinite(discountPercent)||standard-discount!==total||![0,15].includes(discountPercent)||(discountPercent===15&&discount!==Math.round(standard*.15))||(discountPercent===0&&discount!==0)||Math.ceil(total*percent/100)*100!==Number(tx.amount))return res.status(400).json({success:false,error:"The payment amount could not be matched to this booking. Please contact us."});
  await markPaid(tx.reference);
  return res.status(200).json({success:true,reference:tx.reference,amount_naira:tx.amount/100,booking:{client_name:meta.client_name||"",therapist:meta.therapist||"",service:meta.service||"",date:meta.preferred_date||"",time:meta.preferred_time||"",location:meta.appointment_location||""}});
 }catch(error){return res.status(502).json({success:false,error:"Unable to verify the payment right now. Please try again."});}
};
