// Vercel serverless endpoint: initialize Paystack hosted checkout.
const SERVICES = {
  "Swedish Massage":70000,"Deep-Tissue Massage":80000,"Thai Massage":85000,
  "Yoni Massage":85000,"Lingam Massage":85000,"Erotic Massage":85000,"Nuru Massage":100000,
  "4 Hands Erotic Massage":150000,"4 Hands Nuru Massage":180000,"4 Hands Yoni Massage":150000,
  "4 Hands Lingam Massage":150000,"4 Hands Swedish Massage":130000,"4 Hands Deep-Tissue Massage":140000,"Cuddle Therapy":150000
};
const DEPOSIT_PERCENT=30;
const CONFIG_ID=process.env.PIZZY_ANNOUNCEMENTS_EDGE_CONFIG_ID,TOKEN=process.env.VERCEL_API_TOKEN,TEAM="team_Ud4eedSc6LNBTh5ZRRfpqwAC";
async function checkAvailability(item){const url="https://api.vercel.com/v1/global-config/"+CONFIG_ID+"/items?teamId="+TEAM;const r=await fetch(url,{headers:{Authorization:"Bearer "+TOKEN,Accept:"application/json"}});if(!r.ok)throw Error("Could not check therapist availability");const rows=await r.json(),data=Object.fromEntries(rows.map(x=>[x.key,x.value])),list=Array.isArray(data.bookings)?data.bookings:[],active=["awaiting_deposit","awaiting_transfer_verification","payment_verified","confirmed"];return list.some(b=>b.therapist===item.therapist&&b.date===item.date&&b.time===item.time&&active.includes(b.status));}
async function saveBooking(item){const url="https://api.vercel.com/v1/global-config/"+CONFIG_ID+"/items?teamId="+TEAM,h={Authorization:"Bearer "+TOKEN,Accept:"application/json"};const r=await fetch(url,{headers:h});if(!r.ok)throw Error("Booking storage read failed");const rows=await r.json(),data=Object.fromEntries(rows.map(x=>[x.key,x.value])),list=Array.isArray(data.bookings)?data.bookings:[];list.unshift(item);const w=await fetch(url,{method:"PATCH",headers:{...h,"Content-Type":"application/json"},body:JSON.stringify({items:[{operation:"upsert",key:"bookings",value:list.slice(0,500)}]})});if(!w.ok)throw Error("Booking storage write failed");}

async function sendBookingNotification(item){
 const key=process.env.RESEND_API_KEY;if(!key)return;
 const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const lines=[["Booking reference",item.reference],["Client",item.clientName],["Phone",item.phone],["Email",item.email],["Therapist",item.therapist],["Service",item.service],["Appointment date",item.date],["Preferred time",item.time],["Location",item.location],["Regular price","₦"+Number(item.regularTotal).toLocaleString("en-NG")],["Discount",item.discountPercent+"% (₦"+Number(item.discountAmount).toLocaleString("en-NG")+")"],["Service total","₦"+Number(item.total).toLocaleString("en-NG")],["Deposit due","₦"+Number(item.deposit).toLocaleString("en-NG")],["Payment method","Paystack"],["Payment status","Awaiting deposit"],["Notes",item.notes||"None"]];
 const html="<h2>New booking request</h2><table cellpadding=\"7\" cellspacing=\"0\">"+lines.map(([k,v])=>"<tr><td><b>"+esc(k)+"</b></td><td>"+esc(v)+"</td></tr>").join("")+"</table>";
 const textBody="NEW BOOKING REQUEST\n"+lines.map(([k,v])=>k+": "+v).join("\n");
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from:"Pizzy De Masseur Bookings <bookings@mail.pizzydemasseur.com>",to:["officialpizzydemasseur@gmail.com"],subject:"New booking request: "+item.clientName+" — "+item.date,html,text:textBody})});
 if(!response.ok){const detail=await response.text();console.error("[booking-email] Resend error",response.status,detail.slice(0,500));}
}

