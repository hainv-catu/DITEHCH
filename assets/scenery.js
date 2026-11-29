(() => {
  'use strict';
  const scriptURL = document.currentScript.src;
  const scenes = [
    ['ha-long', 'Vịnh Hạ Long', 'Ha Long Bay', 6871874, 'Quang Nguyen Vinh'],
    ['ninh-binh', 'Ninh Bình', 'Ninh Binh', 2131956, 'Quang Nguyen Vinh'],
    ['hoi-an', 'Phố cổ Hội An', 'Hoi An Ancient Town', 26855544, 'Anh Thư Nguyễn'],
    ['sa-pa', 'Ruộng bậc thang Sa Pa', 'Sa Pa rice terraces', 6713726, 'Quang Nguyen Vinh'],
    ['hue', 'Hoàng thành Huế', 'Hue Imperial City', 14021268, 'Quang Nguyen Vinh']
  ];
  const starts = {calculator: 0, goals: 3, rates: 1, fx: 2, insights: 4, news: 2};
  const layer = document.querySelector('.scenery');
  const controls = document.querySelector('.scene-controls');
  if (!layer || !controls) return;

  const caption = controls.querySelector('.scene-caption');
  const play = controls.querySelector('[data-scene-play]');
  const next = controls.querySelector('[data-scene-next]');
  const dots = controls.querySelector('.scene-dots');
  const portrait = matchMedia('(orientation: portrait) and (max-width: 900px)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const failed = new Set();
  const pictures = new Map();
  let selected = -1;
  let requested = 0;
  let revision = 0;
  let timer;
  let enabled = !motion.matches;
  try {
    const preference = localStorage.getItem('ditech-scene-play');
    if (preference !== null && !motion.matches) enabled = preference === 'true';
  } catch {}
  scenes.forEach(() => dots.append(document.createElement('i')));

  function nextIndex(from) {
    for (let n = 1; n <= scenes.length; n++) {
      const candidate = (from + n) % scenes.length;
      if (!failed.has(candidate) && candidate !== from) return candidate;
    }
    return -1;
  }
  function prepare(index) {
    if (pictures.has(index)) return pictures.get(index);
    const photo = new Image();
    photo.alt = '';
    photo.decoding = 'async';
    const name = scenes[index][0];
    const file = suffix => new URL('scene-' + name + suffix + '.webp', scriptURL).href;
    const task = new Promise((resolve, reject) => {
      photo.onload = () => resolve(photo);
      photo.onerror = reject;
      photo.src = file(portrait.matches ? '-mobile' : '');
    });
    pictures.set(index, task);
    return task;
  }
  function labels() {
    const en = document.documentElement.lang === 'en';
    const title = enabled ? (en ? 'Pause backgrounds' : 'Tạm dừng ảnh nền') : (en ? 'Play backgrounds' : 'Phát ảnh nền');
    play.title = title;
    play.setAttribute('aria-label', title);
    play.dataset.playing = String(enabled);
    next.title = en ? 'Next landscape' : 'Đổi ảnh nền';
    next.setAttribute('aria-label', next.title);
    if (selected < 0) return;
    const [,vi,name,id,artist] = scenes[selected];
    caption.textContent = en ? name : vi;
    caption.href = 'https://www.pexels.com/photo/' + id + '/';
    caption.title = (en ? 'Photo by ' : 'Ảnh của ') + artist + ' · Pexels';
    caption.setAttribute('aria-label', caption.textContent + ' · ' + caption.title);
    Array.from(dots.children).forEach((dot, i) => dot.classList.toggle('current', selected === i));
  }
  function schedule() {
    clearTimeout(timer);
    layer.classList.toggle('moving', enabled && !motion.matches && !document.hidden);
    if (!enabled || document.hidden || selected < 0) return;
    const index = nextIndex(selected);
    if (index < 0) return;
    prepare(index).catch(() => {}); // Ready the next frame without removing the current photograph.
    timer = setTimeout(() => show(index), 3000);
  }
  async function show(index) {
    clearTimeout(timer);
    if (index < 0) return;
    const token = ++revision;
    requested = index;
    try {
      const photo = await prepare(index);
      if (token !== revision) return;
      const old = layer.querySelector('img.front');
      if (old !== photo) {
        for (const item of layer.querySelectorAll('img')) if (item !== old) item.remove();
        if (old) { old.classList.remove('front'); old.classList.add('back'); }
        photo.className = 'front';
        layer.append(photo);
      }
      selected = index;
      controls.hidden = false;
      labels();
      schedule();
    } catch {
      failed.add(index);
      if (token === revision) {
        const candidate = nextIndex(index);
        if (candidate >= 0) show(candidate);
      }
    }
  }
  function route() {
    const intro = document.querySelector('.page:not([hidden]) .intro') || document.querySelector('.login .intro');
    if (intro) intro.append(controls);
    const index = starts[location.hash.slice(1)] ?? 0;
    show(failed.has(index) ? nextIndex(index) : index);
  }
  play.addEventListener('click', () => {
    enabled = !enabled;
    if (!enabled && selected >= 0) { revision++; requested = selected; }
    try { localStorage.setItem('ditech-scene-play', String(enabled)); } catch {}
    labels();
    schedule();
  });
  next.addEventListener('click', () => show(nextIndex(requested)));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && selected >= 0) { revision++; requested = selected; }
    schedule();
  });
  portrait.addEventListener('change', () => {
    pictures.clear();
    failed.clear();
    show(requested);
  });
  motion.addEventListener('change', () => {
    enabled = !motion.matches;
    labels();
    schedule();
  });
  new MutationObserver(labels).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  window.addEventListener('hashchange', route);
  route();
})();
