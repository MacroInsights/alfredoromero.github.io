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

// --- Testimonial carousel ---
(function () {
  var text = document.getElementById('tq-text');
  if (!text) return;
  var name = document.getElementById('tq-name');
  var org  = document.getElementById('tq-org');
  var d0   = document.getElementById('tq-d0');
  var d1   = document.getElementById('tq-d1');
  var d2   = document.getElementById('tq-d2');
  var dots = [d0, d1, d2];
  var quotes = [
    ['\u201CDr. Romero did an outstanding job moderating Triad Business Journal\u2019s Economic Forecast event. His thoughtful questions, engaging style, and ability to connect economic trends to the opportunities and challenges facing our region helped create a meaningful and insightful conversation.\u201D', 'Mark Gendle', ', President and Publisher, Triad Business Journal'],
    ['\u201CAlfredo Romero is one of our most sought-after experts, with a remarkable ability to break down complex economic issues in a way that is accessible, culturally relevant, and meaningful to Hispanic audiences. He goes beyond explaining what is happening in the economy; he helps families understand, in real time, what it means for their wallets, their households, and their futures.\u201D', 'Viridiana Vidal', ', NReal Media Strategies'],
    ['\u201CWe were honored to have Dr. Alfredo Romero join us for a fireside chat on the 2027 economic outlook with VIPs attending the Truliant Foundation Annual Dinner. His insights, candor, and engaging conversation provided our guests with a unique opportunity to explore important economic issues on a local and national level that they might not have otherwise experienced. It was the kind of meaningful dialogue and connection we hoped to inspire through this special evening, and our guests walked away entertained, more informed and with new perspectives on the economic issues impacting our members and the communities we serve together.\u201D', 'Todd Hall', ', President and CEO, Truliant Federal Credit Union']
  ];
  var idx = 0;
  function show(n) {
    idx = n % 3;
    text.textContent = quotes[idx][0];
    if (name) name.textContent = quotes[idx][1];
    if (org)  org.textContent  = quotes[idx][2];
    dots.forEach(function (d, i) { if (d) d.style.background = i === idx ? '#004684' : 'transparent'; });
  }
  if (d0) d0.addEventListener('click', function () { show(0); });
  if (d1) d1.addEventListener('click', function () { show(1); });
  if (d2) d2.addEventListener('click', function () { show(2); });
  setInterval(function () { show(idx + 1); }, 10000);
}());

