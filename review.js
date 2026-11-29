(() => {
  const config = window.STAGGERED_SITE || {};
  let reviewUrl;
  try {
    const url = new URL(config.googleReviewUrl);
    const googleHost = url.hostname === 'g.page' || url.hostname === 'maps.app.goo.gl' || url.hostname === 'google.com' || url.hostname.endsWith('.google.com');
    if (config.googleProfileVerified === true && url.protocol === 'https:' && googleHost) reviewUrl = url.href;
  } catch { /* The profile is still awaiting verification. */ }
  if (!reviewUrl) return;
  document.querySelector('#review-pending').hidden = true;
  document.querySelector('#review-ready').hidden = false;
  document.querySelector('#write-review').href = reviewUrl;
})();
