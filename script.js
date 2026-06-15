/* ============================================================
   CASHWISE INC. — MAIN SCRIPT
   ============================================================ */

'use strict';

/* ─────────────────────────────────────────────
   MOBILE NAV
   ───────────────────────────────────────────── */

function initMobileNav() {
  const header  = document.querySelector('.nav');
  const toggle  = document.querySelector('.nav__toggle');
  const menu    = document.getElementById('mobileMenu');
  if (!header || !toggle || !menu) return;

  function openMenu() {
    menu.hidden = false;
    header.classList.add('nav--open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
  }

  function closeMenu() {
    menu.hidden = true;
    header.classList.remove('nav--open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  toggle.addEventListener('click', () => {
    header.classList.contains('nav--open') ? closeMenu() : openMenu();
  });

  /* Close on outside click */
  document.addEventListener('click', e => {
    if (!header.contains(e.target)) closeMenu();
  });

  /* Close on nav link click */
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMenu);
  });

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ─────────────────────────────────────────────
   SMOOTH ACTIVE NAV LINK HIGHLIGHT
   ───────────────────────────────────────────── */

function initScrollSpy() {
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav__links a');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(a => {
        const match = a.getAttribute('href') === '#' + id;
        a.style.color = match ? 'var(--clr-green)' : '';
      });
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
}

/* ─────────────────────────────────────────────
   CARD ENTRANCE ANIMATION (IntersectionObserver)
   ───────────────────────────────────────────── */

