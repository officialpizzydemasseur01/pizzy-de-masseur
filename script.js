const WHATSAPP_NUMBER = "2348095217988";
const BOOKING_MESSAGE = "Hello Pizzy De Masseur, I would like to enquire about a private mobile massage concierge appointment.";
document.querySelectorAll('[data-whatsapp]').forEach(a=>{a.href=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(BOOKING_MESSAGE)}`;a.target='_blank';a.rel='noopener noreferrer';});
const header=document.querySelector('.header');
const menuButton=document.querySelector('.menu-button');
const nav=document.querySelector('.navigation');
const drop=document.querySelector('.nav-drop');
function updateHeader(){header.classList.toggle('scrolled',window.scrollY>45)}
window.addEventListener('scroll',updateHeader,{passive:true});updateHeader();
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));});
drop.querySelector(':scope > a').addEventListener('click',e=>{if(window.matchMedia('(max-width:760px)').matches){e.preventDefault();drop.classList.toggle('expanded')}});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(!a.parentElement.classList.contains('nav-drop')){nav.classList.remove('open');menuButton.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}}));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menuButton.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.focus();}});

// Cinematic hero video transitions: each supplied clip fades into the next.
const heroVideos=[...document.querySelectorAll('.hero-video')];let active=0;let transitionTimer;
function playHero(index){heroVideos.forEach((v,i)=>{v.classList.toggle('active',i===index);if(i!==index){v.pause();}});active=index;const current=heroVideos[active];current.currentTime=0;const p=current.play();if(p&&p.catch)p.catch(()=>{});}
function nextHero(){playHero((active+1)%heroVideos.length)}
heroVideos.forEach((v,i)=>{v.addEventListener('ended',()=>{if(i===active)nextHero()});v.addEventListener('error',()=>{if(i===active)nextHero()})});
playHero(0);
// Safety fallback for browsers that do not fire video ended on autoplay clips.
function scheduleFallback(){clearTimeout(transitionTimer);transitionTimer=setTimeout(()=>{if(heroVideos[active].paused||heroVideos[active].ended)nextHero();scheduleFallback()},45000)}scheduleFallback();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){const v=heroVideos[active];if(v.paused)v.play().catch(()=>{})}});
// Subtle reveal-on-scroll transitions inspired by the reference site's editorial pacing.
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
document.getElementById('year').textContent=new Date().getFullYear();


/* Paystack deposit checkout. Service prices are checked again by the server. */
const SERVICE_PRICES={"Swedish Massage":70000,"Deep-Tissue Massage":80000,"Thai Massage":85000,"Yoni Massage":85000,"Lingam Massage":85000,"Erotic Massage":85000,"Nuru Massage":100000,"4 Hands Erotic Massage":150000,"4 Hands Nuru Massage":180000,"4 Hands Yoni Massage":150000,"4 Hands Lingam Massage":150000,"4 Hands Swedish Massage":130000,"4 Hands Deep-Tissue Massage":140000,"Cuddle Therapy":150000};
const appointmentForm=document.getElementById("appointment-form");
const appointmentDate=document.getElementById("appointment-date");
const depositPreview=document.getElementById("deposit-preview");
const paymentError=document.getElementById("payment-error");
function readableError(value,fallback){if(value instanceof Error&&value.message)return value.message;if(typeof value==="string"&&value.trim())return value;if(value&&typeof value==="object"){if(typeof value.message==="string"&&value.message)return value.message;if(typeof value.error==="string"&&value.error)return value.error;if(typeof value.error_description==="string"&&value.error_description)return value.error_description;if(typeof value.details==="string"&&value.details)return value.details;try{return JSON.stringify(value)}catch(_){}}return fallback;}
const payButton=document.getElementById("pay-deposit-button");
const serviceSelect=appointmentForm&&appointmentForm.querySelector('[name="service"]');
const therapistSelect=appointmentForm&&appointmentForm.querySelector('[name="therapist"]');
const secondTherapistField=document.getElementById("second-therapist-field");
const secondTherapistSelect=appointmentForm&&appointmentForm.querySelector('[name="secondTherapist"]');
const fourHandsServices=new Set(["4 Hands Erotic Massage","4 Hands Nuru Massage","4 Hands Yoni Massage","4 Hands Lingam Massage","4 Hands Swedish Massage","4 Hands Deep-Tissue Massage"]);
function isFourHandsService(service){return fourHandsServices.has(service);}
function updateFourHandsFields(){
 const active=isFourHandsService((serviceSelect?.value||"").split(" — ₦")[0]);
 if(secondTherapistField)secondTherapistField.hidden=!active;
 if(secondTherapistSelect){secondTherapistSelect.required=active;if(!active)secondTherapistSelect.value="";}
 if(therapistSelect&&secondTherapistSelect){[...secondTherapistSelect.options].forEach(o=>{o.disabled=!!o.value&&o.value===therapistSelect.value;});[...therapistSelect.options].forEach(o=>{o.disabled=!!o.value&&o.value===secondTherapistSelect.value;});}
}
function selectedTherapistNames(){const names=[therapistSelect?.value||""];if(isFourHandsService((serviceSelect?.value||"").split(" — ₦")[0]))names.push(secondTherapistSelect?.value||"");return names.filter(Boolean);}

const STANDARD_PRICES=SERVICE_PRICES;
const HOLIDAY_DISCOUNT=0.15;function holidayPromoActive(){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());return parts>="2026-12-19"&&parts<="2027-01-05";}function selectedServicePrice(service){const base=STANDARD_PRICES[service];if(!base)return 0;const regular=selectedTherapistNames().includes("Pizzy")?Math.round(base*1.5):base;return holidayPromoActive()?Math.round(regular*(1-HOLIDAY_DISCOUNT)):regular;}function selectedRegularPrice(service){const base=STANDARD_PRICES[service];return base?(selectedTherapistNames().includes("Pizzy")?Math.round(base*1.5):base):0;}
function updateServiceOptionPrices(){if(!serviceSelect)return;[...serviceSelect.options].forEach(option=>{const service=(option.value||"").split(" — ₦")[0];const base=STANDARD_PRICES[service];if(!base)return;const price=selectedServicePrice(service);option.textContent=service+" — "+naira(price);option.value=service+" — ₦"+price.toLocaleString("en-NG");});}
const naira=value=>"₦"+Number(value).toLocaleString("en-NG");
function updateDepositPreview(){
 if(!serviceSelect||!depositPreview)return;
 const service=(serviceSelect.value||"").split(" — ₦")[0];
 const total=selectedServicePrice(service);
 depositPreview.textContent="";
 if(!total){depositPreview.textContent="Choose a massage to see your 30% deposit.";return;}
 const regular=selectedRegularPrice(service);const totalLine=document.createElement("span");totalLine.textContent=holidayPromoActive()?"Regular price: "+naira(regular):"Service price: "+naira(total);if(holidayPromoActive()){const saving=document.createElement("span");saving.className="promo-saving";saving.textContent="Holiday discount (15%): −"+naira(regular-total);const discounted=document.createElement("strong");discounted.textContent="Discounted service total: "+naira(total);depositPreview.append(totalLine,saving,discounted);}else depositPreview.append(totalLine);const deposit=document.createElement("strong");deposit.textContent="Deposit due now (30%): "+naira(Math.ceil(total*.30));const balance=document.createElement("span");balance.textContent="Remaining balance: "+naira(total-Math.ceil(total*.30));depositPreview.append(deposit,balance);
}
if(appointmentDate){const now=new Date();appointmentDate.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);}

const paymentChoices=[...document.querySelectorAll('input[name="paymentMethod"]')];
const bankDetails=document.getElementById("bank-transfer-details");
const paymentInstructions=document.getElementById("payment-instructions");
function updatePaymentMethod(){
 const bank=paymentChoices.some(choice=>choice.checked&&choice.value==="bank");
 if(bankDetails)bankDetails.hidden=!bank;
 if(payButton)payButton.innerHTML=bank?'I have transferred — continue to WhatsApp <b>↗</b>':'Pay 30% deposit securely <b>↗</b>';
 if(paymentInstructions)paymentInstructions.textContent=bank?'Transfer the 30% deposit to the Moniepoint account shown above, then continue to WhatsApp and send your receipt. Your appointment is pending until payment is checked and availability is confirmed.':'You will be redirected to Paystack secure checkout. Your appointment is not confirmed until payment is verified and our team confirms availability. The remaining 70% is payable by arrangement.';
}
paymentChoices.forEach(choice=>choice.addEventListener("change",updatePaymentMethod));
updatePaymentMethod();

if(serviceSelect)serviceSelect.addEventListener("change",()=>{updateFourHandsFields();updateServiceOptionPrices();updateDepositPreview();});
if(therapistSelect)therapistSelect.addEventListener("change",()=>{updateFourHandsFields();updateServiceOptionPrices();updateDepositPreview();});
if(secondTherapistSelect)secondTherapistSelect.addEventListener("change",()=>{updateFourHandsFields();updateServiceOptionPrices();updateDepositPreview();});
updateFourHandsFields();
updateServiceOptionPrices();
updateDepositPreview();
if(appointmentForm)appointmentForm.addEventListener("submit",async event=>{
 event.preventDefault();
 if(!appointmentForm.reportValidity())return;
 const method=paymentChoices.find(choice=>choice.checked)?.value||"paystack";
 if(method==="bank"){
  const values=new FormData(appointmentForm);
  const service=(values.get("service")||"").split(" — ₦")[0];
  const total=selectedServicePrice(service),regular=selectedRegularPrice(service),deposit=total?Math.ceil(total*.30):0;
  const messageParts=["Hello Pizzy De Masseur, I have made / would like to confirm a bank transfer for my booking deposit.","Name: "+values.get("clientName"),"Therapists: "+[values.get("therapist"),values.get("secondTherapist")].filter(Boolean).join(" + "),"Service: "+service,"Regular price: "+naira(regular),"Holiday discount: 15%","Discounted service total: "+naira(total),"Deposit: "+naira(deposit),"Preferred date: "+values.get("date"),"Preferred time: "+values.get("time"),"Location: "+values.get("location"),"Please find my transfer receipt attached.","Account: Pizzy De Masseur, Moniepoint MFB, 8095217988."];
  try{
   const response=await fetch("/api/create-booking",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({clientName:values.get("clientName"),phone:values.get("phone"),email:values.get("email"),therapist:values.get("therapist"),secondTherapist:values.get("secondTherapist"),service,date:values.get("date"),time:values.get("time"),location:values.get("location"),notes:values.get("notes")})});
   const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||"We couldn't save this booking.");
   messageParts.push("Booking reference: "+result.reference,"Deposit to verify: "+naira(result.amount));
   window.location.assign("https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(messageParts.join("\n")));
  }catch(error){if(paymentError){paymentError.textContent=readableError(error,"Unable to save booking. Please try again.");paymentError.hidden=false;}}
  return;
 }
 if(paymentError){paymentError.hidden=true;paymentError.textContent="";}
 if(payButton){payButton.disabled=true;payButton.textContent="Connecting to secure checkout…";}
 const values=new FormData(appointmentForm);
 const payload={clientName:values.get("clientName"),phone:values.get("phone"),email:values.get("email"),service:(values.get("service")||"").split(" — ₦")[0],date:values.get("date"),time:values.get("time"),location:values.get("location"),notes:values.get("notes"),therapist:values.get("therapist"),secondTherapist:values.get("secondTherapist")};
 try{
  const response=await fetch("/api/initialize-payment",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
  const result=await response.json();
  if(!response.ok||!result.success||!result.authorization_url)throw new Error(result.error||"We could not start secure checkout.");
  window.location.assign(result.authorization_url);
 }catch(error){
  if(paymentError){paymentError.textContent=readableError(error,"Checkout is unavailable. Please contact us on WhatsApp.");paymentError.hidden=false;}
  if(payButton){payButton.disabled=false;payButton.innerHTML='Pay 30% deposit securely <b>↗</b>';}
 }
});
document.querySelectorAll("[data-feedback]").forEach(link=>{link.href="https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent("Hello Pizzy De Masseur, I would like to share feedback about my experience.");link.target="_blank";link.rel="noopener noreferrer";});
document.querySelectorAll("[data-membership]").forEach(link=>{const tier=link.getAttribute("data-membership");link.href="https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent("Hello Pizzy De Masseur, I would like to enquire about the "+tier+" VIP membership. Please share the current membership details and fees.");link.target="_blank";link.rel="noopener noreferrer";});

document.querySelectorAll("[data-select-therapist]").forEach(link=>link.addEventListener("click",()=>{const select=document.querySelector('[name="therapist"]');if(select){select.value=link.getAttribute("data-select-therapist");select.dispatchEvent(new Event("change"));}}));
(()=>{const cards=[...document.querySelectorAll(".therapist-grid .therapist-card")];const search=document.getElementById("therapist-search");const buttons=[...document.querySelectorAll("[data-therapist-filter]")];const status=document.getElementById("therapist-filter-status");if(!cards.length||!search||!status)return;let specialty="all";const apply=()=>{const q=search.value.trim().toLowerCase();let count=0;cards.forEach(card=>{const text=card.textContent.toLowerCase();const visible=(!q||text.includes(q))&&(specialty==="all"||text.includes(specialty.toLowerCase()));card.hidden=!visible;if(visible)count++;});status.textContent=count+" therapist"+(count===1?"":"s")+" shown.";};buttons.forEach(button=>button.addEventListener("click",()=>{specialty=button.dataset.therapistFilter;buttons.forEach(b=>{const active=b===button;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));});apply();}));search.addEventListener("input",apply);})();

/* WhatsApp-powered floating concierge chat */
(()=>{
 const panel=document.getElementById("wa-chat-panel");
 const launcher=document.querySelector(".wa-chat-launcher");
 if(!panel||!launcher)return;
 const close=panel.querySelector(".wa-chat-close");
 const input=document.getElementById("wa-chat-message");
 const form=document.getElementById("wa-chat-form");
 const openChat=()=>{panel.classList.add("is-open");panel.setAttribute("aria-hidden","false");launcher.setAttribute("aria-expanded","true");input.focus();};
 const closeChat=()=>{panel.classList.remove("is-open");panel.setAttribute("aria-hidden","true");launcher.setAttribute("aria-expanded","false");launcher.focus();};
 const send=(message)=>{const text=message.trim()||"Hello Pizzy De Masseur, I would like to make an enquiry.";window.open("https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(text),"_blank","noopener,noreferrer");};
 launcher.addEventListener("click",()=>panel.classList.contains("is-open")?closeChat():openChat());
 close.addEventListener("click",closeChat);
 panel.querySelectorAll("[data-wa-topic]").forEach(button=>button.addEventListener("click",()=>send("Hello Pizzy De Masseur, I would like to enquire about "+button.dataset.waTopic+". Please assist me.")));
 form.addEventListener("submit",event=>{event.preventDefault();send(input.value);});
 document.addEventListener("keydown",event=>{if(event.key==="Escape"&&panel.classList.contains("is-open"))closeChat();});
})();

/* Private client feedback form */
(()=>{const form=document.getElementById("client-feedback-form");if(!form)return;const status=document.getElementById("feedback-status"),button=form.querySelector('button[type="submit"]');form.addEventListener("submit",async e=>{e.preventDefault();if(!form.reportValidity())return;button.disabled=true;button.textContent="Sending securely…";status.className="feedback-status";status.textContent="Sending your private feedback…";const data=new FormData(form);const payload={name:data.get("name"),category:data.get("category"),rating:data.get("rating"),message:data.get("message"),website:data.get("website"),permission:data.get("permission"),publishPermission:data.get("publishPermission")};try{const response=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||"Unable to send feedback.");form.reset();status.className="feedback-status is-success";status.textContent=result.message||"Thank you. Your feedback has been received.";}catch(error){status.className="feedback-status is-error";status.textContent=error.message||"Please try again later.";}finally{button.disabled=false;button.innerHTML='Submit feedback <b>↗</b>';}});})();
/* Public news and announcements */
(async()=>{const host=document.getElementById("announcement-list");if(!host)return;const modal=document.getElementById("announcement-modal");const dateLabel=value=>{if(!value)return "";const d=new Date(value+"T00:00:00");return Number.isNaN(d.getTime())?"":d.toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"});};const closeModal=()=>{if(!modal)return;modal.hidden=true;modal.setAttribute("aria-hidden","true");};if(modal){modal.querySelectorAll("[data-announcement-close]").forEach(button=>button.addEventListener("click",closeModal));document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!modal.hidden)closeModal();});}try{const response=await fetch("/api/announcements",{headers:{Accept:"application/json"}});if(!response.ok)throw new Error("Unable to load announcements");const data=await response.json();const now=new Date().toISOString().slice(0,10);const items=(data.announcements||[]).filter(a=>a.status==="published"&&(!a.publishDate||a.publishDate<=now)&&(!a.expiryDate||a.expiryDate>=now)).sort((a,b)=>String(b.publishDate||"").localeCompare(String(a.publishDate||""))||Number(!!b.featured)-Number(!!a.featured));if(!items.length)return;host.innerHTML=items.map(a=>{const card=document.createElement("article");card.className="announcement-card"+(a.featured?" is-featured":"");const tag=document.createElement("span");tag.className="announcement-tag";tag.textContent=a.category||"Announcement";const title=document.createElement("h3");title.textContent=a.title||"";const body=document.createElement("p");body.textContent=a.body||"";const meta=document.createElement("div");meta.className="announcement-meta";meta.textContent=dateLabel(a.publishDate);card.append(tag,title,body,meta);if(a.whatsapp){const link=document.createElement("a");link.className="announcement-action";link.href="https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent("Hello, I saw your announcement: "+a.title+". Please share more details.");link.target="_blank";link.rel="noopener noreferrer";link.textContent="Enquire on WhatsApp";card.append(link);}return card.outerHTML;}).join("");const latest=items[0];if(modal&&latest&&latest.id){let dismissed=[];try{dismissed=JSON.parse(localStorage.getItem("pdm-dismissed-announcements")||"[]");if(!Array.isArray(dismissed))dismissed=[];}catch(_){dismissed=[];}if(!dismissed.includes(latest.id)){document.getElementById("announcement-modal-category").textContent=latest.category||"Announcement";document.getElementById("announcement-modal-title").textContent=latest.title||"A new update";document.getElementById("announcement-modal-body").textContent=latest.body||"";document.getElementById("announcement-modal-date").textContent=dateLabel(latest.publishDate);const action=document.getElementById("announcement-modal-action");if(latest.whatsapp){action.href="https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent("Hello, I saw your announcement: "+latest.title+". Please share more details.");action.hidden=false;}else action.hidden=true;modal.hidden=false;modal.setAttribute("aria-hidden","false");modal.querySelector("[data-announcement-close]").focus();modal.querySelectorAll("[data-announcement-close]").forEach(button=>button.addEventListener("click",()=>{try{localStorage.setItem("pdm-dismissed-announcements",JSON.stringify([...dismissed,latest.id]));}catch(_){}}));}}}catch(error){console.warn("Announcements could not be loaded",error);}})();

/* Public client reviews and Google Business Profile reviews */
(async()=>{
 const host=document.getElementById("public-reviews");
 if(host){
  try{
   const response=await fetch("/api/reviews",{headers:{Accept:"application/json"}});
   if(!response.ok)throw new Error("Reviews unavailable");
   const data=await response.json(),reviews=data.reviews||[];
   host.innerHTML="";
   if(!reviews.length){host.innerHTML='<p class="reviews-empty">Be among the first clients to share a public review.</p>';}
   else{
    const average=reviews.reduce((sum,r)=>sum+r.rating,0)/reviews.length;
    const summary=document.createElement("div");summary.className="review-summary";
    const avg=document.createElement("strong");avg.textContent=average.toFixed(1)+" / 5";
    const stars=document.createElement("div");stars.className="review-stars";stars.textContent="★★★★★";
    const count=document.createElement("small");count.textContent=reviews.length+" website client "+(reviews.length===1?"review":"reviews");
    summary.append(avg,stars,count);host.append(summary);
    reviews.forEach(r=>{
     const card=document.createElement("article");card.className="review-card";
     const rating=document.createElement("div");rating.className="review-stars";rating.textContent="★".repeat(r.rating)+"☆".repeat(5-r.rating);
     const quote=document.createElement("blockquote");quote.textContent="“"+r.message+"”";
     const author=document.createElement("div");author.className="review-author";author.textContent=r.name||"Anonymous";
     const date=document.createElement("div");date.className="review-date";date.textContent=r.submittedAt?new Date(r.submittedAt).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"}):"";
     card.append(rating,quote,author,date);host.append(card);
    });
   }
  }catch(error){host.innerHTML='<p class="reviews-empty">Website client reviews are temporarily unavailable.</p>';console.warn("Client reviews could not be loaded",error);}
 }
 const googleHost=document.getElementById("google-reviews-panel");
 if(!googleHost)return;
 try{
  const response=await fetch("/api/google-reviews",{headers:{Accept:"application/json"}});
  const data=await response.json();
  if(!response.ok||!data.configured)throw new Error(data.message||"Google reviews are not connected yet.");
  googleHost.innerHTML="";
  const summary=document.createElement("div");summary.className="google-review-summary";
  const score=document.createElement("strong");score.textContent=typeof data.rating==="number"?data.rating.toFixed(1)+" / 5":"Google";
  const stars=document.createElement("span");stars.className="review-stars";stars.textContent="★★★★★";
  const count=document.createElement("small");count.textContent=(data.userRatingCount||0)+" Google "+((data.userRatingCount||0)===1?"rating":"ratings");
  const brand=document.createElement("span");brand.className="google-source-label";brand.textContent="Google";
  summary.append(score,stars,count,brand);googleHost.append(summary);
  const reviews=Array.isArray(data.reviews)?data.reviews:[];
  if(!reviews.length){const empty=document.createElement("p");empty.className="reviews-empty";empty.textContent="No Google review text is available to display yet. You can still share your experience on Google.";googleHost.append(empty);}
  reviews.forEach(r=>{
   const card=document.createElement("article");card.className="google-review-card";
   const rating=document.createElement("div");rating.className="review-stars";const n=Math.max(0,Math.min(5,Number(r.rating)||0));rating.textContent="★".repeat(n)+"☆".repeat(5-n);
   const quote=document.createElement("blockquote");quote.textContent=r.text||"This reviewer left a rating without written comments.";
   const author=document.createElement("div");author.className="review-author";
   const authorLink=document.createElement("a");authorLink.textContent=r.authorName||"Google user";authorLink.href=r.authorUrl||data.googleMapsUri||"https://www.google.com/maps";authorLink.target="_blank";authorLink.rel="noopener noreferrer";author.append(authorLink);
   const date=document.createElement("div");date.className="review-date";date.textContent=r.publishTime?new Date(r.publishTime).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"}):"";
   const attribution=document.createElement("a");attribution.className="google-review-attribution";attribution.href=r.reviewUrl||data.googleMapsUri||"https://www.google.com/maps";attribution.target="_blank";attribution.rel="noopener noreferrer";attribution.textContent="View on Google";
   card.append(rating,quote,author,date,attribution);googleHost.append(card);
  });
  const source=document.createElement("p");source.className="google-review-source";source.textContent="Reviews supplied by Google. Google may return a limited selection of reviews.";googleHost.append(source);
 }catch(error){
  googleHost.innerHTML='<p class="reviews-empty">Google reviews will appear here once the Google Places connection is completed.</p>';
  console.info("Google reviews are not configured or temporarily unavailable:",error.message);
 }
})();


/* Client policies footer navigation */
(()=>{const footer=document.querySelector("footer .footer-main");if(!footer)return;const column=document.createElement("div");const heading=document.createElement("h4");heading.textContent="CLIENT INFORMATION";const link=document.createElement("a");link.href="policies.html";link.textContent="Privacy & booking policies";column.append(heading,link);footer.append(column);})();


/* Floating homepage banner: holiday offer plus the latest published announcement. */
(()=>{
 const bar=document.getElementById("floating-announcement");if(!bar)return;
 const title=document.getElementById("floating-announcement-title"),message=document.getElementById("floating-announcement-message"),link=document.getElementById("floating-announcement-link"),close=document.getElementById("floating-announcement-close");
 const lagosDate=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const promoActive=()=>lagosDate()>="2026-12-19"&&lagosDate()<="2027-01-05";
 const dismissed=()=>{try{return sessionStorage.getItem("pdm-floating-announcement-dismissed")==="1";}catch(_){return false;}};
 const show=()=>{if(!dismissed())bar.hidden=false;};
 if(promoActive()){title.textContent="HOLIDAY SPECIAL · 15% OFF";message.textContent="From 19 December 2026 to 5 January 2027, book directly on our website and enjoy 15% off your massage.";link.textContent="BOOK NOW ↗";link.href="#book";show();}
 close.addEventListener("click",()=>{bar.hidden=true;try{sessionStorage.setItem("pdm-floating-announcement-dismissed","1");}catch(_){}});
 fetch("/api/announcements",{headers:{Accept:"application/json"}}).then(r=>{if(!r.ok)throw new Error("Announcements unavailable");return r.json();}).then(data=>{
  const today=lagosDate();const items=(Array.isArray(data.announcements)?data.announcements:[]).filter(a=>a.status==="published"&&(!a.publishDate||a.publishDate<=today)&&(!a.expiryDate||a.expiryDate>=today)).sort((a,b)=>(b.publishDate||"").localeCompare(a.publishDate||""));
  const latest=items[0];if(!latest)return;
  title.textContent=latest.category?String(latest.category).toUpperCase()+" · "+latest.title:String(latest.title);
  message.textContent=String(latest.body||"");link.textContent="READ MORE ↗";link.href="#announcements";link.removeAttribute("target");show();
 }).catch(error=>console.warn("Floating announcement could not load",error));
})();
