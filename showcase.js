/* Scroll-scrubbed project showcase. Builds the stage from SCENES, then moves the
   original project cards (still the no-JS fallback) into a details dialog. */
(function(){
  const host=document.getElementById('projects'), cards=[...document.querySelectorAll('#projTrack .proj-card')];
  if(!host||cards.length<6) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GH='https://github.com/vetrivel9445/';
  const step=(top,n,k,a,b)=>`<div class="card st" style="top:${top}%;--k:var(--s${k})"><u>${n}</u><span>${a}<small>${b}</small></span></div>`;
  const factor=(top,k,w,a)=>`<div class="card f" style="top:${top}%;--k:var(--s${k});--w:${w}%">${a}<i></i></div>`;
  const ROUTE='M70 510 L70 390 L250 390 L250 250 L430 250 L430 340 L610 340 L610 130 L730 130';
  const blocks=[[100,420,120,90],[280,280,120,80],[100,280,120,80],[280,420,120,90],[460,370,120,140],[460,60,120,160],[280,60,120,160],[100,60,120,190],[640,160,110,150],[640,370,110,140]];

  const SCENES=[
   {t:'Live Trip Tracker',k:'LWC, Leaflet, Platform Events',bg:'#06232b',ink:'#eafcff',inv:'#06232b',
    d:'A rep starts their day and the manager watches the marker move across the map in real time. Visits, kilometres and the daily allowance work themselves out.',
    l:[['Try the live demo','./trip-tracker/'],['GitHub',GH+'sf-trip-tracker']],c:'v-map',
    v:`<div class="dev"><svg viewBox="0 0 800 560" preserveAspectRatio="none">${blocks.map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="10" fill="#15525f"/>`).join('')}
      <path d="${ROUTE}" fill="none" stroke="#2b7d8c" stroke-width="12" stroke-linejoin="round"/>
      <path class="route" pathLength="1" d="${ROUTE}" fill="none" stroke="#5be4f2" stroke-width="12" stroke-linejoin="round"/>
      <circle cx="250" cy="250" r="15" fill="#ffb35c"/><circle cx="610" cy="340" r="15" fill="#ffb35c"/>
      <g class="mk"><circle r="34" fill="#5be4f2" opacity=".3"/><circle r="17" fill="#fff"/></g></svg></div>
      <div class="card c1">Distance<b><span data-num="18.4" data-dec="1">0</span> km</b></div><div class="card c2">Customer visits<b><span data-num="2">0</span> logged</b></div>
      <div class="card c3">Allowance<b>₹<span data-num="412">0</span></b></div><span class="sample">Sample data</span>`},
   {t:'Custom Approval Engine',k:'Apex, Custom Notifications',bg:'#c8321f',ink:'#fff3e8',inv:'#8d1d0e',
    d:'Multi-step approvals without the native limits. Approvers can be anyone with an email address, and every step sends an email and a Salesforce bell.',
    l:[['GitHub',GH+'sf-custom-approval-engine']],c:'v-appr',
    v:`<div class="paper"><b>Purchase request</b>${[90,74,82,40,88,66].map(w=>`<i style="width:${w}%"></i>`).join('')}<div class="hanko">APPROVED</div></div>
      ${step(4,1,1,'Documents checked','Required before submit')}${step(27,2,2,'Manager','Email and bell sent')}${step(50,3,3,'External vendor','Approves by email')}${step(73,4,4,'Finance','Recall or resubmit any time')}`},
   {t:'Apex Trigger Framework',k:'Apex, TriggerHandler pattern',bg:'#12101f',ink:'#f3f0ff',inv:'#12101f',
    d:'One trigger per object, taken apart. A handler that routes every context, a bypass switch for data loads, and a guard that stops runaway loops at five.',
    l:[['GitHub',GH+'sf-apex-trigger-framework']],c:'v-trg',
    v:`<div class="dev"><div class="slab" style="--z:-1">Loop guard<small>Stops at five iterations</small></div><div class="slab" style="--z:0">Bypass API<small>For Data Loader runs</small></div>
      <div class="slab" style="--z:1">TriggerHandler<small>Routes before and after events</small></div><div class="slab hot" style="--z:2">AccountTrigger<small>One trigger per object</small><div class="loops">${[1,2,3,4,5].map(k=>`<i style="--k:var(--s${k})"></i>`).join('')}</div></div></div>
      <div class="card c1">Test coverage<b><span data-num="95">0</span>%</b></div>`},
   {t:'Smart Lead Qualifier',k:'LWC, Apex, Sales Cloud',bg:'#f5a623',ink:'#241501',inv:'#ffe9bd',
    d:'Every lead gets a score from 0 to 100. Anything above 70 is hot, so a follow-up task is created before anyone has to ask.',
    l:[['GitHub',GH+'sf-smart-lead-qualifier']],c:'v-lead',
    v:`<div class="ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="#d98a0c" stroke-width="18"/><circle class="g" pathLength="1" cx="100" cy="100" r="88" fill="none" stroke="#241501" stroke-width="18"/></svg><strong><span data-num="92">0</span></strong></div>
      ${factor(6,1,95,'Title')}${factor(26,2,80,'Industry')}${factor(46,3,70,'Source')}${factor(66,4,92,'Engagement')}<div class="card task"><b>Follow-up task created</b>Score is above 70</div><span class="sample">Sample lead</span>`},
   {t:'DataTable with Inline Picklist',k:'LWC, @wire, custom events',bg:'#dfe5ff',ink:'#14162b',inv:'#fff',
    d:'Change a rating right in the row. It saves without reloading the page, and it doubles as a reference for reactive LWC patterns.',
    l:[['GitHub',GH]],c:'v-tab',
    v:`<div class="dev"><div class="tb"><div><span>Account</span><span>Industry</span><span>Rating</span></div><div><span>Northwind</span><span>Energy</span><span class="pl">Warm</span></div>
      <div class="ed"><span>Contoso</span><span>Equipment</span><span class="pl"><span class="new">Hot</span><span class="old">Cold</span></span></div><div><span>Fabrikam</span><span>Telecom</span><span class="pl">Warm</span></div><div><span>Tailspin</span><span>Logistics</span><span class="pl">Cold</span></div></div>
      <div class="card menu"><span class="pickd">Hot</span><span>Warm</span><span>Cold</span></div><div class="card c1">Saved, no page reload</div></div><span class="sample">Sample data</span>`},
   {t:'Reusable LWC Library',k:'LWC, zero dependencies, MIT',bg:'#0d3b2e',ink:'#e6fff4',inv:'#0d3b2e',
    d:'Three production components with no server code and no packages to install. Readable errors, a record header from one JSON config, and richer table cells.',
    l:[['GitHub',GH+'sf-reusable-lwc-components']],c:'v-lib',
    v:`<div class="dev"><div class="card l2"><code>recordHighlightPanel</code><dl><dt>Stage</dt><dt>Industry</dt><dd>Negotiation</dd><dd>Energy</dd></dl></div>
      <div class="card l1"><code>errorHandlerUtility</code><br>Required field missing: Close Date</div>
      <div class="card l3"><code>customUrlDatatable</code><p><span>Spec.pdf</span><em>Ready</em><s style="--w:.9"></s></p><p><span>Quote.pdf</span><em>Draft</em><s style="--w:.45"></s></p></div></div>`}
  ];

  const show=document.createElement('div'); show.className='show'+(still?' still':''); show.style.setProperty('--n',SCENES.length);
  show.innerHTML='<div class="show-stage">'+SCENES.map((s,i)=>{
    const inner=`<div class="sc-in" style="--bgc:${s.bg};--ink:${s.ink};--inv:${s.inv}"><div class="sc-txt"><p class="sc-kind">${s.k}</p><h3>${s.t}</h3><p class="sc-d">${s.d}</p>
      <div class="sc-act">${s.l.map(l=>`<a href="${l[1]}"${l[1][0]==='h'?' target="_blank" rel="noopener"':''}>${l[0]}</a>`).join('')}<button type="button" data-more="${i}">Full details</button></div></div><div class="vis ${s.c}" aria-hidden="true">${s.v}</div></div>`;
    return `<article class="sc"><div class="sc-half a">${inner}</div>${still?'':`<div class="sc-half b" aria-hidden="true" inert>${inner}</div>`}</article>`;}).join('')
    +`<div class="show-blade"></div><div class="show-nav" role="navigation" aria-label="Projects">${SCENES.map((s,i)=>`<button type="button" data-go="${i}" aria-label="${s.t}"><i></i></button>`).join('')}<a href="#capabilities">Skip projects</a></div></div>`;
  host.appendChild(show); host.classList.add('has-show');

  // details
  const dlg=document.createElement('dialog'); dlg.className='show-dlg'; dlg.innerHTML='<button class="x" type="button" aria-label="Close">✕</button><div></div>';
  document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{ if(e.target===dlg||e.target.closest('.x')) dlg.close(); });
  show.addEventListener('click',e=>{
    const m=e.target.closest('[data-more]'), g=e.target.closest('[data-go]');
    if(m){ dlg.lastChild.replaceChildren(cards[+m.dataset.more]); dlg.setAttribute('aria-label',SCENES[+m.dataset.more].t); dlg.showModal(); dlg.scrollTop=0; }
    if(g) scrollTo({top:show.getBoundingClientRect().top+scrollY+(+g.dataset.go+.6)*seg(),behavior:'smooth'});
  });

  const clamp=v=>Math.max(0,Math.min(1,v)), N=SCENES.length;
  const seg=()=>(show.offsetHeight-innerHeight)/N;
  const els=[...show.querySelectorAll('.sc')].map(el=>({el,nums:[...el.querySelectorAll('[data-num]')],
    route:el.querySelector('.route'),mk:[...el.querySelectorAll('.mk')],last:-1}));
  const blade=show.querySelector('.show-blade'), dots=[...show.querySelectorAll('[data-go]')];

  function paint(o,p){
    if(Math.abs(p-o.last)<.0005) return; o.last=p;
    o.el.style.setProperty('--p',p.toFixed(4));
    for(let k=1;k<=6;k++) o.el.style.setProperty('--s'+k,clamp(p*6-k+1).toFixed(3));
    o.nums.forEach(n=>n.textContent=(n.dataset.num*p).toFixed(n.dataset.dec||0));
    if(o.route){ const q=o.route.getPointAtLength(o.route.getTotalLength()*p); o.mk.forEach(m=>m.setAttribute('transform',`translate(${q.x} ${q.y})`)); }
  }
  if(still){ els.forEach(o=>paint(o,1)); return; }

  const canvas=document.getElementById('three-canvas'), exp=document.getElementById('experience');
  let cur=null, was=-1, dim=null;
  function frame(){
    requestAnimationFrame(frame);
    const r=show.getBoundingClientRect(), near=r.top<innerHeight&&r.bottom>0;
    document.documentElement.classList.toggle('in-show',r.top<=0&&r.bottom>=innerHeight);
    const d=!!exp&&exp.getBoundingClientRect().top<innerHeight*.7;      // reading sections: figure steps back
    if(d!==dim&&canvas){ dim=d; canvas.classList.toggle('dim',d); }
    if(!near){ cur=null; return; }
    const target=Math.max(0,Math.min(N-.0001,-r.top/seg()));
    cur=cur===null?target:cur+(target-cur)*.16;            // a little weight on the scrub
    const i=Math.floor(cur), q=cur-i, cut=i<N-1?clamp((q-.78)/.22):0;
    els.forEach((o,j)=>{
      o.el.classList.toggle('on',j===i||(cut>0&&j===i+1));
      o.el.classList.toggle('top',j===i);
      o.el.classList.toggle('cutting',j===i&&cut>.12);
    });
    paint(els[i],clamp(q/(i<N-1?.7:.8))); if(cut>0) paint(els[i+1],0);
    // the blade crosses first (0-.12 of the cut), then the halves part
    els[i].el.style.setProperty('--cut',clamp((cut-.12)/.88).toFixed(4));
    blade.style.transform=`rotate(${-Math.atan2(innerHeight*.32,innerWidth)*180/Math.PI}deg) scaleX(${clamp(cut/.12)})`;
    blade.style.opacity=cut>0?clamp(1-(cut-.12)/.25):0;
    if(i!==was){ was=i; dots.forEach((d,j)=>d.setAttribute('aria-current',j===i)); show.querySelector('.show-nav').style.color=SCENES[i].ink; }
  }
  frame();
})();
