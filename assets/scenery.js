(() => {
  'use strict';
  const script = document.currentScript.src;
  const scenes = ['ha-long', 'da-nang', 'ninh-binh', 'ha-giang', 'hoi-an', 'phu-quoc', 'sa-pa', 'ban-gioc', 'hue', 'mui-ne', 'da-lat'];
  const starts = {calculator: 0, goals: 6, rates: 2, fx: 1, insights: 3, news: 4};
  const layer = document.querySelector('.scenery');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(orientation: portrait) and (max-width: 900px)');
  const photos = new Map();
  let token = 0;
  let timer;
  let current = 0;

  function load(index) {
    const name = scenes[index] + (portrait.matches ? '-mobile' : '');
    if (!photos.has(name)) {
      const photo = new Image();
      photo.alt = '';
      photo.decoding = 'async';
      photo.src = new URL('scene-' + name + '.webp', script).href;
      photos.set(name, photo.decode().then(() => photo, () => null));
    }
    return photos.get(name);
  }

  function schedule() {
    clearTimeout(timer);
    const moving = !motion.matches && !document.hidden;
    layer.classList.toggle('moving', moving);
    if (!moving) return;
    const next = (current + 1) % scenes.length;
    load(next);
    timer = setTimeout(() => show(next), 3000);
  }

  async function show(index) {
    clearTimeout(timer);
    const revision = ++token;
    const photo = await load(index);
    if (revision !== token) return;
    current = index;
    const previous = layer.querySelector('.front');
    if (photo && photo !== previous) {
      layer.replaceChildren(...(previous ? [previous, photo] : [photo]));
      if (previous) previous.className = 'back';
      photo.className = 'front';
    }
    schedule();
  }

  function route() {
    const routeName = location.hash.slice(1);
    show(Object.hasOwn(starts, routeName) ? starts[routeName] : 0);
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  portrait.addEventListener('change', () => show(current));
  route();
})();
