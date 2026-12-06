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

/* Direct appointment requests: the form prepares a WhatsApp message; no booking is confirmed until staff reply. */
const appointmentForm=document.getElementById('appointment-form');
const appointmentDate=document.getElementById('appointment-date');
if(appointmentDate){const now=new Date();const localToday=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);appointmentDate.min=localToday;}
if(appointmentForm){appointmentForm.addEventListener('submit',event=>{event.preventDefault();if(!appointmentForm.reportValidity())return;const values=new FormData(appointmentForm);const message=[
  'Hello Pizzy De Masseur, I would like to request an appointment.',
  'Name: '+values.get('clientName'),
  'Service: '+values.get('service'),
  'Preferred date: '+values.get('date'),
  'Preferred time: '+values.get('time'),
  'Location: '+values.get('location'),
  values.get('notes')?'Additional notes: '+values.get('notes'):'',
  'Please confirm availability and the final booking details. Thank you.'
].filter(Boolean).join('\n');window.open('https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');});}
document.querySelectorAll('[data-feedback]').forEach(link=>{link.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent('Hello Pizzy De Masseur, I would like to share feedback about my experience.');link.target='_blank';link.rel='noopener noreferrer';});
document.querySelectorAll('[data-membership]').forEach(link=>{const tier=link.getAttribute('data-membership');link.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent('Hello Pizzy De Masseur, I would like to enquire about the '+tier+' VIP membership. Please share the current membership details and fees.');link.target='_blank';link.rel='noopener noreferrer';});
