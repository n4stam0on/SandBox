/* main.js — Dream/Void Ultimate Sandbox (hardened)
   - Theme toggle + localStorage (+ Accent sliders w/ persistence)
   - Weather (rain/snow/stars/fog)
   - Hamburger nav, lightbox (uses data-full), typewriter, reveal
   - Cursor orb + text trail
   - Moon movement (WASD/arrows) + DOM stars
   - Canvas starfield + planets (click add, right-click remove)
   - Star Rain with speed control (guarded)
   - Modal system via [data-open-modal] (works site-wide)
*/

(function () {
  const root = document.body;

  // === NAV ===
  try {
    const nav = document.getElementById('primary-nav');
    const burger = document.querySelector('.hamburger');
    if (burger && nav) {
      burger.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(isOpen));
      });
    }
  } catch (e) { console.warn('Nav init failed:', e); }

  // === THEME + ACCENT SLIDERS ===
  try {
    const themeToggle = document.getElementById('themeToggle');
    // theme persist
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) root.setAttribute('data-theme', savedTheme);
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const next = (root.getAttribute('data-theme') || 'dream') === 'dream' ? 'void' : 'dream';
        root.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        themeToggle.setAttribute('aria-pressed', String(next !== 'dream'));
      });
    }

    // accent sliders (persist h/s/l + computed --accent)
    const hue = document.getElementById('accentHue');
    const sat = document.getElementById('accentSat');
    const lig = document.getElementById('accentLight');

    function applyAccent(h, s, l) {
      root.style.setProperty('--accent-h', h);
      root.style.setProperty('--accent-s', s + '%');
      root.style.setProperty('--accent-l', l + '%');
      root.style.setProperty('--accent', `hsl(${h} ${s}% ${l}%)`);
    }

    // load saved accent if present
    const savedAccent = (() => {
      try { return JSON.parse(localStorage.getItem('accent') || 'null'); } catch { return null; }
    })();
    if (savedAccent) {
      if (hue) hue.value = savedAccent.h;
      if (sat) sat.value = savedAccent.s;
      if (lig) lig.value = savedAccent.l;
      applyAccent(savedAccent.h, savedAccent.s, savedAccent.l);
    } else if (hue && sat && lig) {
      // apply current inputs on first load
      applyAccent(+hue.value, +sat.value, +lig.value);
    }

    function onAccentInput() {
      if (!hue || !sat || !lig) return;
      const h = +hue.value, s = +sat.value, l = +lig.value;
      applyAccent(h, s, l);
      localStorage.setItem('accent', JSON.stringify({ h, s, l }));
    }
    [hue, sat, lig].forEach(el => el && el.addEventListener('input', onAccentInput));
  } catch (e) { console.warn('Theme/Accent init failed:', e); }

  // === WEATHER ===
  try {
    let weatherLayer = null, fogLayer = null;
    const weatherSelect = document.getElementById('weatherSelect');

    function clearWeather() {
      if (weatherLayer) weatherLayer.remove();
      if (fogLayer) fogLayer.remove();
      weatherLayer = fogLayer = null;
    }
    function mk(el, cls){ const d=document.createElement(el); if(cls) d.className=cls; return d; }
    function setWeather(kind){
      clearWeather();
      if (kind === 'none') return;
      weatherLayer = mk('div','weather-layer'); document.body.appendChild(weatherLayer);

      if (kind === 'rain'){
        for (let i=0;i<80;i++){
          const d = mk('div','drop');
          d.style.left = (Math.random()*100)+'vw';
          d.style.top  = (-Math.random()*100)+'vh';
          d.style.opacity = (0.25 + Math.random()*0.45);
          d.style.height  = (48 + Math.random()*64)+'px';
          d.style.setProperty('--rain-speed', (0.6 + Math.random()*0.9)+'s');
          weatherLayer.appendChild(d);
        }
      }
      if (kind === 'snow'){
        for (let i=0;i<90;i++){
          const f = mk('div','flake');
        f.style.left = (Math.random()*100)+'vw';
          f.style.top  = (-Math.random()*100)+'vh';
          f.style.setProperty('--snow-speed', (2.5 + Math.random()*3)+'s');
          weatherLayer.appendChild(f);
        }
      }
      if (kind === 'stars'){
        for (let i=0;i<130;i++){
          const s = mk('div','star');
          s.style.left = (Math.random()*100)+'vw';
          s.style.top  = (Math.random()*100)+'vh';
          s.style.animationDelay = (Math.random()*2)+'s';
          weatherLayer.appendChild(s);
        }
      }
      if (kind === 'fog'){
        fogLayer = mk('div','fog');
        document.body.appendChild(fogLayer);
      }
    }

    const saved = localStorage.getItem('weather') || 'rain';
    if (weatherSelect) {
      weatherSelect.value = saved;
      setWeather(saved);
      weatherSelect.addEventListener('change', e => {
        const k = e.target.value;
        setWeather(k);
        localStorage.setItem('weather', k);
      });
    }
  } catch (e) { console.warn('Weather init failed:', e); }

  // === LIGHTBOX (gallery) — prefers data-full ===
  try {
    const lb = document.getElementById('lightbox') || (()=>{ const el=document.createElement('div'); el.className='lightbox'; el.id='lightbox'; el.innerHTML='<img alt="lightbox image">'; document.body.appendChild(el); return el; })();
    const lbImg = lb.querySelector('img');
    document.querySelectorAll('.lightboxable').forEach(img => {
      img.addEventListener('click', ()=>{
        const full = img.dataset.full || img.src;
        lbImg.src = full;
        lb.classList.add('open');
      });
    });
    lb.addEventListener('click', ()=> lb.classList.remove('open'));
  } catch (e) { console.warn('Lightbox init failed:', e); }

  // === TYPEWRITER / REVEAL ===
  try {
    document.querySelectorAll('.typewriter').forEach(el => {
      const phrases = JSON.parse(el.getAttribute('data-type') || '["Welcome"]');
      let idx=0, pos=0, dir=1;
      (function tick(){
        const t = phrases[idx];
        pos += dir;
        el.textContent = t.slice(0,pos);
        if (pos===t.length){ dir=-1; setTimeout(tick, 1200); return; }
        if (pos===0){ dir=1; idx=(idx+1)%phrases.length; }
        setTimeout(tick, dir>0? 70 : 35);
      })();
    });

    const io = new IntersectionObserver(entries => {
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target);} });
    }, {threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  } catch (e) { console.warn('Typewriter/Reveal init failed:', e); }

  // === CURSOR ORB + TEXT TRAIL ===
  try {
    const orb = document.createElement('div'); orb.className='cursor-orb'; document.body.appendChild(orb);
    const trails=[]; let trailText='';
    document.addEventListener('mousemove', (e)=>{
      orb.style.left = e.clientX+'px'; orb.style.top = e.clientY+'px';
      if (!trailText) return;
      const span = document.createElement('div');
      span.className='trail'; span.textContent = trailText[Math.floor(Math.random()*trailText.length)];
      span.style.left=e.clientX+'px'; span.style.top=e.clientY+'px';
      document.body.appendChild(span); trails.push(span);
      setTimeout(()=>{ span.style.opacity='0'; setTimeout(()=>span.remove(),400); }, 400);
      if (trails.length>60){ const old=trails.shift(); old && old.remove(); }
    });
    document.getElementById('trailText')?.addEventListener('input', (e)=>{ trailText = e.target.value; });
  } catch (e) { console.warn('Cursor/Trail init failed:', e); }

  // === RANDOM LINES / QUOTES / NAMES ===
  try {
    const lines = ["Let’s build a dream you can demo.","Your sandbox > your limits.","Code softly, carry big vibes."];
    const rl = document.getElementById('randomLine'); if (rl) rl.textContent = lines[Math.floor(Math.random()*lines.length)];

    const quotes = [
      "Dreams drift like rain—gentle but endless.",
      "Where the void whispers, the stars answer.",
      "Light carves paths through quiet shadows.",
      "Tonight remembers what daylight forgot.",
      "Every fragment knows the way home."
    ];
    const nameLeft = ["Lumi","Noct","Vira","Eris","Nyxa","Astra","Vox","Sol","Vei","Kairo"];
    const nameRight= ["lene","thys","elle","ron","xis","aria","ith","is","veil","os"];
    function newQuote(){ const q=document.getElementById('quoteBox'); if(q) q.textContent = quotes[Math.floor(Math.random()*quotes.length)]; }
    function newName(){ const n=document.getElementById('nameBox'); if(n) n.textContent = nameLeft[Math.floor(Math.random()*nameLeft.length)] + nameRight[Math.floor(Math.random()*nameRight.length)]; }
    document.getElementById('newQuote')?.addEventListener('click', newQuote); newQuote();
    document.getElementById('newName')?.addEventListener('click', newName);
  } catch (e) { console.warn('Quote/Name init failed:', e); }

  // === MOON MOVEMENT + DOM STARS ===
  try {
    const ghost = document.getElementById('ghost');
    const playArea = document.getElementById('playArea');
    const centerGhostBtn = document.getElementById('centerGhost');
    const spawnStarsBtn = document.getElementById('spawnStars');
    const clearStarsBtn = document.getElementById('clearStars');

    if (ghost && playArea) {
      let pos = { x: 50, y: 50 };
      const clamp=(n,min,max)=>Math.max(min, Math.min(max, n));
      const renderGhost=()=>{ ghost.style.left=pos.x+'%'; ghost.style.top=pos.y+'%'; ghost.style.transform='translate(-50%,-50%)'; };
      renderGhost();

      document.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase(); const step = e.shiftKey ? 4 : 2;
        if (['arrowup','w'].includes(k)) { pos.y = clamp(pos.y - step, 0, 100); renderGhost(); }
        if (['arrowdown','s'].includes(k)) { pos.y = clamp(pos.y + step, 0, 100); renderGhost(); }
        if (['arrowleft','a'].includes(k)) { pos.x = clamp(pos.x - step, 0, 100); renderGhost(); }
        if (['arrowright','d'].includes(k)) { pos.x = clamp(pos.x + step, 0, 100); renderGhost(); }
      });

      centerGhostBtn?.addEventListener('click', ()=>{ pos = {x:50, y:50}; renderGhost(); });

      function addStar(){
        const star = document.createElement('div');
        star.className = 'star';
        const x = Math.random()*100, y = Math.random()*100, size = 4 + Math.random()*12;
        Object.assign(star.style, {left:x+'%', top:y+'%', width:size+'px', height:size+'px', borderRadius:'50%', position:'absolute',
          background:'radial-gradient(circle, rgba(255,255,255,.9), rgba(255,255,255,0))', opacity:'0', transition:'opacity 120ms ease-out'});
        playArea.appendChild(star);
        requestAnimationFrame(()=> star.style.opacity='1');
        setTimeout(()=>{ star.style.opacity='0'; setTimeout(()=>star.remove(), 400); }, 1500 + Math.random()*1500);
      }
      spawnStarsBtn?.addEventListener('click', ()=>{ for(let i=0;i<20;i++) addStar(); });
      clearStarsBtn?.addEventListener('click', ()=> playArea.querySelectorAll('.star').forEach(el=>el.remove()));
    }
  } catch (e) { console.warn('Moon movement failed:', e); }

  // === CANVAS STARFIELD + PLANETS ===
  try {
    const canvas = document.getElementById('starfield');
    if (canvas && canvas.getContext) {
      const ctx = canvas.getContext('2d');
      const DPR = Math.min(window.devicePixelRatio || 1, 2);
      function fitCanvas(){
        const cssW = Number(canvas.getAttribute('width'))  || canvas.clientWidth  || 900;
        const cssH = Number(canvas.getAttribute('height')) || canvas.clientHeight || 260;
        canvas.width  = cssW * DPR;
        canvas.height = cssH * DPR;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      }
      fitCanvas(); window.addEventListener('resize', fitCanvas);

      const RND = (min, max) => min + Math.random() * (max - min);
      const pick = arr => arr[Math.floor(Math.random() * arr.length)];
      const accent = () => getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ffb0f7';

      const stars = Array.from({length: 120}, () => ({
        x: Math.random() * (canvas.width / DPR),
        y: Math.random() * (canvas.height / DPR),
        r: Math.random() * 1.6 + 0.4,
        s: Math.random() * 0.7 + 0.2
      }));

      const palette = () => ([accent(), '#8a7fff','#ffd37f','#6fd0ff','#ff9bd6']);
      function newPlanet(x, y) {
        const color = pick(palette());
        const r = RND(16, 36);
        const ring = Math.random() < 0.55;
        return {x:x??RND(20,canvas.width/DPR-20), y:y??RND(20,canvas.height/DPR-20),
                r, vx:RND(-0.12,0.12), vy:RND(-0.06,0.06),
                color, tilt:RND(-0.7,0.7), ring,
                parallax:RND(0.15,0.45), glow:RND(0.25,0.5)};
      }
      const planets = [ newPlanet(130,120), newPlanet(420,220) ];
      canvas.addEventListener('click',(e)=>{
        const rect=canvas.getBoundingClientRect();
        planets.push(newPlanet(e.clientX-rect.left,e.clientY-rect.top));
      });
      canvas.addEventListener('contextmenu',(e)=>{e.preventDefault();planets.pop();});

      function drawStar(s){ ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill(); }
      function drawPlanet(p){
        ctx.save();
        const halo = ctx.createRadialGradient(p.x,p.y,p.r*0.4,p.x,p.y,p.r*(1.25+p.glow));
        halo.addColorStop(0,p.color); halo.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=halo; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(1.25+p.glow),0,Math.PI*2); ctx.fill();
        const body=ctx.createRadialGradient(p.x-p.r*0.35,p.y-p.r*0.35,p.r*0.2,p.x,p.y,p.r);
        body.addColorStop(0,'rgba(255,255,255,0.85)'); body.addColorStop(0.25,p.color); body.addColorStop(1,'#0b0b14');
        ctx.fillStyle=body; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
        if(p.ring){ ctx.translate(p.x,p.y); ctx.rotate(p.tilt);
          ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2;
          ctx.beginPath(); ctx.ellipse(0,0,p.r*1.35,p.r*0.55,0,0,Math.PI*2); ctx.stroke();
        }
        ctx.restore();
      }

      (function step(){
        ctx.clearRect(0,0,canvas.width,canvas.height);
        for(const st of stars){ st.x+=st.s*0.3; if(st.x>canvas.width/DPR) st.x=0; drawStar(st); }
        const W=canvas.width/DPR,H=canvas.height/DPR;
        for(const p of planets){
          p.x+=p.vx*p.parallax; p.y+=p.vy*p.parallax;
          if(p.x<-p.r) p.x=W+p.r; if(p.x>W+p.r) p.x=-p.r;
          if(p.y<-p.r) p.y=H+p.r; if(p.y>H+p.r) p.y=-p.r;
          drawPlanet(p);
        }
        requestAnimationFrame(step);
      })();

      const observer=new MutationObserver(()=>{planets.forEach(p=>{if(Math.random()<0.5)p.color=pick(palette());});});
      observer.observe(document.body,{attributes:true,attributeFilter:['style','data-theme']});
    }
  } catch (e) { console.warn('Canvas starfield failed:', e); }

  // === STAR RAIN (guarded) ===
  try {
    const starRainBox = document.getElementById('starRainBox');
    const toggleStarRain = document.getElementById('toggleStarRain');
    const starSpeedRange = document.getElementById('starSpeed');
    let starRainActive=false, starInterval=null, starDelay=200;

    function spawnStarDrop() {
      if (!starRainBox) return; // guard
      const icons = ['✨','🌙','💫','🌟','🪐'];
      const drop = document.createElement('div');
      drop.className='star-drop';
      drop.textContent=icons[Math.floor(Math.random()*icons.length)];
      drop.style.left=Math.random()*100+'%';
      drop.style.fontSize=(Math.random()*1.2+0.8)+'rem';
      const base=2.5+Math.random()*3;
      const scale=Math.max(0.6,starDelay/200);
      drop.style.animationDuration=(base*scale)+'s';
      if (starDelay < 150) drop.classList.add('fast');
      if (starDelay > 400) drop.classList.add('slow');
      starRainBox.appendChild(drop);
      setTimeout(()=>drop.remove(),7000);
    }
    function startStarRain(){ starInterval=setInterval(spawnStarDrop,starDelay); }

    if (toggleStarRain) {
      toggleStarRain.addEventListener('click',()=>{
        starRainActive=!starRainActive;
        toggleStarRain.textContent=starRainActive?'Stop Star Rain':'Start Star Rain';
        if(starRainActive) startStarRain(); else clearInterval(starInterval);
      });
    }
    if (starSpeedRange) {
      starSpeedRange.addEventListener('input',(e)=>{
        starDelay=Number(e.target.value);
        if(starRainActive){ clearInterval(starInterval); startStarRain(); }
      });
    }
  } catch (e) { console.warn('Star rain failed:', e); }

  // === MODAL (site-wide via data attributes) ===
  try {
    const modal = document.getElementById('modal');
    if (modal) {
      const titleEl = modal.querySelector('#modalTitle');
      const descEl  = modal.querySelector('#modalDesc');
      const closeBtn = modal.querySelector('.modal-close');
      let lastFocused = null;

      function openModal(title, desc){
        lastFocused = document.activeElement;
        if (titleEl) titleEl.textContent = title || 'More Info';
        if (descEl)  descEl.textContent  = desc  || 'This modal is accessible.';
        modal.setAttribute('aria-hidden','false');
        (closeBtn || titleEl || modal).focus?.();
      }
      function closeModal(){
        modal.setAttribute('aria-hidden','true');
        lastFocused?.focus?.();
      }

      document.addEventListener('click', (e)=>{
        const trigger = e.target.closest('[data-open-modal]');
        if (trigger) {
          const t = trigger.getAttribute('data-modal-title');
          const d = trigger.getAttribute('data-modal-desc');
          openModal(t, d);
        }
        if (e.target === modal) closeModal();
        if (e.target.closest('[data-close-modal], .modal-close')) closeModal();
      });
      document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeModal(); });
    }
  } catch (e) { console.warn('Modal init failed:', e); }
})();



