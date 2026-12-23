// An optional, time-bounded introduction. The tracker loads independently.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  try {
    const theme = localStorage.getItem('theme_pref');
    if (['auto','light','dark','ultra-dark'].includes(theme)) root.dataset.theme = theme;
    const navigation = performance.getEntriesByType('navigation')[0]?.type;
    if (reduced.matches || document.hidden ||
        navigation === 'back_forward' ||
        (navigation !== 'reload' && document.referrer && new URL(document.referrer).origin === location.origin)) return;
    const shift = JSON.parse(localStorage.getItem('breakTracker_state') || 'null');
    const vehicles = JSON.parse(localStorage.getItem('kitt-break-tracker-v1') || '[]');
    if (Date.parse(shift?.target_end_time) > Date.now() ||
        vehicles.some(v => v.active?.end > Date.now())) return;
  } catch { return; }
  if (!window.HTMLDialogElement || !document.body || document.activeElement !== document.body) return;

  const isKitt = !!document.getElementById('vehicles');
  const dial = document.createElement('dialog');
  dial.id = 'tracker-launch';
  dial.setAttribute('aria-label','Break Tracker');
  dial.innerHTML = `
    <button type="button" aria-label="Open ${isKitt ? 'Kitt' : 'MA / ZIP'} tracker">
      <span class="launch-face">
        <svg aria-hidden="true" viewBox="0 0 240 240" fill="none">
          <circle cx="120" cy="120" r="108" class="dial-track"/>
          <circle cx="120" cy="120" r="108" pathLength="100" class="dial-sweep" transform="rotate(-90 120 120)"/>
          <g stroke="currentColor" stroke-linecap="round">
            ${Array.from({length:60},(_,i)=>`<path transform="rotate(${6*i} 120 120)" stroke-width="${i%5?1.5:3}" opacity="${i%5?.28:.8}" d="M120 28v${i%5?4:10}"/>`).join('')}
            <path class="dial-hour" d="M120 120V77" stroke-width="9"/>
            <path class="dial-minute" d="M120 120V53" stroke-width="6"/>
            <path class="dial-second" d="M120 135V44" stroke-width="2"/>
          </g>
          <circle cx="120" cy="120" r="8" class="dial-pin"/>
          <circle cx="120" cy="120" r="3" fill="currentColor"/>
        </svg>
      </span>
      <span class="launch-name">Break Tracker</span>
      <span class="launch-action">Open ${isKitt ? 'Kitt' : 'MA / ZIP'} <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span>
    </button>`;
  const now = new Date();
  const minute = now.getMinutes()+now.getSeconds()/60;
  dial.style.setProperty('--hour', (now.getHours()%12*30+minute/2)+'deg');
  dial.style.setProperty('--minute', minute*6+'deg');
  dial.style.setProperty('--second', now.getSeconds()*6+'deg');
  const face = dial.querySelector('.launch-face');
  const button = dial.querySelector('button');
  const clock = document.getElementById('timer-display');
  const observer = new MutationObserver(() => {
    if (clock.textContent !== '00:00') dismiss();
  });
  let timeout;
  function dismiss(){
    clearTimeout(timeout);
    observer.disconnect();
    window.removeEventListener('pagehide',dismiss);
    document.removeEventListener('visibilitychange',dismiss);
    reduced.removeEventListener('change',dismiss);
    dial.close();
    dial.remove();
  }
  button.addEventListener('click',dismiss);
  button.addEventListener('pointermove',event=>{
    const x = event.clientX/innerWidth-.5, y = event.clientY/innerHeight-.5;
    face.style.transform = `perspective(550px) rotateX(${-y*24}deg) rotateY(${x*24}deg)`;
  });
  button.addEventListener('pointerleave',()=>face.style.transform='');
  dial.addEventListener('cancel',dismiss);
  window.addEventListener('pagehide',dismiss);
  document.addEventListener('visibilitychange',dismiss);
  reduced.addEventListener('change',dismiss);
  if(clock) observer.observe(clock,{childList:true,characterData:true,subtree:true});
  timeout=setTimeout(()=>{
    if (!dial.animate) return dismiss();
    const fade=dial.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out'});
    fade.onfinish=dismiss;
    timeout=setTimeout(dismiss,250);
  },1500);
  document.body.append(dial);
  dial.showModal();
})();
