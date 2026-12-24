/* Page behaviour. Everything here runs the same on phone, tablet and desktop. */
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], root=document.documentElement;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), still=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu
  const menu=$('#menu'); $('#menuBtn').onclick=()=>menu.showModal(); $('#menuX').onclick=()=>menu.close();
  menu.addEventListener('click',e=>{ if(e.target.closest('a')) menu.close(); });
  matchMedia('(min-width:1001px)').addEventListener('change',()=>menu.open&&menu.close());

  // flip worlds
  const flip=$('#flip'), setFlip=on=>{ root.classList.toggle('flip',on); flip.setAttribute('aria-pressed',on); try{localStorage.setItem('vk-flip',on?1:0)}catch(e){} };
  try{ if(localStorage.getItem('vk-flip')==='1') setFlip(true); }catch(e){}
  flip.onclick=()=>{ const go=()=>setFlip(!root.classList.contains('flip')); (document.startViewTransition&&!still)?document.startViewTransition(go):go(); };

  // manga speed lines, aimed at the figure
  const stage=$('.stage'), hero=$('.hero'), fig=$('.fig'), rays=$('.rays');
  let W=0,H=0,cx=0,cy=0,fs=0,th=0,far=0,near=0;
  function measure(){
    W=stage.clientWidth; H=stage.clientHeight; fs=fig.offsetWidth; cx=fig.offsetLeft; cy=fig.offsetTop;   // offset* ignore the centring transform
    th=(W>H?62:47)*Math.PI/180;
    const d=(x,y)=>-(x-cx)*Math.sin(th)+(y-cy)*Math.cos(th), c=[d(0,0),d(W,0),d(0,H),d(W,H)]; far=Math.max(...c)+20; near=Math.min(...c)-20;
    let L=''; const R=Math.min(fs*.5,W*.62);
    for(let i=0;i<84;i++){ const a=i/84*6.283+(i*7%5)*.013, r=R*(.92+(i*37%11)/22), w=.006+(i*13%7)*.0021, F=W+H;
      L+=`M${cx+Math.cos(a)*r} ${cy+Math.sin(a)*r}L${cx+Math.cos(a-w)*F} ${cy+Math.sin(a-w)*F}L${cx+Math.cos(a+w)*F} ${cy+Math.sin(a+w)*F}Z`; }
    rays.setAttribute('viewBox',`0 0 ${W} ${H}`); rays.innerHTML=`<path d="${L}" fill="#0a0a0a"/>`;
  }

  // the cut. off = distance of the line from the figure's centre; everything on its lower left is manga
  const cut=window.heroCut={line:null,flash:0,slash:null};
  const poly=(ox,oy)=>{ const K=6000,dx=Math.cos(th)*K,dy=Math.sin(th)*K,nx=-Math.sin(th)*K,ny=Math.cos(th)*K,px=cut.line.x-ox,py=cut.line.y-oy;
    return [[px-dx,py-dy],[px+dx,py+dy],[px+dx+nx,py+dy+ny],[px-dx+nx,py-dy+ny]]; };
  const other=(ox,oy)=>{ const q=poly(ox,oy); return [q[0],q[1],[2*q[1][0]-q[2][0],2*q[1][1]-q[2][1]],[2*q[0][0]-q[3][0],2*q[0][1]-q[3][1]]]; };
  const css=p=>'polygon('+p.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')';
  const mls=$$('.mlay'), bl=$('.blay'), pm=$('.pm'), pb=$('.pb'), wM=$('.mlay .words'), wB=$('.blay .words');
  function draw(off){
    cut.line={x:cx-Math.sin(th)*off,y:cy+Math.cos(th)*off,th};
    const P=css(poly(0,0)); mls.forEach(m=>m.style.setProperty('--cutpoly',P)); bl.style.setProperty('--cutpoly2',css(other(0,0)));
    if(!fig.classList.contains('live')){ const ox=cx-fs/2,oy=cy-fs/2; pm.style.clipPath=css(poly(ox,oy));
      pb.style.clipPath=css(other(ox,oy)); }
    stage.style.setProperty('--bladet',`translate(${cut.line.x}px,${cut.line.y}px) rotate(${th}rad)`);
    const blue=off>far*.45; if(wM.inert!==blue||wB.inert===blue){ wM.inert=blue; wB.inert=!blue; }
  }

  // things that turn in 3D as they scroll in, and lines that draw themselves
  const tilt=$$('[data-t]').map((el,i)=>({el,s:i%2?1:-1})), grow=$$('[data-k]'), cap=$('.cap'), strip=$('.strip'), panels=strip?[...strip.children]:[];
  const links=$$('.hdr nav a[href^="#"]'), secs=links.map(a=>$(a.getAttribute('href')));
  let t0=0, cur=null, last=-1, dirty=true;
  addEventListener('scroll',()=>dirty=true,{passive:true}); addEventListener('resize',()=>{ measure(); dirty=true; last=-1; });
  measure();

  function scrollWork(){
    const vh=innerHeight, y=scrollY;
    root.style.setProperty('--read',clamp(y/Math.max(1,root.scrollHeight-vh)));
    if(!still){
      // measure first, then write
      const r=tilt.map(o=>{ let e=o.el,t=0; while(e){ t+=e.offsetTop; e=e.offsetParent; } return t-y; });
      tilt.forEach((o,i)=>{ const k=1-clamp((vh-r[i])/(vh*.42)), e=k*k; if(o.k===e) return; o.k=e;
        o.el.style.transform=e?`perspective(1200px) translateY(${(e*90).toFixed(1)}px) rotateX(${(e*40).toFixed(2)}deg) rotateZ(${(e*o.s*4).toFixed(2)}deg)`:''; });
      grow.forEach(el=>{ const b=el.getBoundingClientRect(); el.style.setProperty('--k',clamp((vh*.72-b.top)/(el.dataset.k==='tall'?b.height:vh*.4)).toFixed(3)); });
      if(cap){ const b=cap.getBoundingClientRect(); if(b.top<vh&&b.bottom>0){ const p=clamp(-b.top/(b.height-vh)), d=strip.scrollWidth-innerWidth;
        strip.style.transform=`translate3d(${(-p*d).toFixed(1)}px,0,0)`;
        const m=panels.map(c=>c.offsetLeft+c.offsetWidth/2);
        panels.forEach((c,i)=>{ const q=clamp((m[i]-p*d-innerWidth/2)/innerWidth,-1,1); c.style.transform=`perspective(1100px) rotateY(${(-q*42).toFixed(1)}deg) translateZ(${(-Math.abs(q)*140).toFixed(0)}px)`; }); } }
    }
    let on=-1; secs.forEach((s,i)=>{ if(s&&s.getBoundingClientRect().top<vh*.5) on=i; }); links.forEach((a,i)=>a.setAttribute('aria-current',i===on));
  }

  const ease=t=>1-Math.pow(1-t,4);
  function frame(ts){
    if(dirty){ dirty=false; scrollWork(); }
    if(scrollY<hero.offsetHeight){
      if(!t0) t0=ts;
      const p=still?0:clamp(scrollY/(hero.offsetHeight-H)*1.2); cur=cur===null?p:cur+(p-cur)*.18; if(Math.abs(p-cur)<.0004) cur=p;
      const a=still?1:clamp((ts-t0-700)/900);                       // opening slash, once the page is up
      let off=(1-ease(a))*near-(1-cur)*fs*.05+cur*far;
      if(cut.slash!==null){ cut.slash+=.03; if(cut.slash>=1) cut.slash=null; else off+=Math.sin(cut.slash*Math.PI*2)*(1-cut.slash)*fs*.16; }
      if(off!==last){ last=off; draw(off); }
      const f=cut.slash!==null?cut.slash*2.4:a<1?a*1.8:9; stage.style.setProperty('--flash',f<1?f:f<2?2-f:0); stage.style.setProperty('--fo',f<1?'0':'100%');
    }
    if(!still||!last||last===-1) requestAnimationFrame(frame); else setTimeout(()=>requestAnimationFrame(frame),200);
  }
  requestAnimationFrame(frame);
})();
