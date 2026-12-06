// Verify Paystack transaction server-side before showing payment success.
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
  const meta=tx.metadata||{},total=Number(meta.service_total_naira),percent=Number(meta.deposit_percent);
  if(!Number.isFinite(total)||!Number.isFinite(percent)||percent!==30||Math.ceil(total*percent/100)*100!==Number(tx.amount))return res.status(400).json({success:false,error:"The payment amount could not be matched to this booking. Please contact us."});
  return res.status(200).json({success:true,reference:tx.reference,amount_naira:tx.amount/100,booking:{client_name:meta.client_name||"",therapist:meta.therapist||"",service:meta.service||"",date:meta.preferred_date||"",time:meta.preferred_time||"",location:meta.appointment_location||""}});
 }catch(error){return res.status(502).json({success:false,error:"Unable to verify the payment right now. Please try again."});}
};
