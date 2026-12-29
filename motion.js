(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const figure = hero.querySelector('.figure');
  const photo = figure.querySelector('img');
  const eyes = figure.querySelector('canvas');
  const ctx = eyes.getContext('2d');
  const toggle = hero.querySelector('.motion');
  const portrait = hero.querySelector('.portrait');
  const eyewear = figure.querySelector('.glasses');
  const change = hero.querySelector('.switch-glasses');
  const status = hero.querySelector('.glasses-status');
  const looks = {shades:'Sunglasses', round:'Round glasses', none:'No glasses'};
  const styles = Object.keys(looks);
  let glassesMotion;
  try {
    const saved=localStorage.getItem('abishek-glasses');
    if(styles.includes(saved)) portrait.dataset.look=saved;
  } catch {}
  change.hidden=false;
  change.addEventListener('click',()=>{
    glassesMotion?.cancel();
    const look=styles[(styles.indexOf(portrait.dataset.look)+1)%styles.length];
    portrait.dataset.look=look;
    status.textContent=looks[look];
    try {localStorage.setItem('abishek-glasses',look)} catch {}
    if(active && look!=='none') glassesMotion=eyewear.animate([
      {transform:'translateY(-9%) rotate(-7deg)',opacity:0},
      {transform:'translateY(1%) rotate(1deg)',opacity:1,offset:.65},
      {transform:'none'}
    ],{duration:395,easing:'ease-out'});
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const preference = 'abishek-motion';
  let paused = false;
  try { paused = localStorage.getItem(preference) === 'off'; } catch {}
  let onScreen = true, running = false, active = false;
  let frame = 0, blinkTimer, glanceTimer, resetTimer, nod;
  let gazeX = 0, gazeY = 0, targetX = 0, targetY = 0;
  let lastTime = 0, blinkStart = -1000, wink = false;

  // Two cubic segments per lid in the coordinates of the original portrait.
  // The separate upper and lower arcs meet along a smiling crease.
  const sockets = [
    {
      center: [469,441], start: [393.8,447],
      upper: [395,417,420,391,452,392, 486,392,512,416,516.8,461],
      lower: [395,469,416,474,452,473, 478,473,515,468,516.8,461],
      shut: [404,448,427,441,453,443, 483,443,502,452,516.8,461],
      skin: ['#71351e','#b76036','#df8052','#8a4228']
    },
    {
      center: [654,440.5], start: [607,460.5],
      upper: [612,423,636,398,666,399.6, 697,399,723,414,726,445],
      lower: [610,465,643,464,666,465, 698,466,724,463,726,445],
      shut: [619,451,636,443,662,442, 688,441,712,445,726,445],
      skin: ['#72371e','#bc6538','#ef915b','#ac5c34']
    }
  ];
  const lerp = (a,b,t) => a+(b-a)*t;
  function lid(eye,points,close) {
    const curve = points.map((v,i)=>lerp(v,eye.shut[i],close));
    const path = new Path2D();
    path.moveTo(...eye.start);
    path.bezierCurveTo(...curve.slice(0,6));
    path.bezierCurveTo(...curve.slice(6));
    return path;
  }
  function between(top,bottom,start) {
    const path = new Path2D(top);
    path.bezierCurveTo(bottom[8],bottom[9],bottom[6],bottom[7],bottom[4],bottom[5]);
    path.bezierCurveTo(bottom[2],bottom[3],bottom[0],bottom[1],...start);
    path.closePath();
    return path;
  }
  function shade(gradient,colors) {
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  function paintEye(eye,amount) {
    const [cx,cy] = eye.center;
    const rim = lid(eye,eye.upper,0);
    const opening = between(rim,eye.lower,eye.start);
    const top = lid(eye,eye.upper,amount);
    const bottom = eye.lower.map((v,i)=>lerp(v,eye.shut[i],amount));
    const gap = between(top,bottom,eye.start);
    ctx.save();
    if(amount>.001) {
      // Light from above, softer occlusion where the lid folds under the brow.
      const skin = shade(ctx.createLinearGradient(0,389,0,473),eye.skin);
      ctx.fillStyle = skin;
      ctx.fill(opening);
      ctx.lineWidth = 2+14*Math.min(1,amount*3);
      ctx.strokeStyle = skin;
      ctx.lineCap = 'round';
      ctx.stroke(rim);
      ctx.lineWidth = 3;
      ctx.stroke(opening);
    }
    if(amount<.995) {
      ctx.save();
      ctx.clip(gap);
      const mid = (eye.start[0]+eye.upper[10])/2;
      const white = ctx.createRadialGradient(mid+2,424,5,mid,430,69);
      white.addColorStop(0,'#fff0df');
      white.addColorStop(.62,'#eed2be');
      white.addColorStop(.89,'#c09d87');
      white.addColorStop(1,'#86563e');
      ctx.fillStyle = white;
      ctx.fillRect(mid-70,380,140,104);
      // Project the portrait's brown iris onto each eyeball as the gaze turns.
      const yaw = gazeX*.36, pitch = gazeY*(gazeY<0 ? .29 : .19);
      ctx.save();
      ctx.translate(cx+49*Math.sin(yaw),cy+45*Math.sin(pitch));
      ctx.scale(Math.cos(yaw),Math.cos(pitch));
      ctx.beginPath();
      ctx.ellipse(0,0,32.7,31.7,0,0,Math.PI*2);
      ctx.clip();
      ctx.drawImage(photo,436,409,66,64,-33,-32,66,64);
      ctx.restore();
      ctx.strokeStyle = '#4c221c4d';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#38170bcc';
      ctx.shadowOffsetY = 5;
      ctx.shadowBlur = 12;
      ctx.stroke(top);
      ctx.restore();
    }
    if(amount>.001) {
      ctx.strokeStyle = '#371809';
      ctx.lineWidth = 4.6;
      ctx.shadowColor = '#703019a1';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
      ctx.stroke(top);
      ctx.strokeStyle = '#170c08';
      ctx.lineWidth = 2.7;
      ctx.stroke(top);
    }
    ctx.restore();
  }

  // Only redraw the small eye layer while the gaze or lids are changing.
  function requestPaint() {
    if(!frame && running) frame=requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    const dt = Math.max(0,Math.min(55,now-lastTime));
    lastTime = now;
    const blend = 1-Math.exp(-dt/47);
    gazeX = lerp(gazeX,targetX,blend);
    gazeY = lerp(gazeY,targetY,blend);
    if(Math.abs(gazeX-targetX)<.003) gazeX=targetX;
    if(Math.abs(gazeY-targetY)<.003) gazeY=targetY;
    const elapsed = Math.max(0,now-blinkStart);
    const close = wink?110:78, hold = wink?185:28, open = wink?175:128;
    const progress = Math.max(0,Math.min(1,elapsed/close,1-(elapsed-close-hold)/open));
    const lidAmount = progress*progress*(3-2*progress);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,eyes.width,eyes.height);
    if(Math.abs(gazeX)+Math.abs(gazeY)>.001 || lidAmount>0) {
      ctx.setTransform(2,0,0,2,-376*2,-370*2);
      paintEye(sockets[0],wink?0:lidAmount);
      paintEye(sockets[1],lidAmount);
    }
    if(gazeX!==targetX || gazeY!==targetY || elapsed<close+hold+open) requestPaint();
  }
  function look(x,y) {
    targetX=x;
    targetY=y;
    requestPaint();
  }
  function blink(delay) {
    clearTimeout(blinkTimer);
    blinkTimer=setTimeout(()=>{
      wink=false;
      blinkStart=performance.now();
      requestPaint();
      blink(3150+Math.random()*3150);
    },delay);
  }
  function glance(delay) {
    clearTimeout(glanceTimer);
    glanceTimer=setTimeout(()=>{
      const right = Math.random()>.5;
      look(right ? .85 : -.85,right ? -.37 : .42);
      resetTimer=setTimeout(()=>look(0,0),780);
      glance(4600+Math.random()*2500);
    },delay);
  }
  function release() {
    if(!running) return;
    clearTimeout(resetTimer);
    look(0,0);
    glance(3650);
  }
  hero.addEventListener('pointermove',e=>{
    if(!running || e.pointerType==='touch' || (wink && performance.now()-blinkStart<650)) return;
    clearTimeout(resetTimer);
    clearTimeout(glanceTimer);
    const box = eyes.getBoundingClientRect();
    const x = e.clientX-box.left-box.width/2;
    const y = e.clientY-box.top-box.height*.63;
    const distance = Math.hypot(x,y,box.width*.88);
    look(x/distance,y/distance);
    resetTimer=setTimeout(release,2850);
  },{passive:true});
  hero.addEventListener('pointerleave',release);
  hero.querySelector('.greet').addEventListener('click',()=>{
    if(!running) return;
    clearTimeout(resetTimer);
    clearTimeout(glanceTimer);
    if(portrait.dataset.look==='shades'){
      glassesMotion?.cancel();
      glassesMotion=eyewear.animate([
        {transform:'none'},
        {transform:'translateY(6.8%) rotate(3deg)',offset:.16},
        {transform:'translateY(6.8%) rotate(3deg)',offset:.71},
        {transform:'none'}
      ],{duration:780,easing:'ease-in-out'});
    }
    wink=true;
    blinkStart=performance.now();
    look(.03,0);
    blink(3850);
    resetTimer=setTimeout(()=>{
      look(.87,-.42);
      resetTimer=setTimeout(release,940);
    },500);
    nod?.cancel();
    nod=figure.animate([
      {transform:'none'},
      {transform:'translateY(1.4%) rotate(3deg)',offset:.31},
      {transform:'translateY(.2%) rotate(-1.3deg)',offset:.65},
      {transform:'none'}
    ],{duration:770,easing:'ease-in-out'});
  });

  function syncPortrait() {
    const awake = onScreen && !document.hidden;
    hero.classList.toggle('away',!awake);
    const next = Boolean(active && awake && ctx && photo.complete && photo.naturalWidth>0);
    if(running===next) return;
    running = next;
    if(running) {
      blink(1680);
      glance(2820);
    } else {
      clearTimeout(blinkTimer);
      clearTimeout(glanceTimer);
      clearTimeout(resetTimer);
      cancelAnimationFrame(frame);
      frame=0;
      nod?.cancel();
      glassesMotion?.cancel();
      gazeX=gazeY=targetX=targetY=0;
      blinkStart=-1000;
      ctx?.setTransform(1,0,0,1,0,0);
      ctx?.clearRect(0,0,eyes.width,eyes.height);
    }
  }
  photo.addEventListener('load',syncPortrait);
  document.addEventListener('visibilitychange',syncPortrait);
  if('IntersectionObserver' in window) {
    const sceneObserver = new IntersectionObserver(([entry])=>{
      onScreen=entry.isIntersecting;
      syncPortrait();
    });
    sceneObserver.observe(hero);
    const views=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const el=entry.target;
        if(el.classList.contains('bubble')) el.classList.toggle('away',!entry.isIntersecting);
        if(!entry.isIntersecting) continue;
        if(!el.classList.contains('bubble')) views.unobserve(el);
        if(!active || el.dataset.shown) continue;
        el.dataset.shown='true';
        el.classList.add('reveal');
        el.addEventListener('animationend',e=>{
          if(e.target===el && (!el.classList.contains('bolt') || e.animationName==='spark')) el.classList.remove('reveal');
        });
      }
    },{rootMargin:'0px 0px -3% 0px'});
    document.querySelectorAll('.section>div:first-child:not(.eyebrow),.roles article,.decal,#work .eyebrow,#work h2,.tabs,.closing,.bottom').forEach(el=>{
      if(el.matches('article, #work h2')) el.style.setProperty('--delay','65ms');
      views.observe(el);
    });
  }
  function updateMotion() {
    active=!paused && !reduced.matches;
    root.classList.toggle('still',!active);
    root.classList.toggle('live',active);
    toggle.hidden=reduced.matches;
    toggle.title=active?'Pause animations':'Play animations';
    toggle.setAttribute('aria-label',toggle.title);
    if(!active) {
      root.classList.remove('enter');
      document.dispatchEvent(new Event('portfolio:pause'));
      document.querySelectorAll('.fleck').forEach(el=>el.remove());
      document.querySelectorAll('.reveal,.switch').forEach(el=>el.classList.remove('reveal','switch'));
    }
    placeMarker();
    syncPortrait();
  }
  toggle.addEventListener('click',()=>{
    paused=!paused;
    try { localStorage.setItem(preference,paused?'off':'on'); } catch {}
    updateMotion();
  });
  reduced.addEventListener('change',updateMotion);
  updateMotion();
  if(active && !location.hash && window.scrollY===0) {
    root.classList.add('enter');
    setTimeout(()=>root.classList.remove('enter'),1450);
  }
})();
