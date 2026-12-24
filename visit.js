/* Visit notes: emails the site owner when a real person spends time here (via FormSubmit).

   TO SWITCH ON: paste the private alias FormSubmit gives you after activation between the
   quotes below. Until then this file does nothing at all.

   - Tagged links: add ?from=acme-recruiter to a link you share and the tag is in the email.
   - Leave yourself out: open the site once with ?me=1 on each of your own devices.
   - Sent once per browser per day. No IP lookup, no fingerprinting. */
(function(){
  const ALIAS='';
  if(!ALIAS) return;

  const HOST='vetrivel9445.github.io', DAY=864e5;
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}}, set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const q=new URLSearchParams(location.search);
  if(q.get('me')==='1') set('vk-novisit','1');
  const tag=(q.get('from')||q.get('utm_source')||'').replace(/[^\w .-]/g,'').slice(0,60);

  // disclosure + switch, on every page that loads this file
  const css=document.createElement('style');
  css.textContent=`.vn{text-align:center;font:13px/1.6 var(--f-body,system-ui);padding:14px 20px 26px;position:relative;z-index:2;color:var(--muted,#667)}
   .vn button{font:inherit;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer;padding:6px}
   .hi{position:fixed;z-index:400;right:20px;bottom:20px;width:min(340px,calc(100vw - 40px));box-sizing:border-box;background:#12101f;color:#f3f0ff;border-radius:18px;padding:20px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);font:15px/1.5 var(--f-body,system-ui);animation:hiIn .5s cubic-bezier(.2,.9,.3,1)}
   @keyframes hiIn{from{transform:translateY(30px);opacity:0}}
   .hi h2{font:700 20px/1.2 var(--f-display,system-ui);margin:0 36px 6px 0;color:#fff}.hi p{margin:0 0 12px;color:#cfc9ee}
   .hi label{display:block;font-size:13px;margin-bottom:10px}.hi input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:11px 12px;border-radius:10px;border:1px solid #57507f;background:#1d1a30;color:#fff;font:inherit;font-size:16px}
   .hi .go{width:100%;padding:13px;border:0;border-radius:10px;background:#5be4f2;color:#06232b;font:600 15px/1 var(--f-body,system-ui);cursor:pointer}
   .hi .x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer}
   @media print{.vn,.hi{display:none!important}}@media(prefers-reduced-motion:reduce){.hi{animation:none}}`;
  document.head.appendChild(css);
  const note=document.createElement('div'); note.className='vn';
  function drawNote(){ const off=get('vk-novisit')==='1';
    note.innerHTML=off?'Visit notes are off in this browser. <button type="button">Turn on</button>'
      :'This site emails me a short note when someone visits: time, page, sections seen, referring site or link tag, device type, language and time zone (sent through FormSubmit). <button type="button">Turn off</button>';
    note.querySelector('button').onclick=()=>{ set('vk-novisit',off?'0':'1'); drawNote(); }; }
  drawNote(); document.body.appendChild(note);

  const allowed=()=>location.hostname===HOST&&!navigator.webdriver&&get('vk-novisit')!=='1'&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1';
  const post=data=>fetch('https://formsubmit.co/ajax/'+ALIAS,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
    .then(r=>r.json()).then(d=>String(d.success)==='true');

  const ua=navigator.userAgent, seen=new Set();
  const facts=()=>({
    'When (India)':new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}),
    Page:location.pathname, 'Link tag':tag||'none',
    'Came from':(()=>{try{return new URL(document.referrer).hostname}catch(e){return 'direct or unknown'}})(),
    Device:(/iPad|Tablet/.test(ua)?'Tablet':/Mobi|Android/.test(ua)?'Phone':'Computer')+', '+((ua.match(/Edg|Firefox|Chrome|Safari/)||['other browser'])[0].replace('Edg','Edge')),
    'Time zone':Intl.DateTimeFormat().resolvedOptions().timeZone, Language:navigator.language,
    'Sections seen':[...seen].join(', ')||'top of page' });

  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) seen.add(e.target.id); }),{rootMargin:'-45% 0px -45% 0px'});
  document.querySelectorAll('section[id]').forEach(s=>io.observe(s));

  // 1) automatic note: 15 visible seconds plus a real interaction, once a day
  let secs=0, touched=false;
  ['scroll','pointerdown','keydown','touchstart'].forEach(t=>addEventListener(t,()=>touched=true,{passive:true}));
  const timer=setInterval(()=>{
    if(document.visibilityState==='visible') secs++;
    if(secs<15||!touched) return;
    clearInterval(timer);
    if(!allowed()||Date.now()-(+get('vk-visit')||0)<DAY) return;
    set('vk-visit',Date.now());
    post({_subject:'Someone is viewing your portfolio'+(tag?' ('+tag+')':''),_template:'table',...facts()}).catch(()=>{});
  },1000);

  // 2) optional: the visitor says who they are, offered once after the projects
  const after=document.getElementById('experience');
  if(after&&get('vk-hi')!=='1'){
    const o=new IntersectionObserver(es=>{ if(!es[0].isIntersecting) return; o.disconnect(); set('vk-hi','1');
      const f=document.createElement('form'); f.className='hi'; f.setAttribute('aria-label','Leave your name');
      f.innerHTML='<button class="x" type="button" aria-label="Close">✕</button><h2>Who stopped by?</h2><p>If you like, leave your name. It goes straight to my inbox.</p><label>Name<input name="who" required maxlength="80" autocomplete="name"></label><label>Company or email (optional)<input name="org" maxlength="120"></label><button class="go">Send my name</button>';
      f.querySelector('.x').onclick=()=>f.remove();
      f.onsubmit=async e=>{ e.preventDefault(); const b=f.querySelector('.go'); b.disabled=true; b.textContent='Sending';
        let ok=false; try{ ok=await post({_subject:'Portfolio visitor: '+f.who.value,_template:'table',Name:f.who.value,'Company or email':f.org.value||'not given',Page:location.pathname,'Link tag':tag||'none'}); }catch(_){}
        if(ok){ f.innerHTML='<h2>Thank you</h2><p style="margin:0">Your name is on its way to me.</p>'; setTimeout(()=>f.remove(),4000); }
        else{ b.disabled=false; b.textContent='Try again'; f.querySelector('p').textContent='That did not send. Please try again, or use the contact form below.'; } };
      document.body.appendChild(f);
      const c=document.getElementById('contact');             // never sit on top of the contact form
      if(c) new IntersectionObserver((x,ob)=>{ if(x[0].isIntersecting){ ob.disconnect(); f.remove(); } }).observe(c);
    },{rootMargin:'0px 0px -40% 0px'}); o.observe(after);
  }
})();
