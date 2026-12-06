/**
 * SZG Labs - Interactive 3D Visuals, Pipeline Simulator, Diagnostic & Conversion Tracking
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------------------
  // 1. GA4 Event Helper
  // ---------------------------------------------------------------------------
  function trackEvent(eventName, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params || {});
      }
    } catch (e) {
      // ignore tracking errors
    }
  }

  window.szgOpenCalendly = function (source) {
    trackEvent('cta_book_health_check', { source: source || 'unknown', page: window.location.pathname });
    if (window.Calendly && typeof window.Calendly.initPopupWidget === 'function') {
      window.Calendly.initPopupWidget({ url: 'https://calendly.com/szglabs-sales/30min' });
    } else {
      window.open('https://calendly.com/szglabs-sales/30min', '_blank', 'noopener');
    }
    return false;
  };

  // ---------------------------------------------------------------------------
  // 2. Interactive 3D WebGL Architectural Topology (Hero Canvas)
  // ---------------------------------------------------------------------------
  function initHero3D() {
    const canvas = document.getElementById('szg-hero-3d');
    if (!canvas || prefersReducedMotion) return;

    // Graceful fallback if Three.js didn't load or WebGL unavailable
    if (typeof window.THREE === 'undefined') {
      initHero2DFallback(canvas);
      return;
    }

    let renderer;
    try {
      renderer = new window.THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      initHero2DFallback(canvas);
      return;
    }

    const THREE = window.THREE;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 1.4, 9.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    function resize() {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : 640;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    window.addEventListener('resize', resize);

    // Master architectural group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Outer precision icosahedron wireframe shell
    const outerGeo = new THREE.IcosahedronGeometry(3.2, 1);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18
    });
    const outerMesh = new THREE.LineSegments(outerEdges, outerMat);
    outerMesh.position.set(0, 0.3, -1.2);
    rootGroup.add(outerMesh);

    // Inner counter-rotating octahedron core
    const innerGeo = new THREE.OctahedronGeometry(1.75, 0);
    const innerEdges = new THREE.EdgesGeometry(innerGeo);
    const innerMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.28
    });
    const innerMesh = new THREE.LineSegments(innerEdges, innerMat);
    innerMesh.position.copy(outerMesh.position);
    rootGroup.add(innerMesh);

    // Subtle orbital rings representing connected enterprise systems
    const ringGeo1 = new THREE.TorusGeometry(4.1, 0.012, 8, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.position.copy(outerMesh.position);
    ring1.rotation.x = Math.PI * 0.42;
    ring1.rotation.y = Math.PI * 0.12;
    rootGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(4.8, 0.01, 8, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.12 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.position.copy(outerMesh.position);
    ring2.rotation.x = Math.PI * 0.58;
    ring2.rotation.z = Math.PI * 0.2;
    rootGroup.add(ring2);

    // Data node constellation (particles + connection lines)
    const nodeCount = 72;
    const positions = new Float32Array(nodeCount * 3);
    const colors = new Float32Array(nodeCount * 3);
    const cCyan = new THREE.Color(0x38bdf8);
    const cIndigo = new THREE.Color(0x818cf8);
    const cEmerald = new THREE.Color(0x10b981);

    for (let i = 0; i < nodeCount; i++) {
      const r = 2.6 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.55;
      positions[i * 3 + 2] = r * Math.cos(phi) - 1.2;

      const pick = i % 5 === 0 ? cEmerald : (i % 2 === 0 ? cCyan : cIndigo);
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ptGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const ptMat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.75
    });
    const points = new THREE.Points(ptGeo, ptMat);
    rootGroup.add(points);

    // Subtle perspective floor grid
    const gridHelper = new THREE.GridHelper(28, 28, 0x1e3a5f, 0x0f1c30);
    gridHelper.position.set(0, -3.2, -2);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.25;
    scene.add(gridHelper);

    // Mouse parallax
    let targetX = 0;
    let targetY = 0;
    window.addEventListener('pointermove', function (e) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.65;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.45;
    }, { passive: true });

    let running = true;
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!running) return;
      const t = clock.getElapsedTime();
      outerMesh.rotation.y = t * 0.09;
      outerMesh.rotation.x = Math.sin(t * 0.14) * 0.15;
      innerMesh.rotation.y = -t * 0.15;
      innerMesh.rotation.z = t * 0.08;
      ring1.rotation.z = t * 0.06;
      ring2.rotation.y = -t * 0.05;
      points.rotation.y = t * 0.035;

      rootGroup.rotation.y += (targetX - rootGroup.rotation.y) * 0.04;
      rootGroup.rotation.x += (targetY - rootGroup.rotation.x) * 0.04;
      renderer.render(scene, camera);
    }
    animate();
  }

  function initHero2DFallback(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    function draw() {
      const w = canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth;
      const h = canvas.parentElement ? canvas.parentElement.clientHeight : 600;
      canvas.width = w;
      canvas.height = h;
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.35, w * 0.55);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.06)');
      grad.addColorStop(1, 'rgba(5, 8, 17, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    draw();
    window.addEventListener('resize', draw);
  }

  // ---------------------------------------------------------------------------
  // 3. Interactive 3D Business Operations Pipeline Switcher
  // ---------------------------------------------------------------------------
  const WORKFLOWS = {
    edi: {
      label: 'Wholesale & Retail EDI Pipeline',
      badge: 'ZERO MANUAL PO KEYING',
      connectors: ['SYNC', 'SHIP & BILL'],
      steps: [
        { tag: 'INPUT', status: 'AUTOMATED', title: 'Retailer POs & Portals', desc: 'EDI 850 purchase orders, emailed PDFs, and Shopify/B2B orders captured automatically.' },
        { tag: 'CORE ERP', status: 'VERIFIED', title: 'Odoo Inventory & Pricing', desc: 'Validates SKUs, customer pricing, warehouse stock, and creates sales orders without typos.' },
        { tag: 'FULFILLMENT', status: 'SYNCED', title: 'Warehouse, ASN & Invoice', desc: 'Pushes picks to ShipStation/3PL, fires EDI 856 ASNs and 810 invoices to prevent chargebacks.' }
      ],
      metric: 'Real benchmark: 300+ retail purchase orders/month processed automatically across 6 EDI trading partners.'
    },
    rescue: {
      label: 'Odoo ERP Rescue & Version Upgrade',
      badge: 'ZERO-DOWNTIME CUTOVER',
      connectors: ['REBUILD', 'DEPLOY'],
      steps: [
        { tag: 'AUDIT', status: 'WEEK 1', title: 'Forensic Schema & Module Audit', desc: 'Map broken custom modules, slow PostgreSQL queries, and data mismatches blocking operations.' },
        { tag: 'STAGING', status: 'TESTED', title: 'Clean Staging Migration', desc: 'Rebuild fragile agency code, validate accounting & inventory parity, and dry-run live data.' },
        { tag: 'CUTOVER', status: 'LIVE', title: 'Zero-Downtime Go-Live', desc: 'Switch over cleanly over a weekend with full rollback safety so shipments and close never stop.' }
      ],
      metric: 'Real benchmark: Full Odoo v17 to v19 migration and production rescue delivered on time with 100% data parity.'
    },
    ai: {
      label: 'AI Operations & Exception Handling',
      badge: 'HUMAN-APPROVED GUARDRAILS',
      connectors: ['VALIDATE', 'POST'],
      steps: [
        { tag: 'INTAKE', status: '24/7', title: 'Email, PDFs & Invoices', desc: 'Reads incoming vendor bills, customer POs, and shipping notices across email and cloud drives.' },
        { tag: 'VERIFY', status: 'GUARDRAILED', title: 'Validation & Approval Gate', desc: 'Cross-checks amounts against Odoo purchase orders; flags anomalies directly in Teams or Slack.' },
        { tag: 'EXECUTE', status: 'AUDITED', title: 'ERP Entry & Live Reporting', desc: 'Posts clean records to Odoo/QuickBooks and delivers daily executive summaries with full audit logs.' }
      ],
      metric: 'Real benchmark: Replaces hours of daily copy-paste data entry while keeping your team in final approval control.'
    }
  };

  function initPipelineSwitcher() {
    const tabs = document.querySelectorAll('[data-workflow-tab]');
    const stage = document.getElementById('ops-3d-stage');
    const metricEl = document.getElementById('ops-stage-metric');
    const badgeEl = document.getElementById('ops-stage-badge');
    if (!tabs.length || !stage) return;

    function render(key) {
      const wf = WORKFLOWS[key] || WORKFLOWS.edi;
      if (badgeEl) badgeEl.textContent = wf.badge;
      if (metricEl) metricEl.textContent = wf.metric;

      const connSpans = stage.querySelectorAll('.schematic-connector > span');
      if (wf.connectors && connSpans.length >= 2) {
        connSpans[0].textContent = wf.connectors[0];
        connSpans[1].textContent = wf.connectors[1];
      }

      const cards = stage.querySelectorAll('.ops-3d-node');
      wf.steps.forEach(function (step, idx) {
        const card = cards[idx];
        if (!card) return;
        card.classList.remove('node-enter');
        void card.offsetWidth;
        card.classList.add('node-enter');
        const tag = card.querySelector('.node-tag');
        const st = card.querySelector('.node-status');
        const title = card.querySelector('.node-title');
        const desc = card.querySelector('.node-desc');
        if (tag) tag.textContent = step.tag;
        if (st) st.textContent = step.status;
        if (title) title.textContent = step.title;
        if (desc) desc.textContent = step.desc;
      });
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-workflow-tab');
        tabs.forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        render(key);
        trackEvent('interactive_workflow_switch', { workflow: key });
      });
    });

    render('edi');
  }

  // ---------------------------------------------------------------------------
  // 4. Subtle 3D Perspective Tilt + Specular Spotlight on Premium Cards
  // ---------------------------------------------------------------------------
  function initTiltCards() {
    if (prefersReducedMotion || window.innerWidth < 900) return;
    const cards = document.querySelectorAll('.tilt-3d');
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotY = (x - 0.5) * 6;
        const rotX = (0.5 - y) * 6;
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        card.style.transform = 'perspective(900px) rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 5. 3-Question ERP Quick-Check Diagnostic (Pre-fills Lead Form)
  // ---------------------------------------------------------------------------
  function initDiagnostic() {
    const form = document.getElementById('erp-diagnostic');
    const out = document.getElementById('diagnostic-result');
    const msgBox = document.getElementById('quick-message');
    if (!form || !out) return;

    const selects = form.querySelectorAll('select');
    function updateResult() {
      const pain = form.querySelector('[name="diag_pain"]').value;
      const sys = form.querySelector('[name="diag_system"]').value;
      const size = form.querySelector('[name="diag_size"]').value;
      if (!pain || !sys || !size) return;

      let rec = '';
      let est = '';
      if (pain === 'broken_erp') {
        rec = 'Start with a 1-week Forensic ERP Health Check ($1,500 fixed, credited to build) to isolate broken modules and map a zero-downtime fix sprint.';
        est = 'Typical timeline: 2 to 4 weeks for critical stabilization.';
      } else if (pain === 'manual_orders') {
        rec = 'A Focused PO & EDI Automation Sprint ($5,000 to $15,000 fixed) will eliminate manual order keying between email/retailers and ' + sys + '.';
        est = 'Typical timeline: 2 to 3 weeks to live production.';
      } else if (pain === 'upgrade') {
        rec = 'A Staged Version Upgrade Blueprint keeps ' + sys + ' running with zero shipment downtime while migrating custom modules cleanly.';
        est = 'Typical timeline: 4 to 8 weeks with full staging validation.';
      } else {
        rec = 'A Cloud & Data Pipeline Hardening Sprint cuts wasted infrastructure spend and connects ' + sys + ' reporting automatically.';
        est = 'Typical timeline: 2 to 4 weeks.';
      }

      out.innerHTML = '<strong>Recommended First Step:</strong> ' + rec + ' <span style="color: var(--accent-cyan);">' + est + '</span>';
      out.classList.add('visible');

      if (msgBox && !msgBox.dataset.userEdited) {
        const painLabel = form.querySelector('[name="diag_pain"] option:checked').textContent;
        msgBox.value = 'Primary goal: ' + painLabel + ' | Core system: ' + sys + ' | Team size: ' + size;
      }
      trackEvent('diagnostic_complete', { pain: pain, system: sys, size: size });
    }

    selects.forEach(function (sel) {
      sel.addEventListener('change', updateResult);
    });
    if (msgBox) {
      msgBox.addEventListener('input', function () { msgBox.dataset.userEdited = '1'; });
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Low-Friction Inline Formspree Submission
  // ---------------------------------------------------------------------------
  function initQuickForm() {
    const form = document.getElementById('szg-quick-form');
    const status = document.getElementById('quick-form-status');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const origText = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>Sending...</span>';
      }
      if (status) {
        status.textContent = '';
        status.className = 'form-status';
      }

      const data = new FormData(form);
      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (resp) {
          if (resp.ok) {
            trackEvent('lead_form_submit', { page: window.location.pathname });
            if (status) {
              status.textContent = 'Received. Christopher will reply directly within 1 business day.';
              status.className = 'form-status success';
            }
            form.reset();
          } else {
            throw new Error('Submission failed');
          }
        })
        .catch(function () {
          if (status) {
            status.innerHTML = 'Could not submit online right now. Email <a href="mailto:christopher.oneal@szglabs.com" style="color: var(--accent-cyan); text-decoration: underline;">christopher.oneal@szglabs.com</a> or call (702) 530-3654.';
            status.className = 'form-status error';
          }
        })
        .finally(function () {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = origText;
          }
        });
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Scroll-To-Top & Mobile Nav
  // ---------------------------------------------------------------------------
  function initChrome() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 400) {
          scrollTopBtn.classList.add('visible');
        } else {
          scrollTopBtn.classList.remove('visible');
        }
      }, { passive: true });
      scrollTopBtn.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.v2-nav-links');
    if (mobileToggle && navLinks) {
      mobileToggle.addEventListener('click', function () {
        navLinks.classList.toggle('mobile-open');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.className = navLinks.classList.contains('mobile-open') ? 'bi bi-x-lg' : 'bi bi-list';
        }
      });
      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          navLinks.classList.remove('mobile-open');
          const icon = mobileToggle.querySelector('i');
          if (icon) icon.className = 'bi bi-list';
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHero3D();
    initPipelineSwitcher();
    initTiltCards();
    initDiagnostic();
    initQuickForm();
    initChrome();
  });
})();
