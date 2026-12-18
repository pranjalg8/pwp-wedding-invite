import { setupReview } from './review.js?v=20261218-paridhi-review';
const cover=document.querySelector('.cover');

// The name-order links identify which family is extending the invitation.
const paridhiSide = new URLSearchParams(location.search).get('order') !== 'pranjal';
document.querySelector('.family-grid').classList.toggle('pranjal-first', !paridhiSide);
if (paridhiSide) {
 const regards = document.querySelector('.family-hosts p');
 regards.dataset.en = 'Shri Pradip Kumar, Smt. Kisalaya, Abhinav Deep and Diana';
 regards.dataset.hi = 'श्री प्रदीप कुमार, श्रीमती किसलय, अभिनव दीप एवं डायना';
 regards.textContent = regards.dataset.en;
}

function setNames(hi) {
 const first = paridhiSide ? (hi ? 'परिधि' : 'Paridhi') : (hi ? 'प्रांजल' : 'Pranjal');
 const second = paridhiSide ? (hi ? 'प्रांजल' : 'Pranjal') : (hi ? 'परिधि' : 'Paridhi');
 const join = hi ? 'संग' : '&';
 cover.querySelector('h1').innerHTML = first + ' <span>' + (hi ? 'संग' : '&amp;') + '</span><br> ' + second;
 document.querySelector('.intro-signature').textContent = first + ' ' + join + ' ' + second;
 document.querySelector('.closing-names').textContent = first + ' ' + join + ' ' + second;
}
setNames(false);

const button=document.querySelector('.lang-toggle');
button.onclick=()=>{
 const hi=document.documentElement.lang==='en';
 document.documentElement.lang=hi?'hi':'en';
 setNames(hi);
 cover.querySelector('p').textContent=(card==='15feb'||card==='baraat')?(hi?'15 फ़रवरी 2027':'15 February 2027'):(hi?'14 – 15 फ़रवरी 2027':'14 – 15 February 2027');
 cover.querySelector('small').textContent=hi?'रॉयल पेपर, दिल्ली–जयपुर एक्सप्रेसवे':'Royal Pepper, Delhi–Jaipur Expressway';
 button.textContent=hi?'English':'हिंदी';
 button.setAttribute('aria-label',hi?'Read in English':'Read in Hindi');
 paintMusic();
 document.querySelector('.nav-story').textContent=hi?'आमंत्रण':'Our invitation';
 document.querySelector('.nav-events').textContent=hi?'कार्यक्रम':'Celebrations';
 document.querySelector('.nav-venue').textContent=hi?'स्थल':'Venue';
 document.querySelector('.nav-dress').textContent=hi?'परिधान':'Dress';
 document.querySelector('.nav-reply').textContent=hi?'उत्तर':'RSVP';
 document.querySelector('#reply-status').textContent='';
 document.querySelector('.dress-rail').setAttribute('aria-label',hi?'परिधान के सुझाव':'Dress inspiration');
 document.querySelector('.dress-prev').setAttribute('aria-label',hi?'पिछला परिधान सुझाव':'Previous dress theme');
 document.querySelector('.dress-next').setAttribute('aria-label',hi?'अगला परिधान सुझाव':'Next dress theme');
 updateDress();
 document.querySelector('#venue-title').textContent=hi?'आइए, मिलते हैं':'Find your way';
 document.querySelector('.venue-intro').textContent=hi?'आपके स्वागत की प्रतीक्षा है':'We can’t wait to welcome you';
 document.querySelector('.venue-label').textContent=hi?'आयोजन स्थल':'THE VENUE';
 document.querySelector('.venue-details h3').innerHTML=hi?'रॉयल पेपर<br>होटल्स एंड रिसॉर्ट्स':'Royal Pepper<br>Hotels &amp; Resorts';
 document.querySelector('.venue-details address').innerHTML=hi?'87 माइलस्टोन, जयपुर–दिल्ली एक्सप्रेसवे<br>कठूवास, निकट रेवाड़ी, हरियाणा':'87 Milestone, Jaipur–Delhi Expressway<br>Kathuwas, near Rewari, Haryana';
 document.querySelector('.map-label').textContent=hi?'रास्ता देखें':'Get directions';
 document.querySelector('.copy-address').textContent=hi?'पता कॉपी करें':'Copy address';
 document.querySelector('.sr-only').textContent=hi?' (नए टैब में खुलेगा)':' (opens in a new tab)';
 document.querySelector('.copy-status').textContent='';
 document.querySelector('#events-title').textContent=hi?'मांगलिक कार्यक्रम':'The celebrations';
 document.querySelector('.events-subtitle').textContent=(card==='15feb'||card==='baraat')?(hi?'साथ मिलकर उत्सव मनाएँ':'A day to celebrate together'):(hi?'दो दिन, अनगिनत यादें':'Two days, countless memories');
 document.querySelectorAll('[data-en][data-hi]').forEach(n=>n.textContent=n.dataset[hi?'hi':'en']);
 document.querySelector('#intro-title').textContent=hi?'हम सपरिवार':'Together with our families';
 document.querySelector('.intro-copy > p').textContent=hi?'आपको हमारे विवाह के उत्सव में सादर आमंत्रित करते हैं।':'We invite you to celebrate our wedding with us.';
 document.querySelector('.closing-photo img').alt=hi?'रोका के परिधानों में परिधि और प्रांजल':'Paridhi and Pranjal together in their Roka outfits';
 document.querySelector('.intro-image img').alt=hi?'रोका समारोह में परिधि और प्रांजल हाथ थामे हुए':'Paridhi and Pranjal holding hands at their Roka';
}
if (new URLSearchParams(location.search).get('photo') === 'garden') cover.classList.add('garden-photo');

