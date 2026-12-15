// Hero: expand/collapse full bio
function toggleBio(btn) {
  const full = document.getElementById('hero-bio-full');
  const expanded = full.style.display !== 'none';
  full.style.display = expanded ? 'none' : 'block';
  btn.textContent = expanded ? 'Read More' : 'Show Less';
  btn.classList.toggle('active', !expanded);
}

// Research: expand/collapse abstract
function toggleAbstract(btn) {
  const abstract = btn.nextElementSibling;
  const expanded = abstract.style.display !== 'none';
  abstract.style.display = expanded ? 'none' : 'block';
  btn.textContent = expanded ? 'Show abstract' : 'Hide abstract';
  btn.classList.toggle('active', !expanded);
}

// Nav: scroll shadow
const nav = document.getElementById('site-nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
});

// Nav: mobile toggle
const toggle = document.getElementById('nav-toggle');
const links  = document.getElementById('nav-links');
toggle.addEventListener('click', () => {
  links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', links.classList.contains('open'));
});

// Close mobile nav on link click
links.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => links.classList.remove('open'));
});

// AEI: fetch live data and populate section
(function () {
  const AEI_JSON = 'https://macroinsights.github.io/piedmont-triad-aei/aei-current.json';

  fetch(AEI_JSON)
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var el = function (id) { return document.getElementById(id); };

      el('aei-index').textContent    = parseFloat(d.index_value).toFixed(1);
      el('aei-momentum').textContent = d.momentum;
      el('aei-labor').textContent    = parseFloat(d.labor_utilization).toFixed(1);
      el('aei-regime').textContent   = d.regime;
      el('aei-datemonth').textContent = 'As of ' + d.data_month;
      if (d.blurb && el('aei-blurb')) el('aei-blurb').textContent = d.blurb;

      // Draw sparkline
      var values = d.sparkline.map(function (p) { return p.value; });
      var min = Math.min.apply(null, values) - 0.3;
      var max = Math.max.apply(null, values) + 0.3;
      var W = 280, H = 100;
      var pts = values.map(function (v, i) {
        var x = (i / (values.length - 1)) * W;
        var y = H - ((v - min) / (max - min)) * (H - 6) - 3;
        return x.toFixed(1) + ',' + y.toFixed(1);
      });

      var svg = el('aei-sparkline');
      var ns  = 'http://www.w3.org/2000/svg';

      // Area fill under the line
      var area = document.createElementNS(ns, 'path');
      area.setAttribute('d', 'M0,' + H + ' L' + pts.join(' L') + ' L' + W + ',' + H + ' Z');
      area.setAttribute('fill', 'rgba(253,185,39,0.12)');
      svg.appendChild(area);

      // Line
      var line = document.createElementNS(ns, 'polyline');
      line.setAttribute('points', pts.join(' '));
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', '#FDB927');
      line.setAttribute('stroke-width', '2.5');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(line);

      // Dot on last point
      var last = pts[pts.length - 1].split(',');
      var dot  = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', last[0]);
      dot.setAttribute('cy', last[1]);
      dot.setAttribute('r', '4');
      dot.setAttribute('fill', '#FDB927');
      svg.appendChild(dot);
    })
    .catch(function () { /* fail silently — static fallback values already shown */ });
}());

// Media: outlet filter + show-more
(function () {
  const LIMIT    = 6;
  const grid     = document.querySelector('.media-grid');
  if (!grid) return;

  const allCards = Array.from(grid.querySelectorAll('.media-card'));
  const badges   = Array.from(document.querySelectorAll('.media-logo-badge'));
  let showMoreBtn = null;

  function addShowMore(visible) {
    if (showMoreBtn) { showMoreBtn.remove(); showMoreBtn = null; }
    if (visible.length > LIMIT) {
      visible.slice(LIMIT).forEach(c => { c.style.display = 'none'; });
      showMoreBtn = document.createElement('button');
      showMoreBtn.className = 'media-show-all';
      showMoreBtn.textContent = `Show all ${visible.length} appearances →`;
      grid.insertAdjacentElement('afterend', showMoreBtn);
      showMoreBtn.addEventListener('click', () => {
        visible.forEach(c => { c.style.display = ''; });
        showMoreBtn.remove(); showMoreBtn = null;
      });
    }
  }

  function applyFilter(filter) {
    if (showMoreBtn) { showMoreBtn.remove(); showMoreBtn = null; }
    const matched = filter === 'all'
      ? allCards
      : allCards.filter(c => c.dataset.outlet.toLowerCase().includes(filter.toLowerCase()));
    allCards.forEach(c => { c.style.display = 'none'; });
    matched.forEach(c => { c.style.display = ''; });
    if (filter === 'all') addShowMore(matched);
  }

  badges.forEach(badge => {
    badge.addEventListener('click', () => {
      badges.forEach(b => b.classList.remove('filter-active'));
      badge.classList.add('filter-active');
      applyFilter(badge.dataset.filter);
    });
  });

  applyFilter('all');
}());

// Speaker kit: copy-to-clipboard buttons
(function () {
  document.querySelectorAll('.kit-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.dataset.copy);
      if (!src) return;
      var text = Array.from(src.querySelectorAll('p')).map(function (p) { return p.textContent.trim(); }).join('\n\n');
      var done = function () {
        var old = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = old; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });
}());

// --- Scroll-reveal ---------------------------------------------------
(function () {
  var els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('revealed'); });
    return;
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (el) { obs.observe(el); });
}());

// --- AEI counter animation -------------------------------------------
(function () {
  function countUp(el, to, dur, decimals) {
    var t0 = null;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var v = p * to;
      el.textContent = decimals ? v.toFixed(decimals) : Math.floor(v).toString();
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = decimals ? to.toFixed(decimals) : to.toString();
    }
    requestAnimationFrame(frame);
  }

  var section = document.querySelector('.aei-section');
  if (!section || !('IntersectionObserver' in window)) return;
  var fired = false;
  var obs = new IntersectionObserver(function (entries) {
    if (fired || !entries[0].isIntersecting) return;
    fired = true;
    var idxEl = document.getElementById('aei-index');
    var momEl = document.getElementById('aei-momentum');
    var labEl = document.getElementById('aei-labor');
    var idx   = parseFloat(idxEl && idxEl.textContent);
    var mom   = parseFloat(momEl && momEl.textContent);
    var lab   = parseFloat(labEl && labEl.textContent);
    if (!isNaN(idx)) countUp(idxEl, idx, 1100, 1);
    if (!isNaN(mom)) countUp(momEl, mom, 1100, 0);
    if (!isNaN(lab)) countUp(labEl, lab, 1100, 1);
    obs.disconnect();
  }, { threshold: 0.35 });
  obs.observe(section);
}());

// --- Testimonial carousel -------------------------------------------
(function () {
  var slides = document.querySelectorAll('.testimonial-slide');
  var dots   = document.querySelectorAll('.testimonial-dot');
  if (slides.length < 2) return;
  var current = 0;
  var timer;

  // Force display via inline style so this works even without CSS loaded
  slides.forEach(function (s) { s.style.display = 'none'; });
  slides[0].style.display = 'block';

  function goTo(n) {
    slides[current].style.display = 'none';
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].style.display = 'block';
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(function () { goTo(current + 1); }, 10000);
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { goTo(i); resetTimer(); });
  });

  resetTimer();
}());
