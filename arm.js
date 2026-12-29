// Adapted from abishek2-gif/Arduino-robotics-arm (index-1.html and robotic-arm-showcase.html).
// MIT license in assets/robotic-arm-license.txt. All animation runs locally.
(() => {
'use strict';
const $=s=>document.querySelector(s);
const play=$('#arm-play'), reset=$('#arm-reset'), phase=$('#phase'), dialog=$('#explainer'), film=$('#explainer video');
const inputs=[...document.querySelectorAll('.axes input')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let canvas=$('#arm');
const A={x:1.32,z:1.85},B={x:1.32,z:-1.85},SY=1,L1=1.7,L2=1.55,T=.6;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const mix=(a,b,u)=>a+(b-a)*u;
function model(THREE){
 const options={antialias:true,alpha:true};
 const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
 if(!context)return flat();
 const R=new THREE.WebGLRenderer({canvas,context,...options});
 R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
 R.outputEncoding=THREE.sRGBEncoding;
 R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
 const S=new THREE.Scene(),cam=new THREE.OrthographicCamera(-3.8,3.8,2.32,-2.32,.1,50);
 S.fog=new THREE.Fog(0x29352d,10.8,17);
 S.add(new THREE.HemisphereLight(0xf3ffed,0x909897,1.05));
 const sun=new THREE.DirectionalLight(0xfff3de,1.46);
 sun.position.set(4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00042;S.add(sun);
 const rim=new THREE.DirectionalLight(0x9beaff,1.3);rim.position.set(-4,3,-2);S.add(rim);
 var mM=new THREE.MeshStandardMaterial({color:0xe8eadd,metalness:.45,roughness:.38}),
 mD=new THREE.MeshStandardMaterial({color:0x28352f,metalness:.5,roughness:.5}),
 mA=new THREE.MeshStandardMaterial({color:0xc6f681,emissive:0x518a30,emissiveIntensity:1.4,roughness:.3}),
 mC=new THREE.MeshStandardMaterial({color:0xff963f,emissive:0x351200,roughness:.45,metalness:.1});
function box(w,h,d,m,x,y,z){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x||0,y||0,z||0);return o}
function cyl(r,h,m,seg){return new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||40),m)}
function joint(g){var c=cyl(.3,.5,mD);c.rotation.x=Math.PI/2;g.add(c);[-1,1].forEach(function(s){var t=new THREE.Mesh(new THREE.TorusGeometry(.3,.035,12,40),mA);t.position.z=s*.26;g.add(t)})}
function link(g,L){g.add(box(.36,L,.3,mM,0,L/2,0));g.add(box(.39,L*.55,.07,mA,0,L/2,.17));g.add(box(.39,L*.55,.07,mD,0,L/2,-.17))}
var fl=new THREE.Mesh(new THREE.CircleGeometry(12,64),new THREE.MeshStandardMaterial({color:0x1b251e,metalness:.3,roughness:.65}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;S.add(fl);
var gr=new THREE.GridHelper(20,40,0xc6f681,0x6c866f);gr.position.y=.005;gr.material.transparent=true;gr.material.opacity=.22;S.add(gr);
function pad(x,z,c){var p=new THREE.Mesh(new THREE.RingGeometry(.42,.5,48),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));p.rotation.x=-Math.PI/2;p.position.set(x,.012,z);S.add(p)}
pad(A.x,A.z,0xc6f681);pad(B.x,B.z,0x89deff);
var base=new THREE.Group();S.add(base);
base.add(cyl(1.15,.25,mD,64)).position.y=.125;
var br=new THREE.Mesh(new THREE.TorusGeometry(1.0,.03,12,64),mA);br.rotation.x=Math.PI/2;br.position.y=.27;base.add(br);
var tur=new THREE.Group();tur.position.y=.25;base.add(tur);
var tb=cyl(.78,.6,mM,48);tb.position.y=.3;tur.add(tb);
var tr=new THREE.Mesh(new THREE.TorusGeometry(.78,.03,12,48),mA);tr.rotation.x=Math.PI/2;tr.position.y=.5;tur.add(tr);

var sh=new THREE.Group();sh.position.y=SY-.25;tur.add(sh);joint(sh);link(sh,L1);
var el=new THREE.Group();el.position.y=L1;sh.add(el);joint(el);link(el,L2);
var wr=new THREE.Group();wr.position.y=L2;el.add(wr);
var wj=cyl(.2,.4,mD,32);wj.rotation.x=Math.PI/2;wr.add(wj);
wr.add(box(.34,.3,.62,mM,0,.22,0));wr.add(box(.36,.06,.64,mA,0,.38,0));
var f1=box(.14,.42,.08,mD,0,.55,.3),f2=box(.14,.42,.08,mD,0,.55,-.3);wr.add(f1);wr.add(f2);

 const cube=box(.5,.5,.5,mC,A.x,.25,A.z); S.add(cube);
 S.traverse(o=>{if(o.isMesh&&o!==fl)o.castShadow=true});
 let w,h;
 return p=>{
  if(w!==canvas.clientWidth||h!==canvas.clientHeight){
   w=canvas.clientWidth;h=canvas.clientHeight;R.setSize(w,h,false);
  }
  const rise=Math.max(0,p.y-3.15);
  cam.position.set(8,5.4+rise*.5,2.8);cam.lookAt(.45,1.38+rise*.45,-.06);
  cam.zoom=.97-rise*.16;cam.updateProjectionMatrix();
  tur.rotation.y=p.yaw; sh.rotation.z=-p.phi; el.rotation.z=-p.th;
  wr.rotation.z=-(Math.PI-p.phi-p.th);
  f1.position.z=p.g;f2.position.z=-p.g;
  cube.position.set(...p.block);cube.rotation.y=p.spin;
  R.render(S,cam);
 };
}
// Lightweight projection for browsers with no WebGL support.
function flat(){
 const c=canvas.getContext('2d');
 canvas.width=1312;canvas.height=800;c.scale(2,2);
 const pos=(x,y,z)=>[305+(x*.34-z*.94)*82,294-y*75+(x*.94+z*.34)*29];
 function stroke(a,b,w,color){c.lineWidth=w;c.lineCap='round';c.strokeStyle=color;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 function ring(a,w,h,col,fill){c.beginPath();c.ellipse(...a,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();c.lineWidth=3;c.strokeStyle=col;c.stroke()}
 return p=>{
  c.clearRect(0,0,656,400);
  c.save();
  const zoom=clamp(236/Math.max(1,294-pos(p.x,p.y,p.z)[1]),.63,1);
  c.translate(305,294);c.scale(zoom,zoom);c.translate(-305,-294);
  for(let i=-12;i<=12;i++){
   stroke(pos(i/2,0,-10),pos(i/2,0,10),1,'#ffffff18');
   stroke(pos(-10,0,i/2),pos(10,0,i/2),1,'#ffffff18');
  }
  [A,B].forEach((a,i)=>ring(pos(a.x,0,a.z),39,15,i?'#88dcff':'#d2f897','#27352b'));
  ring(pos(0,0,0),90,28,'#1e281f','#18261e');stroke(pos(0,.18,0),pos(0,.73,0),74,'#819285');
  ring(pos(0,.65,0),53,17,'#c5ed87','#374638');
  const joint=pos(0,SY,0),e=pos(L1*Math.sin(p.phi)*Math.cos(p.yaw),SY+L1*Math.cos(p.phi),-L1*Math.sin(p.phi)*Math.sin(p.yaw)),w=pos(p.x,p.y,p.z);
  for(const [a,b] of [[joint,e],[e,w]]){
   stroke(a,b,34,'#203126');stroke(a,b,27,'#d5ddd3');stroke(a,b,7,'#9acf6c');
  }
  for(const a of [joint,e,w]){ring(a,18,18,'#c7f385','#203126');ring(a,7,7,'#697b69','#929f91')}
  const [x,y]=pos(...p.block);
  c.fillStyle='#ff9e4a';c.fillRect(x-18,y-19,36,38);c.fillStyle='#ffd195';c.fillRect(x-18,y-19,36,7);
  for(const s of [-1,1]){
   const end=[w[0]+s*p.g*78,w[1]+23];stroke(w,end,10,'#c6f681');stroke(end,[end[0],end[1]+31],8,'#a1ada7');
  }
  c.restore();
 };
}
let draw;
try{draw=model(window.THREE)}catch{
 const clean=canvas.cloneNode(false);canvas.replaceWith(clean);canvas=clean;draw=flat();
}
const frames=[
 [0,1.2,2.6,0,.44,'Home'], [1.8,A.x,1.9,A.z,.44,'Reach'], [3,A.x,.85,A.z,.44,'Lower'],
 [3.8,A.x,.85,A.z,.29,'Grip'], [5.0,A.x,1.94,A.z,.29,'Lift'], [7.2,B.x,1.94,B.z,.29,'Transfer'],
 [8.5,B.x,.85,B.z,.29,'Place'], [9.3,B.x,.85,B.z,.44,'Release'], [10.6,B.x,1.94,B.z,.44,'Lift'],
 [12.2,1.2,2.6,0,.44,'Return']
];
let state, elapsed=0, frame=0, last=0, running=false, visible=false, started=false, paused=false, resumeFilm=false;
function show(p,angles,label){
 state=p;draw(p);phase.textContent=label;
 inputs.forEach((input,i)=>{
  const angle=Math.round(angles[i]);
  input.value=angle;input.previousElementSibling.textContent=input.value+'°';
  input.setAttribute('aria-valuetext',input.value+' degrees');
 });
}
function pose(t){
 let i=1;while(i<frames.length-1&&t>frames[i][0])i++;
 const a=frames[i-1],b=frames[i],k=clamp((t-a[0])/(b[0]-a[0]),0,1);
 const [,x,y,z,g]=a.slice(0,5).map((v,n)=>mix(v,b[n],k*k*(3-2*k)));
 const yaw=Math.atan2(-z,x),r=Math.hypot(x,z),h=y-SY,d=Math.hypot(r,h);
 const th=Math.acos(clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1));
 const phi=Math.atan2(r,h)-Math.atan2(L2*Math.sin(th),L1+L2*Math.cos(th));
 const block=t<3.8?[A.x,.25,A.z]:t>8.5?[B.x,.25,B.z]:[x,y-T,z];
 const spin=Math.atan2(-block[2],block[0]);
 show({x,y,z,g,yaw,phi,th,block,spin},[90+deg(yaw),90+deg(phi),20+deg(th)*.9,45+(g-.29)*500],t===0?'Home':b[5]);
}
function manual(label='Manual'){
 const vals=inputs.map(e=>e.valueAsNumber),[base,shoulder,elbow,grip]=vals;
 const yaw=rad(base-90),phi=rad(shoulder-90),th=rad((elbow-20)/.9),g=.29+(grip-45)/500;
 const r=L1*Math.sin(phi)+L2*Math.sin(phi+th),y=SY+L1*Math.cos(phi)+L2*Math.cos(phi+th);
 show({x:r*Math.cos(yaw),y,z:-r*Math.sin(yaw),g,yaw,phi,th,block:[A.x,.25,A.z],spin:Math.atan2(-A.z,A.x)},vals,label);
}
function tick(now){
 if(!running||!visible||document.hidden||dialog.open){frame=last=0;return}
 if(last)elapsed+=Math.min(.38,(now-last)/1000);
 last=now;pose(elapsed);
 if(elapsed>=12.2){stop(false);phase.textContent='Complete';play.textContent='Replay';return}
 frame=requestAnimationFrame(tick);
}
function schedule(){
 cancelAnimationFrame(frame);last=0;
 if(running&&visible&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(tick);
}
function start(){
 if(!paused)elapsed=0;
 started=running=true;paused=false;pose(elapsed);play.textContent='Pause';schedule();
}
function stop(pause){
 started=true;paused=pause;running=false;schedule();
 play.textContent=pause?'Resume':'Play demo';
}
inputs.forEach(input=>input.addEventListener('input',()=>{stop(false);manual()}));
play.addEventListener('click',()=>{if(running){stop(true);phase.textContent='Paused'}else start()});
reset.addEventListener('click',()=>{stop(false);inputs.forEach(e=>e.value=90);manual('Neutral')});
pose(0);
new ResizeObserver(()=>{if(state)draw(state)}).observe(canvas);
new IntersectionObserver(([e])=>{
 visible=e.isIntersecting;
 if(visible&&!started&&!reduce.matches&&!document.documentElement.classList.contains('still'))start();else schedule();
},{threshold:0.15}).observe(canvas);
document.addEventListener('visibilitychange',schedule);
document.addEventListener('portfolio:pause',()=>{if(running){stop(true);phase.textContent='Paused'}});
reduce.addEventListener('change',()=>{if(reduce.matches&&running){stop(true);phase.textContent='Paused'}});
$('#watch').addEventListener('click',()=>{
 resumeFilm=running;dialog.showModal();schedule();film.currentTime=0;
 film.play().catch(()=>{ /* Native controls remain available if autoplay is disabled. */ });
});
$('#film-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{film.pause();if(resumeFilm)schedule()});
})();
