(() => {
  if (window.__slProgressInit) return;
  window.__slProgressInit = true;

  const wrap = document.createElement('div');
  wrap.id = 'sl-progress';
  wrap.setAttribute('aria-hidden', 'true');
  const bar = document.createElement('span');
  bar.className = 'sl-progress-bar';
  wrap.appendChild(bar);
  document.body.appendChild(wrap);

  let ticking = false;
  let loading = false;
  let finishTimer = null;

  const updateProgress = () => {
    ticking = false;
    if (loading) return;

    const isPost = !!document.getElementById('post');
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (!isPost || max <= 20) {
      wrap.classList.remove('is-visible');
      bar.style.transform = 'scaleX(0)';
      return;
    }

    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const ratio = Math.min(1, Math.max(0, scrollTop / max));
    wrap.classList.toggle('is-visible', scrollTop > 12);
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });

  document.addEventListener('pjax:send', () => {
    if (finishTimer) {
      clearTimeout(finishTimer);
      finishTimer = null;
    }
    loading = true;
    wrap.classList.remove('is-finishing');
    wrap.classList.add('is-visible', 'is-loading');
    bar.style.transform = 'scaleX(0.18)';
    window.requestAnimationFrame(() => {
      if (loading) bar.style.transform = 'scaleX(0.78)';
    });
  });

  const endPjax = () => {
    if (!loading) {
      requestUpdate();
      return;
    }
    wrap.classList.remove('is-loading');
    wrap.classList.add('is-finishing');
    bar.style.transform = 'scaleX(1)';
    finishTimer = setTimeout(() => {
      loading = false;
      wrap.classList.remove('is-finishing');
      updateProgress();
    }, 220);
  };

  document.addEventListener('pjax:complete', endPjax);
  document.addEventListener('pjax:error', endPjax);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateProgress);
  } else {
    updateProgress();
  }
})();
