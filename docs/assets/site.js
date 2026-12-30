// Change to true on the day the Android app is public on Google Play.
const ON_PLAY = false;

if (ON_PLAY) {
  for (const el of document.querySelectorAll('.soon')) el.hidden = true;
  for (const el of document.querySelectorAll('.out')) el.hidden = false;
  // A link such as ?utm_source=reddit&utm_campaign=launch is passed on to Google Play,
  // which counts it there. Nothing is stored or counted here.
  const from = new URLSearchParams(location.search);
  const say = (key, otherwise) => (/^[\w.-]{1,40}$/.test(from.get(key) || '') ? from.get(key) : otherwise);
  for (const a of document.querySelectorAll('.play')) {
    const url = new URL(a.href);
    url.searchParams.set('referrer', `utm_source=${say('utm_source', 'website')}&utm_medium=${say('utm_medium', 'site')}&utm_campaign=${say('utm_campaign', a.dataset.play)}`);
    a.href = url;
    a.hidden = false;
  }
}

// The phones play only while they're on the screen, and not at all if motion is turned off.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver((all) => {
    for (const { target, isIntersecting } of all) isIntersecting ? target.play().catch(() => {}) : target.pause();
  }, { threshold: 0.25 });
  for (const v of document.querySelectorAll('.phone video')) seen.observe(v);
}