const pathCard = { 'celebrations': 'both', '15-february': '15feb', 'wedding-evening': 'baraat', 'invite-pwp-tilak': 'both', 'invite-pwp-haldi': '15feb', 'invite-pwp-wedding': 'baraat' }[location.pathname.split('/').filter(Boolean).pop()];
const card = pathCard || new URLSearchParams(location.search).get('card');
// Only the groom's side is invited to the Baraat; other guests see Varmala.
if (!paridhiSide) {
 const heading = document.querySelector('.event h3[data-en="Varmala"]');
 const event = heading.closest('.event');
 heading.dataset.en = 'Baraat'; heading.dataset.hi = 'बारात'; heading.textContent = heading.dataset.en;
 const description = event.querySelector('p');
 description.dataset.en = 'The wedding celebrations begin'; description.dataset.hi = 'विवाह उत्सव का आरंभ';
 description.textContent = description.dataset.en;
 event.querySelector('.event-art').src = new URL('./event-illustrations/baraat.webp', import.meta.url).href;
 event.querySelector('time').firstChild.nodeValue = '5:00 ';
}
if(card==='15feb'||card==='baraat') {
 document.querySelector('[data-day="14"]').hidden=true;
 document.querySelector('.events-grid').classList.add('single-day');
 cover.querySelector('p').textContent='15 February 2027';
 document.querySelector('.events-subtitle').textContent='A day to celebrate together';
}
if(card==='baraat') document.querySelector('[data-haldi]').hidden=true;

const copyAddress=document.querySelector('.copy-address');
copyAddress.addEventListener('click',async()=>{
 const status=document.querySelector('.copy-status'), hi=document.documentElement.lang==='hi';
 try{
  await navigator.clipboard.writeText('Royal Pepper Hotels & Resorts, 87 Milestone, Jaipur–Delhi Expressway, Kathuwas, near Rewari, Haryana');
  status.textContent=hi?'पता कॉपी हो गया':'Address copied';
 }catch{status.textContent=hi?'पता कॉपी नहीं हुआ। कृपया ऊपर दिए पते को चुनें।':'Could not copy. Please select the address above.';}
});

if(card==='15feb'||card==='baraat') document.querySelector('[data-dress="sangeet"]').hidden=true;
if(card==='baraat') document.querySelector('[data-dress="haldi"]').hidden=true;
const rail=document.querySelector('.dress-rail');
const cards=()=>[...rail.querySelectorAll('.dress-card:not([hidden])')];
const visibleDressCards=cards();
visibleDressCards[0]?.classList.add('is-first');
visibleDressCards.at(-1)?.classList.add('is-last');
function updateDress(){
 const all=cards();
 const canScroll=rail.scrollWidth>rail.clientWidth+1;
 document.querySelector('.dress-controls').hidden=!canScroll;
 document.querySelector('.dress-hint').hidden=!canScroll;
 const current=Math.max(0,all.reduce((best,c,i)=>Math.abs(c.offsetLeft-rail.scrollLeft)<Math.abs(all[best].offsetLeft-rail.scrollLeft)?i:best,0));
 document.querySelector('.dress-position').textContent=(current+1)+' / '+all.length;
 document.querySelector('.dress-prev').disabled=current===0;
 document.querySelector('.dress-next').disabled=current===all.length-1;
}
function moveDress(direction){const all=cards();const current=all.reduce((best,c,i)=>Math.abs(c.offsetLeft-rail.scrollLeft)<Math.abs(all[best].offsetLeft-rail.scrollLeft)?i:best,0);all[Math.max(0,Math.min(all.length-1,current+direction))].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest',inline:'start'});}
document.querySelector('.dress-prev').onclick=()=>moveDress(-1);
document.querySelector('.dress-next').onclick=()=>moveDress(1);
rail.addEventListener('scroll',updateDress,{passive:true});
window.addEventListener('resize',updateDress,{passive:true});
updateDress();

if(window.WEDDING_RSVP_URL) document.querySelector('.reply-preview-note').hidden=true;
const reply=document.querySelector('#shared-reply'), answer=reply.elements.answer, guests=document.querySelector('#reply-guests'), count=reply.elements.count;
if(card==='15feb'||card==='baraat'){
 answer.querySelector('[value="both"]').remove();answer.querySelector('[value="14"]').remove();
 const yes=answer.querySelector('[value="15"]');yes.dataset.en='Yes';yes.dataset.hi='हाँ';yes.textContent='Yes';
}
answer.addEventListener('change',()=>{const attending=!!answer.value&&answer.value!=='no';guests.hidden=!attending;count.disabled=!attending});
reply.addEventListener('submit',async e=>{
 e.preventDefault();const name=reply.elements.name.value.trim();
 if(!name){reply.elements.name.setCustomValidity(document.documentElement.lang==='hi'?'कृपया अपना नाम लिखें':'Please enter your name');reply.elements.name.reportValidity();return}
 const status=document.querySelector('#reply-status'), hi=document.documentElement.lang==='hi';
 if(!window.WEDDING_RSVP_URL){status.textContent=hi?'उत्तर सेवा अभी उपलब्ध नहीं है। कृपया हमें संदेश भेजें।':'Replies are not open yet. Please message us directly.';return}
 const button=reply.querySelector('button[type=submit]');button.disabled=true;
 try{
  const response=await fetch(window.WEDDING_RSVP_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,card:['15feb','baraat'].includes(card)?card:'both',order:new URLSearchParams(location.search).get('order')==='pranjal'?'pranjal':'paridhi',answer:answer.value,headcount:answer.value==='no'?0:Number(count.value)})});
  if(!response.ok)throw Error('request failed');
  status.textContent=hi?'धन्यवाद, आपका उत्तर मिल गया।':'Thank you, your reply has been received.';reply.reset();guests.hidden=true;count.disabled=true;
 }catch{status.textContent=hi?'उत्तर भेजा नहीं गया। कृपया फिर कोशिश करें या हमें संदेश भेजें।':'Your reply was not sent. Please try again or message us directly.'}
 finally{button.disabled=false}
});
reply.elements.name.addEventListener('input',()=>reply.elements.name.setCustomValidity(''));