module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST")return res.status(405).json({success:false,error:"Method not allowed."});
 const secret=process.env.PAYSTACK_SECRET_KEY;
 if(!secret)return res.status(503).json({success:false,error:"Online payments are not activated yet. Please contact us on WhatsApp to arrange your booking."});
 try{
  const body=typeof req.body==="string"?JSON.parse(req.body):(req.body||{});
  const name=String(body.clientName||"").trim(),phone=String(body.phone||"").trim(),therapist=String(body.therapist||"").trim(),secondTherapist=String(body.secondTherapist||"").trim(),email=String(body.email||"").trim().toLowerCase(),service=String(body.service||"").trim(),date=String(body.date||"").trim(),time=String(body.time||"").trim(),location=String(body.location||"").trim(),notes=String(body.notes||"").trim().slice(0,500);
  const therapistNames=[therapist,...(secondTherapist?[secondTherapist]:[])],fourHands=service.startsWith("4 Hands ");
  if(!name||name.length>100||!/^[+]?[0-9()\\s-]{8,24}$/.test(phone)||!therapistNames.every(t=>["Pizzy","Crème","Mark","James","Halima","Confidence","Deola","Joy","Adesewa","Goodness","Mitchel","Debbie","Grace","Henry","Dasola"].includes(t))||(fourHands?(!secondTherapist||secondTherapist===therapist):!!secondTherapist)||!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)||email.length>150||!date||!time||!location||location.length>180||!Object.prototype.hasOwnProperty.call(SERVICES,service))return res.status(400).json({success:false,error:"Please complete all required details and choose a listed massage service."});
  const chosen=new Date(date+"T00:00:00Z");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(chosen.getTime())||chosen.toISOString().slice(0,10)!==date||date<new Date().toISOString().slice(0,10))return res.status(400).json({success:false,error:"Please choose a valid date that is not in the past."});
  const standardTotal=SERVICES[service],regularTotal=therapistNames.includes("Pizzy")?Math.round(standardTotal*1.5):standardTotal,nowLagos=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()),promoActive=nowLagos>="2026-12-19"&&nowLagos<="2027-01-05",discountPercent=promoActive?15:0,total=promoActive?Math.round(regularTotal*.85):regularTotal,discountAmount=regularTotal-total,deposit=Math.ceil(total*DEPOSIT_PERCENT/100);
  if(CONFIG_ID&&TOKEN&&await checkAvailability({therapist:therapistNames.join(" + "),date,time}))return res.status(409).json({success:false,error:"This therapist already has a booking request for that date and time. Please choose another slot or therapist."});
  const host=String(req.headers["x-forwarded-host"]||req.headers.host||"").split(",")[0].trim();
  if(!host)return res.status(400).json({success:false,error:"Unable to determine secure checkout address."});
  const origin="https://"+host;
  const payload={email,amount:deposit*100,currency:"NGN",callback_url:origin+"/payment-success.html",metadata:{client_name:name,therapist,service,service_total_naira:total,standard_service_total_naira:regularTotal,discount_percent:discountPercent,discount_amount_naira:discountAmount,therapist_premium_percent:therapistNames.includes("Pizzy")?50:0,second_therapist:secondTherapist||null,deposit_percent:DEPOSIT_PERCENT,preferred_date:date,preferred_time:time,appointment_location:location,client_phone:phone,additional_notes:notes,custom_fields:[{display_name:"Customer name",variable_name:"customer_name",value:name},{display_name:"Massage service",variable_name:"massage_service",value:service}]}};
  const response=await fetch("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const result=await response.json();
  if(!response.ok||!result.status||!result.data||!result.data.authorization_url){const paystackMessage=String(result&&result.message||"Paystack rejected the checkout request.");console.error("[paystack-initialize] status="+response.status+" message="+paystackMessage);return res.status(502).json({success:false,error:"Paystack checkout could not start: "+paystackMessage+" Please check the payment settings or contact us on WhatsApp."});}
  if(CONFIG_ID&&TOKEN){const item={reference:result.data.reference,clientName:name,phone,email,therapist,secondTherapist:secondTherapist||null,service,date,time,location,notes,regularTotal,discountPercent,discountAmount,total,deposit,paymentMethod:"paystack",status:"awaiting_deposit",createdAt:new Date().toISOString(),adminNote:""};await saveBooking(item);await sendBookingNotification(item);}
  return res.status(200).json({success:true,authorization_url:result.data.authorization_url,reference:result.data.reference,amount_naira:deposit,deposit_percent:DEPOSIT_PERCENT});
 }catch(error){console.error("[initialize-payment]",error);return res.status(500).json({success:false,error:"We could not process this booking request. Please try again or contact us on WhatsApp."});}
};
