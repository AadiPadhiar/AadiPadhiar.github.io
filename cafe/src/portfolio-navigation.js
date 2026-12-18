const returnLink = document.querySelector('.cafe-return');
const swipe = new Audio('/assets/audio/effects/paper-swipe.wav');
swipe.volume = .48;
let returning = false;

function onKey(event) {
  if (event.key !== 'Escape' || event.repeat || event.defaultPrevented || document.fullscreenElement) return;
  event.preventDefault();
  returnLink.click();
}

window.addEventListener('keydown', onKey);
returnLink.addEventListener('click', async (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  event.preventDefault();
  if (returning) return;
  returning = true;
  const url = returnLink.href;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not load the register');
    const cafe = new DOMParser().parseFromString(await response.text(), 'text/html');
    const scene = cafe.querySelector('.street-preview');
    if (!scene) throw new Error('Missing cafe scene');

    // Keep the scrolled receipt frozen until the live menu is ready below it.
    document.documentElement.classList.add('returning-to-register');
    const transition = document.startViewTransition(async () => {
      window.removeEventListener('keydown', onKey);
      history.replaceState(null, '', url);
      document.title = cafe.title;
      document.querySelector('link[href="/assets/styles/portfolio.css"]').remove();
      // Create media elements in the active document so their sources can load.
      document.body.replaceChildren(document.importNode(scene, true));
      window.scrollTo(0, 0);
      document.documentElement.classList.add('loading-register');
      await import('./main.js');
    });
    await transition.updateCallbackDone;
    swipe.play().catch(() => {});
    await transition.finished;
    document.documentElement.classList.remove('returning-to-register');
  } catch {
    location.replace(url);
  }
});