if(card==='15feb'||card==='baraat'){
 const date=document.querySelector('.closing-date');
 date.dataset.en='15 February 2027';date.dataset.hi='15 फ़रवरी 2027';date.textContent=date.dataset.en;
}

if(card==='15feb'||card==='baraat'){
 const days=document.querySelector('.date-days');days.dataset.en='Monday';days.dataset.hi='सोमवार';days.textContent=days.dataset.en;
 const number=document.querySelector('.date-big');number.dataset.en='15';number.dataset.hi='15';number.textContent='15';
}
// Start the pea animation when guests reach the introduction.
const pea=document.querySelector('.pea-motif');
if ('IntersectionObserver' in window) {
 const peaObserver=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){pea.classList.add('is-visible');peaObserver.disconnect()}},{threshold:.3});
 peaObserver.observe(pea);
}

// Gentle, original instrumental. Playback starts only when the guest chooses it.
const musicButton = document.querySelector('.music-control');
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let musicCtx = null, musicMaster = null, musicTimer = 0, musicPlaying = false;
function paintMusic() {
 const hi = document.documentElement.lang === 'hi';
 musicButton.setAttribute('aria-pressed', String(musicPlaying));
 musicButton.setAttribute('aria-label', musicPlaying ? (hi ? 'संगीत रोकें' : 'Pause music') : (hi ? 'संगीत चलाएँ' : 'Play music'));
 musicButton.querySelector('.music-text').textContent = musicPlaying ? (hi ? 'रोकें' : 'Pause') : (hi ? 'संगीत' : 'Music');
}
async function stopMusic() {
 musicPlaying = false;
 clearInterval(musicTimer); musicTimer = 0;
 if (musicCtx && musicCtx.state === 'running') await musicCtx.suspend().catch(() => {});
 paintMusic();
}
if (musicButton && AudioCtx && window.JHTune) {
 musicButton.hidden = false;
 paintMusic();
 musicButton.addEventListener('click', async () => {
  if (musicPlaying) { await stopMusic(); return; }
  try {
   if (!musicCtx) {
    musicCtx = new AudioCtx();
    musicMaster = musicCtx.createGain(); musicMaster.gain.value = .3;
    musicMaster.connect(musicCtx.destination);
    const piece = window.JHTune.make(musicCtx);
    piece.out.connect(musicMaster);
    musicButton._piece = piece;
   }
   await musicCtx.resume();
   musicPlaying = true;
   musicButton._piece.schedule(musicCtx.currentTime + 0.1);
   musicTimer = setInterval(() => { if (musicCtx.state === 'running') musicButton._piece.schedule(musicCtx.currentTime + 1.5); }, 300);
   paintMusic();
  } catch { await stopMusic(); }
 });
 document.addEventListener('visibilitychange', () => { if (document.hidden && musicPlaying) void stopMusic(); });
 window.addEventListener('pagehide', () => { if (musicPlaying) void stopMusic(); });
}

setupReview(card, paridhiSide ? 'paridhi' : 'pranjal');
