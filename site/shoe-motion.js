(() => {
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const items=[...document.querySelectorAll('.shoe-lineup figure')].map((figure,i)=>({figure,img:figure.querySelector('img'),i,x:0,y:0,vx:0,vy:0,rect:figure.getBoundingClientRect()}));
 let pointer=null,frame=0,previous=0;
 const measure=()=>items.forEach(item=>item.rect=item.figure.getBoundingClientRect());
 document.addEventListener('pointermove',e=>{if(fine.matches&&e.pointerType!=='touch'&&!e.target.closest('header,aside'))pointer={x:e.clientX,y:e.clientY};else pointer=null;},{passive:true});
 const leave=()=>{pointer=null;};document.documentElement.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);document.getElementById('menu').addEventListener('click',leave);
 function draw(now){frame=0;if(reduce.matches||document.hidden)return;const dt=Math.min((now-(previous||now))/1000,.032);previous=now;
 items.forEach(o=>{const r=o.rect,cx=r.left+r.width/2,cy=r.top+r.height/2;let tx=0,ty=0;
 if(pointer){const dx=pointer.x-cx,dy=pointer.y-cy,d=Math.hypot(dx,dy),reach=Math.max(200,r.width*.95),force=Math.max(0,1-d/reach);tx=-dx/Math.max(d,70)*10*force;ty=-dy/Math.max(d,70)*8*force;}
 o.vx+=((tx-o.x)*100-o.vx*11)*dt;o.vy+=((ty-o.y)*100-o.vy*11)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;
 const t=now/1000,phase=o.i*2.1;const floatY=Math.sin(t*(1.04-o.i*.08)+phase)*5,floatX=Math.sin(t*.48+phase)*1.5;
 o.img.style.translate=`${(o.x+floatX).toFixed(3)}px ${(o.y+floatY).toFixed(3)}px`;
 });frame=requestAnimationFrame(draw);}
 function start(){if(frame)cancelAnimationFrame(frame);frame=0;previous=0;if(reduce.matches){items.forEach(o=>o.img.style.removeProperty('translate'));return;}measure();if(!document.hidden)frame=requestAnimationFrame(draw);}
 window.addEventListener('resize',measure);window.addEventListener('scroll',measure,{passive:true});new ResizeObserver(measure).observe(document.querySelector('.shoe-lineup'));reduce.addEventListener('change',start);document.addEventListener('visibilitychange',start);start();

 const cursorLabel = document.getElementById('shoe-cursor-label');
 const hideLabel = () => { cursorLabel.classList.remove('is-visible'); };
 const cursorGap = 12;
 const cursorRoot = document.documentElement;
 const cursorLayer = document.querySelector('.custom-cursor');
 const cursorDot = cursorLayer.querySelector('.custom-cursor-dot');
 const trailLayer = cursorLayer.querySelector('.custom-cursor-trail');
 const trail = [[11, 0.38], [9, 0.27], [7, 0.18], [5, 0.11], [3, 0.06]].map(([size, opacity]) => {
   const dot = document.createElement('span');
   dot.className = 'custom-cursor-dot';
   dot.style.setProperty('--dot-size', `${size}px`);
   dot.style.setProperty('--dot-opacity', opacity);
   trailLayer.prepend(dot);
   return { dot, x: 0, y: 0 };
 });
 const cursorPoint = { x: 0, y: 0 };
 let trailFrame = 0;
 let trailTime = null;

 function trackLabel(image, x, y) {
   if (!image?.naturalWidth) {
     hideLabel();
     return;
   }

   // Limit hover to the image as drawn by object-fit: contain.
   const box = image.getBoundingClientRect();
   const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
   const insetX = (box.width - image.naturalWidth * scale) / 2;
   const insetY = (box.height - image.naturalHeight * scale) / 2;
   if (x < box.left + insetX || x > box.right - insetX ||
       y < box.top + insetY || y > box.bottom - insetY) {
     hideLabel();
     return;
   }

   const { cursorLabel: text, tone } = image.dataset;
   if (cursorLabel.dataset.tone !== tone) {
     cursorLabel.textContent = text;
     cursorLabel.dataset.tone = tone;
   }
   const { offsetWidth: width, offsetHeight: height } = cursorLabel;
   const left = x + cursorGap + width <= innerWidth ? x + cursorGap : x - cursorGap - width;
   const top = y + cursorGap + height <= innerHeight ? y + cursorGap : y - cursorGap - height;
   cursorLabel.style.translate = `${Math.max(0, left)}px ${Math.max(0, top)}px`;
   cursorLabel.classList.add('is-visible');
   return tone;
 }

 function placeDot(dot, x, y) {
   dot.style.translate = `${x}px ${y}px`;
 }

 function stopTrail() {
   cancelAnimationFrame(trailFrame);
   trailFrame = 0;
   trailTime = null;
 }

 function animateTrail(now) {
   const elapsed = trailTime === null ? 16 : now - trailTime;
   const ease = 1 - Math.exp(-elapsed / 34);
   let target = cursorPoint;
   let moving = false;
   for (const point of trail) {
     const dx = target.x - point.x;
     const dy = target.y - point.y;
     if (Math.hypot(dx, dy) > 0.25) {
       point.x += dx * ease;
       point.y += dy * ease;
       moving = true;
     } else {
       point.x = target.x;
       point.y = target.y;
     }
     placeDot(point.dot, point.x, point.y);
     target = point;
   }
   trailTime = moving ? now : null;
   trailFrame = moving ? requestAnimationFrame(animateTrail) : 0;
 }

 function stopCursor() {
   cursorRoot.classList.remove('has-custom-cursor');
   hideLabel();
   stopTrail();
 }

 function trackCursor(event) {
   if (event.pointerType !== 'mouse') {
     stopCursor();
     return;
   }
   const x = event.clientX;
   const y = event.clientY;
   const wasActive = cursorRoot.classList.contains('has-custom-cursor');
   const wasOverShoe = Boolean(cursorLayer.dataset.tone);
   const tone = trackLabel(event.target.closest('.shoe-lineup img[data-cursor-label]'), x, y);
   if (tone) cursorLayer.dataset.tone = tone;
   else delete cursorLayer.dataset.tone;

   cursorPoint.x = x;
   cursorPoint.y = y;
   placeDot(cursorDot, x, y);
   cursorRoot.classList.add('has-custom-cursor');
   if (tone || reduce.matches) {
     stopTrail();
     return;
   }
   if (!wasActive || wasOverShoe) {
     for (const point of trail) {
       point.x = x;
       point.y = y;
       placeDot(point.dot, x, y);
     }
   }
   if (!trailFrame) trailFrame = requestAnimationFrame(animateTrail);
 }

 document.addEventListener('pointermove', trackCursor, { passive: true });
 document.addEventListener('pointerdown', event => {
   if (event.pointerType !== 'mouse') stopCursor();
 });
 document.addEventListener('pointercancel', stopCursor);
 cursorRoot.addEventListener('pointerleave', stopCursor);
 window.addEventListener('blur', stopCursor);
 window.addEventListener('scroll', stopCursor, { passive: true });
 document.addEventListener('visibilitychange', () => {
   if (document.hidden) stopCursor();
 });
 document.addEventListener('keydown', event => {
   if (event.key === 'Tab') stopCursor();
 });
 document.addEventListener('focusin', event => {
   if (event.target.matches(':focus-visible')) stopCursor();
 });
 reduce.addEventListener('change', stopCursor);

 const headline = document.getElementById('scramble-headline');
 const headlineParts = [...headline.querySelectorAll('.scramble-part')].map(part => ({
   original: [...part.querySelector('.scramble-source').textContent],
   output: part.querySelector('.scramble-output')
 }));
 const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*+?';
 const scrambleHold = 90;
 const scrambleDuration = 540;
 const glyphInterval = 45;
 const letterCount = headlineParts.reduce((count, part) =>
   count + part.original.filter(character => character !== ' ').length, 0);
 let scrambleFrame = 0;

 function stopScramble() {
   cancelAnimationFrame(scrambleFrame);
   scrambleFrame = 0;
   headline.classList.remove('is-scrambling');
   for (const { output } of headlineParts) output.textContent = '';
 }

 function startScramble() {
   stopScramble();
   if (reduce.matches) return;
   const started = performance.now();
   let lastResolved = -1;
   let lastPaint = -Infinity;
   headline.classList.add('is-scrambling');

   function drawScramble(now) {
     const progress = Math.max(0, (now - started - scrambleHold) / scrambleDuration);
     if (progress >= 1) {
       stopScramble();
       return;
     }
     const resolved = Math.floor(progress * letterCount);
     if (resolved !== lastResolved || now - lastPaint >= glyphInterval) {
       let index = 0;
       for (const { original, output } of headlineParts) {
         output.textContent = original.map(character => {
           if (character === ' ' || index++ < resolved) return character;
           let replacement = glyphs[Math.floor(Math.random() * glyphs.length)];
           if (replacement === character) replacement = glyphs[(glyphs.indexOf(replacement) + 1) % glyphs.length];
           return replacement;
         }).join('');
       }
       lastResolved = resolved;
       lastPaint = now;
     }
     scrambleFrame = requestAnimationFrame(drawScramble);
   }

   drawScramble(started);
 }

 headline.addEventListener('pointerenter', event => {
   if (event.pointerType === 'mouse') startScramble();
 });
 headline.addEventListener('focus', () => {
   if (headline.matches(':focus-visible')) startScramble();
 });
 reduce.addEventListener('change', stopScramble);
})();