function initCardEntrance() {
  const cards = document.querySelectorAll('.card, .gov-card');
  if (!cards.length || !('IntersectionObserver' in window)) return;

  cards.forEach((c, i) => {
    c.style.opacity = '0';
    c.style.transform = 'translateY(20px)';
    c.style.transition = `opacity .45s ease ${i * 0.07}s, transform .45s ease ${i * 0.07}s`;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  cards.forEach(c => observer.observe(c));
}

/* ─────────────────────────────────────────────
   WORLD MAP (D3 + Natural Earth projection)
   ───────────────────────────────────────────── */

function initWorldMap() {
  const container = document.getElementById('worldMap');
  if (!container || typeof d3 === 'undefined' || typeof topojson === 'undefined') return;

  /* Use ResizeObserver so we measure after grid layout has fully settled */
  const ro = new ResizeObserver((entries, observer) => {
    const { width, height } = entries[0].contentRect;
    if (width > 0 && height > 0) {
      observer.disconnect();
      _renderMap(container, Math.round(width), Math.round(height));
    }
  });
  ro.observe(container);
}

function _renderMap(container, W, H) {
  const svg = d3.select(container)
    .append('svg')
    .style('position', 'absolute')
    .style('inset', '0')
    .attr('width', '100%')
    .attr('height', '100%')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio', 'xMidYMid meet');

  /* rotate([30,0]) centers the view at 30°W (mid-Atlantic) so Lagos, London,
     New York and Toronto all remain visible after the height-fill scale-up */
  const projection = d3.geoNaturalEarth1().rotate([30, 0]).fitSize([W, H], { type: 'Sphere' });

  /* Scale up so the map fills the full card height.
     Natural Earth maps the sphere to a ~1.97:1 ellipse; in a taller container
     this leaves blank bands top & bottom. We zoom until the sphere height = H,
     which crops the far Pacific/Atlantic edges (not relevant to our corridors). */
  {
    const tmpPath = d3.geoPath().projection(projection);
    const [[, y0], [, y1]] = tmpPath.bounds({ type: 'Sphere' });
    projection
      .scale(projection.scale() * H / (y1 - y0))
      .translate([W / 2, H / 2]);
  }

  const gPath = d3.geoPath().projection(projection);

  /* ── Defs: glow filter ── */
  const defs     = svg.append('defs');
  const glowFilt = defs.append('filter').attr('id', 'glow')
    .attr('x', '-60%').attr('y', '-60%').attr('width', '220%').attr('height', '220%');
  glowFilt.append('feGaussianBlur')
    .attr('in', 'SourceGraphic').attr('stdDeviation', '2.5').attr('result', 'blur');
  const feMerge = glowFilt.append('feMerge');
  feMerge.append('feMergeNode').attr('in', 'blur');
  feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

  /* ── City definitions ── */
  const CITIES = [
    { coords: [3.3792,   6.5244],  label: 'Lagos · NG',    r: 7, cls: 'la', lx:  0,  ly: 14, anchor: 'middle' },
    { coords: [-74.006, 40.7128],  label: 'New York · US', r: 6, cls: 'ny', lx:  12, ly: 10, anchor: 'start'  },
    { coords: [-79.383, 43.6532],  label: 'Toronto · CA',  r: 6, cls: 'to', lx: -12, ly: -8, anchor: 'end'    },
    { coords: [-0.1278, 51.5074],  label: 'London · UK',   r: 6, cls: 'lo', lx:  0,  ly: 14, anchor: 'middle' },
  ];

  /* Lagos connects to NY, Toronto, London */
  const LINKS = [[0, 1], [0, 2], [0, 3]];

  const PKT = [
    { r: 3.5, dur: '2.8s', fwd: '1.8s', rev: '3.2s' },
    { r: 3,   dur: '2.8s', fwd: '2.4s', rev: '3.8s' },
    { r: 3,   dur: '2.2s', fwd: '3.0s', rev: '4.4s' },
  ];

  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(r => r.json())
    .then(world => {
      /* ── Graticule ── */
      svg.append('path')
        .datum(d3.geoGraticule()())
        .attr('d', gPath)
        .attr('fill', 'none')
        .attr('stroke', '#D3DED6')
        .attr('stroke-width', '0.4')
        .attr('opacity', '0.5');

      /* ── Country fills ── */
      svg.append('g')
        .selectAll('path')
        .data(topojson.feature(world, world.objects.countries).features)
        .join('path')
        .attr('d', gPath)
        .attr('fill', '#E8F2EB')
        .attr('stroke', '#C4D8CA')
        .attr('stroke-width', '0.7');

      /* ── Flow path defs (great-circle arcs, used by mpath) ── */
      LINKS.forEach(([fi, ti], i) => {
        const fwdD = gPath({ type: 'LineString', coordinates: [CITIES[fi].coords, CITIES[ti].coords] });
        const revD = gPath({ type: 'LineString', coordinates: [CITIES[ti].coords, CITIES[fi].coords] });
        defs.append('path').attr('id', `fp${i}`).attr('d', fwdD);
        defs.append('path').attr('id', `fpR${i}`).attr('d', revD);
      });

      /* ── Visible dashed flow lines ── */
      LINKS.forEach(([fi, ti], i) => {
        svg.append('path')
          .attr('d', gPath({ type: 'LineString', coordinates: [CITIES[fi].coords, CITIES[ti].coords] }))
          .attr('fill', 'none')
          .attr('stroke', '#369856')
          .attr('stroke-width', '1.5')
          .attr('stroke-dasharray', '8 5')
          .attr('class', `flow-line flow-line--${i}`);
      });

      /* ── Expanding ring halos ── */
      const HALO_N = [3, 2, 2, 2];
      CITIES.forEach((city, ci) => {
        const [px, py] = projection(city.coords);
        for (let h = 0; h < HALO_N[ci]; h++) {
          svg.append('circle')
            .attr('cx', px).attr('cy', py)
            .attr('r', city.r + 5)
            .attr('fill', '#369856')
            .attr('class', `halo halo--${city.cls}-${h}`);
        }
      });

      /* ── Traveling payment packets (forward + reverse on each corridor) ── */
      LINKS.forEach((_, i) => {
        const { r, dur, fwd, rev } = PKT[i];
        [[`fp${i}`, fwd], [`fpR${i}`, rev]].forEach(([id, begin]) => {
          const p = svg.append('circle').attr('r', r).attr('class', 'flow-packet');
          p.append('animateMotion')
            .attr('dur', dur).attr('begin', begin).attr('repeatCount', 'indefinite')
            .append('mpath').attr('href', `#${id}`);
          p.append('animate')
            .attr('attributeName', 'opacity')
            .attr('values', '0;0.9;0.9;0').attr('keyTimes', '0;0.1;0.88;1')
            .attr('dur', dur).attr('begin', begin).attr('repeatCount', 'indefinite');
        });
      });

      /* ── City dots ── */
      CITIES.forEach((city, i) => {
        const [px, py] = projection(city.coords);
        svg.append('circle')
          .attr('cx', px).attr('cy', py).attr('r', city.r)
          .attr('fill', '#369856').attr('filter', 'url(#glow)')
          .attr('class', `map-dot map-dot--${i}`);
      });

      /* ── City labels ── */
      CITIES.forEach(city => {
        const [px, py] = projection(city.coords);
        svg.append('text')
          .attr('x', px + city.lx)
          .attr('y', py + city.r + city.ly)
          .attr('text-anchor', city.anchor)
          .attr('class', 'map-lbl')
          .text(city.label);
      });
    })
    .catch(() => {}); // gradient bg shows if fetch fails
}

/* ─────────────────────────────────────────────
   MFB "COMING SOON" MODAL
   ───────────────────────────────────────────── */

function initMfbModal() {
  const modal   = document.getElementById('mfbModal');
  const trigger = document.getElementById('mfbModalTrigger');
  if (!modal || !trigger) return;

  const closeModal = () => { modal.hidden = true; };
  const openModal  = () => { modal.hidden = false; };

  trigger.addEventListener('click', e => { e.preventDefault(); openModal(); });
  modal.querySelector('.modal__close').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
}

/* ─────────────────────────────────────────────
   FOOTER YEAR
   ───────────────────────────────────────────── */

function setFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}

/* ─────────────────────────────────────────────
   INIT
   ───────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  setFooterYear();
  initMobileNav();
  initScrollSpy();
  initCardEntrance();
  initWorldMap();
  initMfbModal();
});
