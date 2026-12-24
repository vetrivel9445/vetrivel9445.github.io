/* The hero figure: one model drawn twice, solid on the manga side of the cut and as a wireframe on the blueprint side. */
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
const fig=document.querySelector('.fig'), stage=document.querySelector('.stage'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let r; try{ r=new THREE.WebGLRenderer({alpha:true,antialias:true}); }catch(e){}          // no WebGL: the still pictures stay
if(r) new GLTFLoader().load('./models/hologram.glb',g=>{
  r.setPixelRatio(Math.min(devicePixelRatio,2)); r.setClearColor(0,0); r.localClippingEnabled=true;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(28,1,.1,50); cam.position.set(0,1.0,4.6); cam.lookAt(0,1.0,0); cam.updateMatrixWorld();
  scene.add(new THREE.HemisphereLight(0xffffff,0x554433,2.2)); const sun=new THREE.DirectionalLight(0xffffff,4); sun.position.set(2,4,4); scene.add(sun);
  const solidP=[new THREE.Plane()], wireP=[new THREE.Plane()], wire=new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.5,clippingPlanes:wireP});
  const spin=new THREE.Group(), m=g.scene; scene.add(spin); spin.add(m);
  const b=new THREE.Box3().setFromObject(m); m.scale.setScalar(1.8/(b.max.y-b.min.y)); m.rotation.y=Math.PI;
  let hand,arm; const skins=[];
  m.traverse(o=>{ if(/RightHand$/.test(o.name)) hand=o; if(/RightArm$/.test(o.name)) arm=o; if(o.isMesh) skins.push(o); });
  const twin=(o,parent)=>{ o.frustumCulled=false; const w=o.clone(); w.material=wire; w.frustumCulled=false; if(o.isSkinnedMesh) w.bind(o.skeleton,o.bindMatrix); parent.add(w);
    (Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{ x.clippingPlanes=solidP; x.side=THREE.DoubleSide; }); };
  skins.forEach(o=>twin(o,o.parent));
  const sword=new THREE.Group(), part=(w,l,y,c)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,l,.02,1,l>.5?14:1),new THREE.MeshStandardMaterial({color:c,roughness:.35,emissive:c,emissiveIntensity:.25})); o.position.y=y; sword.add(o); twin(o,sword); };
  part(.034,1.02,.65,0xf4f7fa); part(.13,.025,.13,0xd9a520); part(.04,.28,-.01,0x1a1a1a); scene.add(sword);
  const mix=new THREE.AnimationMixer(m); mix.clipAction(g.animations.find(a=>a.name==='Idle')).play(); mix.update(.6);

  // drag sideways to turn the figure, tap to slash: same with a finger or a mouse
  let rot=-.35, vel=0, down=null, moved=0, swing=9;
  fig.addEventListener('pointerdown',e=>{ down=e.clientX; moved=0; fig.setPointerCapture(e.pointerId); });
  fig.addEventListener('pointermove',e=>{ if(down===null) return; const d=e.clientX-down; down=e.clientX; moved+=Math.abs(d); vel=d*.009; rot+=vel; if(still) render(0); });
  fig.addEventListener('pointerup',()=>{ if(down!==null&&moved<6&&!still){ swing=0; heroCut.slash=0; } down=null; });
  fig.addEventListener('pointercancel',()=>down=null);

  let size=0; const p=new THREE.Vector3(), A=new THREE.Vector3(), B=new THREE.Vector3(), N=new THREE.Vector3();
  const un=(v,x,y)=>v.set((x-(fig.offsetLeft-size/2))/size*2-1,1-(y-(fig.offsetTop-size/2))/size*2,.5).unproject(cam);
  function render(dt){
    if(fig.offsetWidth!==size){ size=fig.offsetWidth; r.setSize(size,size,false); }
    const c=heroCut.line; if(!c) return;
    un(A,c.x,c.y); un(B,c.x+Math.cos(c.th)*200,c.y+Math.sin(c.th)*200); un(N,c.x-Math.sin(c.th)*200,c.y+Math.cos(c.th)*200);
    solidP[0].setFromCoplanarPoints(cam.position,A,B); if(solidP[0].distanceToPoint(N)<0) solidP[0].negate(); wireP[0].copy(solidP[0]).negate();
    if(dt) mix.update(dt); if(down===null){ rot+=vel; vel*=.94; if(Math.abs(vel)<.002) rot+=(-.35-Math.round((rot+.35)/6.283)*-6.283-rot)*.02; }
    spin.rotation.y=rot;
    swing+=dt; const s=swing<.7?Math.sin(swing/.7*Math.PI):0; if(arm&&s) arm.rotation.x-=s*1.5;
    scene.updateMatrixWorld(true); hand.getWorldPosition(p); sword.position.copy(p); sword.position.z+=.05; sword.rotation.set(s*.5,0,(p.x<0?.5:-.5)*(1-s*3.2)); sword.updateMatrixWorld(true);
    r.render(scene,cam);
  }
  fig.append(r.domElement); let was=0;
  function loop(t){ requestAnimationFrame(loop); if(scrollY>stage.parentElement.offsetHeight||document.hidden){ was=t; return; } const dt=Math.min(.05,(t-was)/1000); was=t; render(dt); if(size&&heroCut.line) fig.classList.add('live'); }
  if(still){ const w=()=>heroCut.line?(render(0),fig.classList.add('live')):setTimeout(w,100); w(); addEventListener('resize',()=>setTimeout(()=>render(0),50)); } else requestAnimationFrame(loop);
},undefined,()=>{});
