// script.js - interaksi, fade transitions, presentasi & fullscreen
(function(){
  const slides = Array.from(document.querySelectorAll('.slide'));
  const navBtns = { next: document.getElementById('nextBtn'), prev: document.getElementById('prevBtn') };
  const presentBtn = document.getElementById('presentBtn');
  const fsBtn = document.getElementById('fsBtn');
  const overlay = document.getElementById('presentOverlay');
  const presentContent = document.getElementById('presentContent');
  const closePresent = document.getElementById('closePresent');
  const presentElapsed = document.getElementById('presentElapsed');

  let idx = 0;
  let presentTimer = null;
  let presentSeconds = 0;

  function showIndex(i){
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, si) => {
      if(si === idx) s.classList.add('active');
      else s.classList.remove('active');
    });
  }

  // fade transitions are handled by CSS .slide and .slide.active
  navBtns.next.addEventListener('click', ()=> showIndex(idx+1));
  navBtns.prev.addEventListener('click', ()=> showIndex(idx-1));

  // keyboard navigation
  window.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowLeft') showIndex(idx-1);
    if(e.key === 'ArrowRight') showIndex(idx+1);
    if(e.key.toLowerCase() === 'p') openPresent();
    if(e.key === 'Escape') closePresentMode();
  });

  // presentasi mode overlay
  function openPresent(){
    const s = slides[idx];
    overlay.setAttribute('aria-hidden','false');
    // clone content for large display, keep important headings and lists, but simplified
    const title = s.querySelector('h1') ? s.querySelector('h1').innerText : '';
    const lead = s.querySelector('.lead') ? s.querySelector('.lead').innerText : '';
    const innerHTML = Array.from(s.querySelectorAll('h2, p, ul, ol')).slice(0,7).map(el => '<div class="present-block">'+el.outerHTML+'</div>').join('<hr style="opacity:0.06;margin:18px 0">');
    presentContent.innerHTML = '<div style="padding:28px">' + '<h1 style="font-size:48px;margin:0 0 12px">' + title + '</h1>' + '<p style="font-size:20px;color:rgba(255,255,255,0.9);margin-top:8px">' + lead + '</p>' + innerHTML + '</div>';
    startPresentTimer();
  }

  function closePresentMode(){
    overlay.setAttribute('aria-hidden','true');
    stopPresentTimer();
  }

  presentBtn.addEventListener('click', openPresent);
  closePresent.addEventListener('click', closePresentMode);

  // fullscreen toggling
  fsBtn.addEventListener('click', async function(){
    try{
      if(!document.fullscreenElement){
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    }catch(err){
      console.warn('Fullscreen error:', err);
    }
  });

  // present timer (elapsed)
  function startPresentTimer(){
    presentSeconds = 0;
    updatePresentElapsed();
    if(presentTimer) clearInterval(presentTimer);
    presentTimer = setInterval(()=>{
      presentSeconds++;
      updatePresentElapsed();
      // flash color if exceed 5 minutes (300s)
      if(presentSeconds > 300){
        presentElapsed.style.color = '#ff6b6b';
      }
    },1000);
  }
  function stopPresentTimer(){
    if(presentTimer) clearInterval(presentTimer);
    presentElapsed.textContent = '00:00';
    presentElapsed.style.color = '';
  }
  function updatePresentElapsed(){
    const m = Math.floor(presentSeconds/60).toString().padStart(2,'0');
    const s = (presentSeconds%60).toString().padStart(2,'0');
    presentElapsed.textContent = m + ':' + s;
  }

  // initial show
  showIndex(0);

  // attach nav list (left menu) click handlers if exist
  document.querySelectorAll('nav li').forEach(li => {
    li.addEventListener('click', ()=>{
      const target = li.dataset.target;
      const el = document.getElementById(target);
      const i = slides.indexOf(el);
      if(i>=0) showIndex(i);
    });
  });

})();
