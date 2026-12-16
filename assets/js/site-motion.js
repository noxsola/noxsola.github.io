(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';

  /* ============================================================
     1. Scroll Progress Bar
     ============================================================ */
  const progressBar = document.querySelector('.scroll-progress-bar');
  if (progressBar) {
    let progressRaf = false;
    const updateProgress = () => {
      progressRaf = false;
      const el = document.scrollingElement;
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      const ratio = Math.min(1, Math.max(0, el.scrollTop / max));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (progressRaf) return;
      progressRaf = true;
      requestAnimationFrame(updateProgress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();
  }

  /* ============================================================
     2. Live Shenzhen Clock (Asia/Shanghai, UTC+8)
     ============================================================ */
  const clockEl = document.querySelector('[data-sz-clock]');
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const tick = () => {
      clockEl.textContent = fmt.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ============================================================
     3. One-Click Email Copy (works on both HTTPS and file://)
     ============================================================ */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    let timer = null;
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || '';
      const copiedLabel = btn.dataset.labelCopied || 'Copied';
      const defaultLabel = btn.dataset.labelDefault || 'Copy';
      let ok = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          ok = true;
        } catch (_) {
          ok = false;
        }
      }
      if (!ok) {
        const area = document.createElement('textarea');
        area.value = email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
          ok = document.execCommand('copy');
        } catch (_) {
          ok = false;
        }
        document.body.removeChild(area);
      }
      if (ok) {
        btn.textContent = copiedLabel;
        btn.classList.add('is-copied');
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.textContent = defaultLabel;
          btn.classList.remove('is-copied');
        }, 1800);
      }
    });
  });

  /* ============================================================
     4. Subtle Pointer Spotlight on Engineering Cards
     ============================================================ */
  if (!reducedMotion) {
    document.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      }, { passive: true });
    });
  }

  /* ============================================================
     5. GSAP Hero Entrance, Viewfinder Lock, Magnetic CTAs & Counters
     ============================================================ */
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const heroNodes = [...document.querySelectorAll('[data-hero-anim]')];
  if (hasGsap && !reducedMotion && heroNodes.length) {
    // Frame 0 stays immediately legible (no blank dark hero flash).
    window.gsap.from(heroNodes, {
      y: 16,
      duration: 0.72,
      stagger: 0.055,
      ease: 'expo.out',
      clearProps: 'transform'
    });

    // Optical viewfinder corners lock inward onto the portrait.
    const cornerOffsets = [
      ['.portrait-frame .tl', -10, -10],
      ['.portrait-frame .tr', 10, -10],
      ['.portrait-frame .bl', -10, 10],
      ['.portrait-frame .br', 10, 10]
    ];
    cornerOffsets.forEach(([sel, dx, dy]) => {
      const el = document.querySelector(sel);
      if (el) {
        window.gsap.from(el, {
          x: dx,
          y: dy,
          duration: 0.78,
          delay: 0.08,
          ease: 'expo.out',
          clearProps: 'transform'
        });
      }
    });

    // One-shot light sweep across the portrait viewfinder (never loops).
    const sheen = document.querySelector('.portrait-sheen');
    if (sheen) {
      window.gsap.fromTo(
        sheen,
        { xPercent: -115, opacity: 0.85 },
        { xPercent: 120, opacity: 0, duration: 1.05, delay: 0.28, ease: 'power2.inOut' }
      );
    }
  }

  // Subtle magnetic pull on hero CTA buttons (desktop fine pointer only).
  if (hasGsap && !reducedMotion && finePointer) {
    document.querySelectorAll('.hero-actions .btn').forEach((btn) => {
      const qx = window.gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const qy = window.gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        qx(dx * 4.5);
        qy(dy * 3.5);
      }, { passive: true });
      btn.addEventListener('pointerleave', () => {
        qx(0);
        qy(0);
      });
    });
  }

  const revealNodes = [...document.querySelectorAll('[data-reveal]')];
  if (hasGsap && !reducedMotion && revealNodes.length && 'IntersectionObserver' in window) {
    const viewH = window.innerHeight;
    const deferred = [];
    revealNodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > viewH * 0.98) {
        el.style.opacity = '0.18';
        el.style.transform = 'translateY(16px)';
        deferred.push(el);
      }
    });

    const revealObserver = new IntersectionObserver((entries, obs) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target);
      if (!visible.length) return;
      visible.forEach((el) => obs.unobserve(el));
      window.gsap.to(visible, {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.05,
        ease: 'expo.out',
        clearProps: 'transform,opacity'
      });
    }, { rootMargin: '0px 0px 40px 0px', threshold: 0.04 });

    deferred.forEach((el) => revealObserver.observe(el));
  }

  const metricNodes = [...document.querySelectorAll('[data-count]')];
  if (hasGsap && !reducedMotion && metricNodes.length && 'IntersectionObserver' in window) {
    const formatMetric = (val, format, unit) => {
      if (format === 'thousands') return `${Math.round(val).toLocaleString('en-US')}${unit}`;
      if (format === 'decimal') return `${val.toFixed(1)}${unit}`;
      return `${Math.round(val)}${unit}`;
    };

    const metricObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        obs.unobserve(el);
        const target = parseFloat(el.dataset.count || '0');
        const format = el.dataset.format || 'plain';
        const unit = el.dataset.unit || '';
        if (target === 0) return;
        const state = { v: 0 };
        window.gsap.to(state, {
          v: target,
          duration: 1.15,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = formatMetric(state.v, format, unit);
          }
        });
      });
    }, { threshold: 0.35 });

    metricNodes.forEach((el) => metricObserver.observe(el));
  }

  // Token Factory steady-state oscilloscope draw-on.
  const waveWrap = document.querySelector('[data-telemetry-wave]');
  if (waveWrap && hasGsap && !reducedMotion && 'IntersectionObserver' in window) {
    const line = waveWrap.querySelector('.wave-line');
    const fill = waveWrap.querySelector('.wave-fill');
    const beacon = waveWrap.querySelector('.wave-beacon');
    if (line && typeof line.getTotalLength === 'function') {
      const len = line.getTotalLength();
      line.style.strokeDasharray = `${len}`;
      line.style.strokeDashoffset = `${len}`;
      if (fill) fill.style.opacity = '0';
      if (beacon) beacon.style.opacity = '0';

      const waveObs = new IntersectionObserver((entries, obs) => {
        if (!entries[0]?.isIntersecting) return;
        obs.disconnect();
        const tl = window.gsap.timeline();
        tl.to(line, { strokeDashoffset: 0, duration: 1.35, ease: 'power2.out' })
          .to(fill, { opacity: 1, duration: 0.55, ease: 'power2.out' }, 0.45)
          .to(beacon, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 1.1);
      }, { threshold: 0.3 });
      waveObs.observe(waveWrap);
    }
  }

  /* ============================================================
     5b. 01 About: Interactive 5-City Observatory Route Map
     ============================================================ */
  const routeCard = document.querySelector('[data-route-card]');
  if (routeCard) {
    const mapNodes = [...routeCard.querySelectorAll('[data-route-node]')];
    const mapArcs = [...routeCard.querySelectorAll('[data-arc-to]')];
    const stopItems = [...routeCard.querySelectorAll('[data-route-stop]')];
    const coordsEl = routeCard.querySelector('[data-route-coords]');
    const noteEl = routeCard.querySelector('[data-route-note]');

    const selectRouteStop = (id) => {
      if (!id) return;
      mapNodes.forEach((n) => n.classList.toggle('is-active', n.dataset.routeNode === id));
      const arcTarget = id === 'sg' ? 'lan' : id;
      mapArcs.forEach((a) => a.classList.toggle('is-active', a.dataset.arcTo === arcTarget));
      stopItems.forEach((li) => {
        const on = li.dataset.routeStop === id;
        li.classList.toggle('is-active', on);
        const btn = li.querySelector('.route-stop-btn');
        if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) {
          if (coordsEl && li.dataset.coords) coordsEl.textContent = li.dataset.coords;
          if (noteEl && li.dataset.note) noteEl.textContent = li.dataset.note;
        }
      });
    };

    mapNodes.forEach((node) => {
      const id = node.dataset.routeNode;
      node.addEventListener('click', () => selectRouteStop(id));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRouteStop(id);
        }
      });
    });

    stopItems.forEach((li) => {
      const btn = li.querySelector('.route-stop-btn');
      if (btn) {
        btn.addEventListener('click', () => selectRouteStop(li.dataset.routeStop));
      }
    });
  }

  /* ============================================================
     6. Interactive LLM Stack Workspace & Isometric Diagram
     ============================================================ */
  const workspace = document.querySelector('[data-stack-workspace]');
  if (workspace) {
    const layers = [...workspace.querySelectorAll('[data-stack-layer]')];
    const planes = [...workspace.querySelectorAll('[data-plane]')];
    const readouts = [...workspace.querySelectorAll('[data-readout]')];
    const minilabs = [...workspace.querySelectorAll('[data-minilab]')];
    const planeBaseY = { agents: 12, serving: 108, decoding: 204, compute: 300 };

    // L1: Token / KV pruning sandbox
    const pruneSlider = workspace.querySelector('[data-prune-slider]');
    const pruneTokens = [...workspace.querySelectorAll('[data-prune-tokens] .ml-tok')];
    const pruneStat = workspace.querySelector('[data-prune-stat]');
    const prunePctEl = workspace.querySelector('[data-prune-pct]');

    const updatePruneLab = () => {
      if (!pruneSlider) return;
      const pct = Number(pruneSlider.value) || 62;
      const kept = Math.max(6, Math.round((pct / 100) * 16));
      const droppedPct = Math.round(((16 - kept) / 16) * 100);
      pruneTokens.forEach((tok) => {
        const rank = Number(tok.dataset.rank) || 1;
        tok.classList.toggle('is-pruned', rank > kept);
      });
      if (prunePctEl) prunePctEl.textContent = `${pct}%`;
      if (pruneStat) {
        pruneStat.textContent = droppedPct > 0 ? `${kept} / 16 · −${droppedPct}%` : '16 / 16 · 0%';
      }
    };
    if (pruneSlider) {
      pruneSlider.addEventListener('input', updatePruneLab);
      updatePruneLab();
    }

    // L2: Speculative decoding trace
    const specChips = [...workspace.querySelectorAll('[data-spec-step]')];
    const specReplayBtn = workspace.querySelector('[data-spec-replay]');
    let specTimers = [];
    const clearSpecTimers = () => {
      specTimers.forEach((id) => clearTimeout(id));
      specTimers = [];
    };
    const playSpecTrace = () => {
      if (!specChips.length) return;
      clearSpecTimers();
      const origLabels = ['t₁', 't₂', 't₃', 't₄'];
      specChips.forEach((chip, i) => {
        chip.classList.remove('is-draft', 'is-accepted', 'is-rejected', 'is-fixed');
        chip.textContent = origLabels[i] || chip.textContent;
      });
      if (reducedMotion) {
        specChips.forEach((chip, i) => {
          if (i < 3) chip.classList.add('is-accepted');
          else {
            chip.textContent = chip.dataset.specFix || 't₄′';
            chip.classList.add('is-fixed');
          }
        });
        return;
      }
      specChips.forEach((chip, i) => {
        specTimers.push(setTimeout(() => chip.classList.add('is-draft'), 90 + i * 95));
      });
      specTimers.push(setTimeout(() => {
        specChips.forEach((chip, i) => {
          chip.classList.remove('is-draft');
          chip.classList.add(i < 3 ? 'is-accepted' : 'is-rejected');
        });
      }, 620));
      specTimers.push(setTimeout(() => {
        const last = specChips[3];
        if (last) {
          last.classList.remove('is-rejected');
          last.textContent = last.dataset.specFix || 't₄′';
          last.classList.add('is-fixed');
        }
      }, 1020));
    };
    if (specReplayBtn) {
      specReplayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        playSpecTrace();
      });
    }

    let currentLayerId = '';
    const activateLayer = (id) => {
      if (!id) return;
      const changed = id !== currentLayerId;
      currentLayerId = id;
      layers.forEach((el) => el.classList.toggle('is-active', el.dataset.stackLayer === id));
      readouts.forEach((el) => el.classList.toggle('is-active', el.dataset.readout === id));
      minilabs.forEach((el) => el.classList.toggle('is-active', el.dataset.minilab === id));
      if (changed && id === 'decoding') playSpecTrace();
      planes.forEach((plane) => {
        const pid = plane.dataset.plane;
        const active = pid === id;
        plane.classList.toggle('is-active', active);
        const baseY = planeBaseY[pid] ?? 0;
        const targetY = active ? baseY - 7 : baseY;
        if (hasGsap && !reducedMotion) {
          window.gsap.to(plane, {
            attr: { transform: `translate(0, ${targetY})` },
            opacity: active ? 1 : 0.62,
            duration: 0.42,
            ease: 'power3.out'
          });
        } else {
          plane.setAttribute('transform', `translate(0, ${targetY})`);
          plane.style.opacity = active ? '1' : '0.62';
        }
      });
    };

    layers.forEach((layer) => {
      const id = layer.dataset.stackLayer;
      layer.addEventListener('pointerenter', () => activateLayer(id));
      layer.addEventListener('focus', () => activateLayer(id));
      layer.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        activateLayer(id);
      });
    });

    planes.forEach((plane) => {
      const id = plane.dataset.plane;
      plane.addEventListener('pointerenter', () => activateLayer(id));
      plane.addEventListener('click', () => {
        activateLayer(id);
        const target = layers.find((el) => el.dataset.stackLayer === id);
        if (target) target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      });
    });

    // Scroll-synced layer activation when reading down the research stack.
    let pointerOverStack = false;
    workspace.addEventListener('pointerenter', () => { pointerOverStack = true; });
    workspace.addEventListener('pointerleave', () => { pointerOverStack = false; });
    if ('IntersectionObserver' in window) {
      const layerObs = new IntersectionObserver((entries) => {
        if (pointerOverStack) return;
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best && best.target.dataset.stackLayer) {
          activateLayer(best.target.dataset.stackLayer);
        }
      }, { rootMargin: '-32% 0px -38% 0px', threshold: [0.25, 0.6] });
      layers.forEach((el) => layerObs.observe(el));
    }

    // Subtle 3D holographic tilt on the sticky stack diagram.
    const stageInner = workspace.querySelector('.stack-stage-inner');
    if (stageInner && hasGsap && !reducedMotion && finePointer) {
      const qrx = window.gsap.quickTo(stageInner, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const qry = window.gsap.quickTo(stageInner, 'rotationY', { duration: 0.45, ease: 'power3.out' });
      stageInner.addEventListener('pointermove', (e) => {
        const r = stageInner.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        qrx(-ny * 8);
        qry(nx * 9);
      }, { passive: true });
      stageInner.addEventListener('pointerleave', () => {
        qrx(0);
        qry(0);
      });
    }

    activateLayer('compute');
  }

  /* ============================================================
     7. Publication Layer Filter, Sliding Pill & Direct Jump Highlight
     ============================================================ */
  const filterBar = document.querySelector('[data-filter-bar]');
  const filterSlider = filterBar ? filterBar.querySelector('.filter-slider') : null;
  const filterBtns = [...document.querySelectorAll('.filter-pill[data-filter]')];
  const pubItems = [...document.querySelectorAll('[data-pub-list] ol.bibliography > li')];

  const moveFilterSlider = (activeBtn, instant = false) => {
    if (!filterBar || !filterSlider || !activeBtn) return;
    // Only use horizontal slider when all filter buttons sit on a single row.
    const singleRow = filterBtns.every((b) => Math.abs(b.offsetTop - activeBtn.offsetTop) < 4);
    filterBar.classList.toggle('has-slider', singleRow);
    if (!singleRow) {
      filterSlider.style.opacity = '0';
      return;
    }
    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    if (instant || !hasGsap || reducedMotion) {
      filterSlider.style.opacity = '1';
      filterSlider.style.width = `${w}px`;
      filterSlider.style.transform = `translateX(${x}px)`;
    } else {
      window.gsap.to(filterSlider, {
        x,
        width: w,
        opacity: 1,
        duration: 0.38,
        ease: 'expo.out'
      });
    }
  };

  const applyFilter = (layer, instant = false) => {
    let activeBtn = null;
    filterBtns.forEach((btn) => {
      const match = btn.dataset.filter === layer;
      btn.classList.toggle('is-active', match);
      if (match) activeBtn = btn;
    });
    moveFilterSlider(activeBtn, instant);
    const shown = [];
    pubItems.forEach((li) => {
      const paper = li.querySelector('.paper');
      const match = layer === 'all' || (paper && paper.dataset.layer === layer);
      li.classList.toggle('is-hidden', !match);
      if (match && paper) shown.push(paper);
    });
    if (hasGsap && !reducedMotion && !instant && shown.length) {
      window.gsap.fromTo(
        shown,
        { opacity: 0.25, y: 10 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.04, ease: 'expo.out', clearProps: 'transform,opacity' }
      );
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'));
  });
  if (filterBtns.length) {
    moveFilterSlider(filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0], true);
    window.addEventListener('resize', () => {
      const cur = filterBtns.find((b) => b.classList.contains('is-active'));
      if (cur) moveFilterSlider(cur, true);
    }, { passive: true });
  }

  document.querySelectorAll('[data-jump-paper]').forEach((link) => {
    link.addEventListener('click', () => {
      applyFilter('all');
      const target = document.getElementById(`paper-${link.dataset.jumpPaper}`);
      if (!target) return;
      target.classList.remove('is-flash');
      void target.offsetWidth;
      target.classList.add('is-flash');
    });
  });

  /* ============================================================
     7a. Image Lightbox & After Hours 3D Micro-Tilt
     ============================================================ */
  if (hasGsap && !reducedMotion && finePointer) {
    document.querySelectorAll('.after-card').forEach((card) => {
      const qrx = window.gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power3.out' });
      const qry = window.gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power3.out' });
      card.style.transformPerspective = '900px';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        qrx(-ny * 4.2);
        qry(nx * 4.2);
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        qrx(0);
        qry(0);
      });
    });
  }

  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    const lbImg = lightbox.querySelector('[data-lightbox-img]');
    const lbCap = lightbox.querySelector('[data-lightbox-caption]');
    const lbClose = lightbox.querySelector('[data-lightbox-close]');
    const lbFig = lightbox.querySelector('.lightbox-figure');

    const openLightboxImage = (img) => {
      if (!img || !lbImg) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      if (lbCap) lbCap.textContent = img.alt || '';
      if (typeof lightbox.showModal === 'function') {
        lightbox.showModal();
        if (hasGsap && !reducedMotion && lbFig) {
          window.gsap.fromTo(
            lbFig,
            { scale: 0.93, opacity: 0, y: 10 },
            { scale: 1, opacity: 1, y: 0, duration: 0.36, ease: 'expo.out', clearProps: 'transform,opacity' }
          );
        }
      }
    };

    document.querySelectorAll('[data-lightbox-trigger]').forEach((fig) => {
      fig.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const img = fig.querySelector('img.is-active') || fig.querySelector('img');
        openLightboxImage(img);
      });
    });

    document.querySelectorAll('[data-deck-zoom]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wrap = btn.closest('[data-deck-interactive]');
        const img = wrap ? wrap.querySelector('img') : null;
        openLightboxImage(img);
      });
    });

    const closeLb = () => {
      if (lightbox.open) lightbox.close();
    };
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
  }

  // WeChat QR Modal Dialog
  const wechatDialog = document.querySelector('[data-wechat-dialog]');
  if (wechatDialog) {
    const wechatCard = wechatDialog.querySelector('[data-wechat-card]');
    const wechatClose = wechatDialog.querySelector('[data-wechat-close]');
    const openWechat = () => {
      if (typeof wechatDialog.showModal === 'function') {
        wechatDialog.showModal();
        if (hasGsap && !reducedMotion && wechatCard) {
          window.gsap.fromTo(
            wechatCard,
            { scale: 0.92, opacity: 0, y: 12 },
            { scale: 1, opacity: 1, y: 0, duration: 0.36, ease: 'expo.out', clearProps: 'transform,opacity' }
          );
        }
      }
    };
    const closeWechat = () => {
      if (wechatDialog.open) wechatDialog.close();
    };
    document.querySelectorAll('[data-wechat-open]').forEach((btn) => {
      btn.addEventListener('click', openWechat);
    });
    if (wechatClose) wechatClose.addEventListener('click', closeWechat);
    wechatDialog.addEventListener('click', (e) => {
      if (e.target === wechatDialog) closeWechat();
    });
  }

  // Codex Micro interactive 15-key real-photo hotspot overlay
  const deckWrap = document.querySelector('[data-deck-interactive]');
  if (deckWrap) {
    const deckCard = deckWrap.closest('.after-card');
    const deckKeys = [...deckWrap.querySelectorAll('.deck-key')];
    const codeOut = deckCard ? deckCard.querySelector('[data-deck-code]') : null;
    const labelOut = deckCard ? deckCard.querySelector('[data-deck-out-label]') : null;
    const descOut = deckCard ? deckCard.querySelector('[data-deck-out-desc]') : null;

    const selectDeckKey = (btn) => {
      if (!btn) return;
      deckKeys.forEach((k) => {
        const on = k === btn;
        k.classList.toggle('is-active', on);
        k.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (codeOut && btn.dataset.deckKey) codeOut.textContent = btn.dataset.deckKey;
      if (labelOut && btn.dataset.deckLabel) labelOut.textContent = btn.dataset.deckLabel;
      if (descOut && btn.dataset.deckDesc) descOut.textContent = btn.dataset.deckDesc;
    };

    deckKeys.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectDeckKey(btn);
      });
      if (finePointer) {
        btn.addEventListener('pointerenter', () => selectDeckKey(btn));
      }
      btn.addEventListener('focus', () => selectDeckKey(btn));
    });
  }

  /* ============================================================
     7c. LoopX Double-Diamond Particle Observatory & Keep-Looping Engine
     ============================================================ */
  const loopxStage = document.querySelector('[data-loopx-stage]');
  if (loopxStage) {
    const lxTabs = [...loopxStage.querySelectorAll('[data-loopx-tab]')];
    const lxPanels = [...loopxStage.querySelectorAll('[data-loopx-panel]')];
    const lxZones = [...loopxStage.querySelectorAll('[data-lx-zone]')];
    const lxBars = lxTabs.map((b) => b.querySelector('.loopx-tab-progress'));
    const lxFrame = loopxStage.querySelector('.loopx-frame');
    const lxSheen = loopxStage.querySelector('.loopx-sheen');
    const lxPhotoTabs = [...loopxStage.querySelectorAll('[data-lx-photo]')];
    const lxSlides = [...loopxStage.querySelectorAll('[data-lx-slide]')];
    const lxPhotoTag = loopxStage.querySelector('[data-lx-photo-tag]');
    const lxCanvas = loopxStage.querySelector('#loopx-canvas');

    lxPhotoTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.lxPhoto;
        lxPhotoTabs.forEach((b) => {
          const on = b.dataset.lxPhoto === target;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        lxSlides.forEach((img) => {
          const on = img.dataset.lxSlide === target;
          img.classList.toggle('is-active', on);
          if (on) {
            if (lxPhotoTag && img.dataset.badge) lxPhotoTag.textContent = img.dataset.badge;
            if (hasGsap && !reducedMotion) {
              window.gsap.fromTo(
                img,
                { scale: 1.03 },
                { scale: 1, duration: 0.55, ease: 'expo.out', clearProps: 'transform' }
              );
            }
          }
        });
      });
    });
    const lxHudStage = loopxStage.querySelector('[data-lx-hud-stage]');
    const lxHudMetric = loopxStage.querySelector('[data-lx-hud-metric]');

    const hudMeta = [
      { stage: '01 · DISCOVER → FALSIFY', metric: 'assumptions → evidence' },
      { stage: '02 · REFRAMING APERTURE', metric: 'buyer ≠ user · split' },
      { stage: '03 · PROTOTYPE → LOOP', metric: '70% → 100% ship' }
    ];

    let lxIdx = 0;
    let lxStart = performance.now();
    let lxPaused = false;
    let lxInView = false;
    const LX_MS = 3700;

    // Canvas engine state
    const lxCtx = lxCanvas ? lxCanvas.getContext('2d') : null;
    let lxW = 640;
    let lxH = 224;
    let lxDpr = 1;
    let spotX = 0.29;
    let spotTargetX = 0.29;
    const lxRipples = [];
    const lxPtr = { inside: false, x: 0, y: 0 };

    // Deterministic seeded PRNG for reproducible signal streams
    let lxSeed = 20261216;
    const lxRand = () => {
      lxSeed = (lxSeed * 1664525 + 1013904223) >>> 0;
      return lxSeed / 4294967296;
    };

    // 52 hypothesis/prototype signal particles flowing through Double Diamond
    const STREAM_N = 52;
    const streams = Array.from({ length: STREAM_N }, (_, i) => {
      const validated = (i % 5 === 0) || (i % 7 === 0); // ~35% survive falsification
      const laneRaw = (lxRand() * 2 - 1);
      const protoTrack = [-0.68, 0, 0.68][i % 3] + (lxRand() - 0.5) * 0.16;
      return {
        u: lxRand(),
        speed: 0.0014 + lxRand() * 0.0011,
        lane: laneRaw * (0.35 + lxRand() * 0.6),
        protoTrack,
        validated,
        size: validated ? (1.8 + lxRand() * 1.1) : (1.1 + lxRand() * 0.7),
        dropDrift: (lxRand() - 0.5) * 0.45,
        phase: lxRand() * Math.PI * 2
      };
    });

    // 5 Keep-Looping feedback comets traveling right -> left along bottom return arc
    const comets = Array.from({ length: 5 }, (_, i) => ({
      u: i / 5,
      speed: 0.0018 + i * 0.00018
    }));

    const emitLxRipple = (normX, normY, rgb) => {
      lxRipples.push({
        x: normX * lxW,
        y: normY * lxH,
        r: 8,
        maxR: Math.min(lxW * 0.22, lxH * 0.68),
        alpha: 0.48,
        rgb
      });
    };

    const activateLx = (idx, animatePanel = true, triggerBurst = false) => {
      lxIdx = ((idx % lxTabs.length) + lxTabs.length) % lxTabs.length;
      lxStart = performance.now();
      const activeId = lxTabs[lxIdx]?.dataset.loopxTab;
      spotTargetX = [0.29, 0.50, 0.71][lxIdx] ?? 0.5;

      lxTabs.forEach((btn, i) => {
        const on = i === lxIdx;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        if (lxBars[i]) lxBars[i].style.transform = on ? 'scaleX(0.03)' : 'scaleX(0)';
      });

      lxZones.forEach((z) => {
        z.classList.toggle('is-active', z.dataset.lxZone === activeId);
      });

      if (lxHudStage && hudMeta[lxIdx]) {
        lxHudStage.textContent = hudMeta[lxIdx].stage;
        if (lxHudMetric) lxHudMetric.textContent = hudMeta[lxIdx].metric;
        if (animatePanel && hasGsap && !reducedMotion) {
          window.gsap.fromTo(
            [lxHudStage, lxHudMetric].filter(Boolean),
            { opacity: 0.25, y: 4 },
            { opacity: 1, y: 0, duration: 0.32, ease: 'expo.out', clearProps: 'transform' }
          );
        }
      }

      if (triggerBurst && !reducedMotion) {
        const rgb = lxIdx === 0 ? [180, 154, 248] : (lxIdx === 1 ? [223, 176, 122] : [124, 183, 232]);
        emitLxRipple(spotTargetX, 0.48, rgb);
      }

      lxPanels.forEach((panel) => {
        const on = panel.dataset.loopxPanel === activeId;
        panel.classList.toggle('is-active', on);
        if (on && animatePanel && hasGsap && !reducedMotion) {
          window.gsap.fromTo(
            panel,
            { opacity: 0.2, y: 10 },
            { opacity: 1, y: 0, duration: 0.42, ease: 'expo.out', clearProps: 'transform,opacity' }
          );
        }
      });

      if (reducedMotion && lxCtx) drawLoopx(performance.now(), true);
    };

    lxTabs.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        lxPaused = true;
        activateLx(i, true, true);
        if (lxBars[i]) lxBars[i].style.transform = 'scaleX(1)';
      });
    });

    lxZones.forEach((z) => {
      z.addEventListener('click', () => {
        const targetIdx = lxTabs.findIndex((b) => b.dataset.loopxTab === z.dataset.lxZone);
        if (targetIdx >= 0) {
          lxPaused = true;
          activateLx(targetIdx, true, true);
          if (lxBars[targetIdx]) lxBars[targetIdx].style.transform = 'scaleX(1)';
        }
      });
    });

    // Click directly on canvas thirds to switch stages
    if (lxCanvas) {
      lxCanvas.addEventListener('click', (e) => {
        const rect = lxCanvas.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / Math.max(1, rect.width);
        const targetIdx = ratio < 0.39 ? 0 : (ratio < 0.61 ? 1 : 2);
        lxPaused = true;
        activateLx(targetIdx, true, true);
        if (lxBars[targetIdx]) lxBars[targetIdx].style.transform = 'scaleX(1)';
      });
      lxCanvas.addEventListener('pointerenter', () => { lxPtr.inside = true; });
      lxCanvas.addEventListener('pointerleave', () => { lxPtr.inside = false; });
      lxCanvas.addEventListener('pointermove', (e) => {
        const rect = lxCanvas.getBoundingClientRect();
        lxPtr.x = e.clientX - rect.left;
        lxPtr.y = e.clientY - rect.top;
      }, { passive: true });
    }

    loopxStage.addEventListener('pointerenter', () => { lxPaused = true; });
    loopxStage.addEventListener('pointerleave', () => {
      lxPaused = false;
      lxStart = performance.now();
    });

    // 3D optical tilt on LoopX portrait frame
    if (lxFrame && hasGsap && !reducedMotion && finePointer) {
      const qrx = window.gsap.quickTo(lxFrame, 'rotationX', { duration: 0.42, ease: 'power3.out' });
      const qry = window.gsap.quickTo(lxFrame, 'rotationY', { duration: 0.42, ease: 'power3.out' });
      lxFrame.addEventListener('pointermove', (e) => {
        const r = lxFrame.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        qrx(-ny * 7);
        qry(nx * 7);
      }, { passive: true });
      lxFrame.addEventListener('pointerleave', () => {
        qrx(0);
        qry(0);
      });
    }

    const resizeLx = () => {
      if (!lxCanvas || !lxCtx) return;
      const rect = lxCanvas.parentElement.getBoundingClientRect();
      lxW = Math.max(280, rect.width);
      lxH = Math.max(180, rect.height);
      lxDpr = Math.min(2, window.devicePixelRatio || 1);
      lxCanvas.width = Math.round(lxW * lxDpr);
      lxCanvas.height = Math.round(lxH * lxDpr);
      lxCtx.setTransform(lxDpr, 0, 0, lxDpr, 0, 0);
      if (reducedMotion) drawLoopx(performance.now(), true);
    };
    window.addEventListener('resize', resizeLx, { passive: true });

    // Helper: smooth diamond contour point for u in [0, 1] across left/right diamond
    const diamondEnvelope = (localU) => Math.sin(localU * Math.PI);

    // Helper: cubic Bezier point on Keep Looping bottom return arc
    const arcPt = (u, xR, xL, yC, drop) => {
      const t = u;
      const mt = 1 - t;
      const p0x = xR, p0y = yC;
      const p1x = xR - (xR - xL) * 0.14, p1y = yC + drop;
      const p2x = xL + (xR - xL) * 0.14, p2y = yC + drop;
      const p3x = xL, p3y = yC;
      const x = mt * mt * mt * p0x + 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t * p3x;
      const y = mt * mt * mt * p0y + 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t * p3y;
      return [x, y];
    };

    const drawDiamondShell = (ctx, x0, x1, yC, amp, scale, strokeStyle, fillStyle, lineW) => {
      const xm = (x0 + x1) * 0.5;
      const a = amp * scale;
      ctx.beginPath();
      ctx.moveTo(x0, yC);
      ctx.bezierCurveTo(x0 + (xm - x0) * 0.42, yC - a * 0.58, xm - (xm - x0) * 0.34, yC - a, xm, yC - a);
      ctx.bezierCurveTo(xm + (x1 - xm) * 0.34, yC - a, x1 - (x1 - xm) * 0.42, yC - a * 0.58, x1, yC);
      ctx.bezierCurveTo(x1 - (x1 - xm) * 0.42, yC + a * 0.58, xm + (x1 - xm) * 0.34, yC + a, xm, yC + a);
      ctx.bezierCurveTo(xm - (xm - x0) * 0.34, yC + a, x0 + (xm - x0) * 0.42, yC + a * 0.58, x0, yC);
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineW;
      ctx.stroke();
    };

    const drawLoopx = (now, snap = false) => {
      if (!lxCtx) return;
      const ctx = lxCtx;
      const t = now * 0.001;
      const w = lxW;
      const h = lxH;
      const xL = w * 0.075;
      const xC = w * 0.50;
      const xR = w * 0.925;
      const xM1 = (xL + xC) * 0.5;
      const xM2 = (xC + xR) * 0.5;
      const yC = h * 0.48;
      const amp = h * 0.285;
      const arcDrop = h * 0.46;

      spotX += (spotTargetX - spotX) * (snap ? 1 : 0.08);
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle calibrated coordinate grid
      ctx.strokeStyle = 'rgba(224, 234, 248, 0.042)';
      ctx.lineWidth = 1;
      const gStep = 32;
      ctx.beginPath();
      for (let gx = (w % gStep) * 0.5; gx < w; gx += gStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = (h % gStep) * 0.5; gy < h; gy += gStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Vertical phase guide hairlines at M1, Center, M2
      ctx.save();
      ctx.setLineDash([2, 5]);
      ctx.strokeStyle = 'rgba(224, 234, 248, 0.08)';
      [xM1, xC, xM2].forEach((vx) => {
        ctx.beginPath();
        ctx.moveTo(vx, h * 0.14);
        ctx.lineTo(vx, h * 0.80);
        ctx.stroke();
      });
      ctx.restore();

      // 2. Active-stage gliding nebula spotlight
      const spotRGB = lxIdx === 0 ? '157, 124, 240' : (lxIdx === 1 ? '223, 176, 122' : '124, 183, 232');
      const nebula = ctx.createRadialGradient(spotX * w, yC, 8, spotX * w, yC, Math.max(w * 0.34, h * 0.8));
      nebula.addColorStop(0, `rgba(${spotRGB}, 0.22)`);
      nebula.addColorStop(0.55, `rgba(${spotRGB}, 0.06)`);
      nebula.addColorStop(1, 'rgba(6, 9, 16, 0)');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, w, h);

      // Baseline axis
      ctx.save();
      ctx.setLineDash([2, 6]);
      ctx.strokeStyle = 'rgba(224, 234, 248, 0.14)';
      ctx.beginPath();
      ctx.moveTo(xL - 14, yC);
      ctx.lineTo(xR + 14, yC);
      ctx.stroke();
      ctx.restore();

      // 3. Organic Double-Diamond dual-shell envelopes + inner harmonics
      const leftOn = lxIdx === 0;
      const centerOn = lxIdx === 1;
      const rightOn = lxIdx === 2;

      const leftGrad = ctx.createLinearGradient(xL, yC - amp, xC, yC + amp);
      leftGrad.addColorStop(0, leftOn ? 'rgba(157, 124, 240, 0.19)' : 'rgba(157, 124, 240, 0.055)');
      leftGrad.addColorStop(1, leftOn ? 'rgba(124, 183, 232, 0.11)' : 'rgba(124, 183, 232, 0.03)');
      drawDiamondShell(ctx, xL, xC, yC, amp, 1.0, leftOn ? 'rgba(186, 160, 255, 0.78)' : 'rgba(180, 154, 248, 0.28)', leftGrad, leftOn ? 1.55 : 1.05);
      drawDiamondShell(ctx, xL, xC, yC, amp, 0.56, leftOn ? 'rgba(124, 183, 232, 0.26)' : 'rgba(224, 234, 248, 0.08)', null, 0.85);

      const rightGrad = ctx.createLinearGradient(xC, yC - amp, xR, yC + amp);
      rightGrad.addColorStop(0, rightOn ? 'rgba(223, 176, 122, 0.18)' : 'rgba(223, 176, 122, 0.05)');
      rightGrad.addColorStop(1, rightOn ? 'rgba(124, 183, 232, 0.14)' : 'rgba(124, 183, 232, 0.03)');
      drawDiamondShell(ctx, xC, xR, yC, amp, 1.0, rightOn ? 'rgba(223, 176, 122, 0.82)' : 'rgba(223, 176, 122, 0.26)', rightGrad, rightOn ? 1.55 : 1.05);
      drawDiamondShell(ctx, xC, xR, yC, amp, 0.56, rightOn ? 'rgba(223, 176, 122, 0.28)' : 'rgba(224, 234, 248, 0.08)', null, 0.85);

      // 4. Stage 01 Falsification Scanner sweeping across Problem Diamond
      if (leftOn && !snap) {
        const scanU = (t * 0.24) % 1;
        const scanX = xL + (xC - xL) * (0.14 + scanU * 0.74);
        const halfH = diamondEnvelope(0.14 + scanU * 0.74) * amp;
        const scanGrad = ctx.createLinearGradient(scanX - 28, 0, scanX + 4, 0);
        scanGrad.addColorStop(0, 'rgba(157, 124, 240, 0)');
        scanGrad.addColorStop(0.85, 'rgba(180, 154, 248, 0.16)');
        scanGrad.addColorStop(1, 'rgba(223, 176, 122, 0.42)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 28, yC - halfH, 32, halfH * 2);
      }

      // 5. Keep Looping Bottom Return Arc + 5 Comet Packets
      const arcGrad = ctx.createLinearGradient(xR, yC, xL, yC);
      arcGrad.addColorStop(0, rightOn ? 'rgba(223, 176, 122, 0.78)' : 'rgba(223, 176, 122, 0.28)');
      arcGrad.addColorStop(0.5, 'rgba(180, 154, 248, 0.52)');
      arcGrad.addColorStop(1, leftOn ? 'rgba(124, 183, 232, 0.72)' : 'rgba(124, 183, 232, 0.26)');
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = rightOn ? 1.5 : 1.1;
      ctx.beginPath();
      ctx.moveTo(xR, yC);
      ctx.bezierCurveTo(xR - (xR - xL) * 0.14, yC + arcDrop, xL + (xR - xL) * 0.14, yC + arcDrop, xL, yC);
      ctx.stroke();
      ctx.restore();

      comets.forEach((c) => {
        if (!snap) {
          const prevU = c.u;
          c.u = (c.u + c.speed * (rightOn ? 1.55 : 1.0)) % 1;
          if (c.u < prevU && Math.random() < 0.55) {
            emitLxRipple(0.075, 0.48, [124, 183, 232]);
          }
        }
        const [cx, cy] = arcPt(c.u, xR, xL, yC, arcDrop);
        const [tx, ty] = arcPt(Math.max(0, c.u - 0.055), xR, xL, yC, arcDrop);
        const cGrad = ctx.createLinearGradient(tx, ty, cx, cy);
        cGrad.addColorStop(0, 'rgba(180, 154, 248, 0)');
        cGrad.addColorStop(1, rightOn ? 'rgba(240, 236, 228, 0.88)' : 'rgba(180, 154, 248, 0.52)');
        ctx.strokeStyle = cGrad;
        ctx.lineWidth = rightOn ? 2.0 : 1.3;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.fillStyle = rightOn ? '#f5ead6' : 'rgba(196, 174, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(cx, cy, rightOn ? 2.3 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // 6. 52 Signal Particles: Diverge -> Falsify -> Refract -> Prototype -> Ship
      for (let i = 0; i < STREAM_N; i++) {
        const p = streams[i];
        if (!snap) {
          p.u = (p.u + p.speed * (lxIdx === 2 ? 1.15 : 1.0)) % 1;
        }
        const inLeft = p.u < 0.5;
        let x, y, alpha, r, g, b;

        if (inLeft) {
          const lu = p.u * 2; // 0..1 inside Diamond 1
          x = xL + (xC - xL) * lu;
          const env = diamondEnvelope(lu);
          if (!p.validated && lu > 0.48) {
            // Falsified assumption scatters gently and fades away
            const fade = Math.max(0, 1 - (lu - 0.48) / 0.34);
            y = yC + p.lane * env * amp + (lu - 0.48) * amp * (0.7 + p.dropDrift);
            alpha = fade * (leftOn ? 0.55 : 0.25);
            [r, g, b] = [140, 156, 184];
          } else {
            y = yC + p.lane * env * amp + (snap ? 0 : Math.sin(t * 2.4 + p.phase) * 2.2);
            alpha = p.validated ? (leftOn ? 0.92 : 0.62) : (leftOn ? 0.46 : 0.24);
            [r, g, b] = p.validated ? [188, 166, 255] : [124, 183, 232];
          }
        } else {
          // Only validated insights enter Solution Space
          if (!p.validated) continue;
          const ru = (p.u - 0.5) * 2; // 0..1 inside Diamond 2
          x = xC + (xR - xC) * ru;
          const env = diamondEnvelope(ru);
          y = yC + p.protoTrack * env * amp + (snap ? 0 : Math.cos(t * 2.2 + p.phase) * 1.8);
          alpha = rightOn ? 0.95 : (centerOn ? 0.78 : 0.56);
          // Smooth spectrum shift from violet-gold to warm brass-ice
          r = Math.round(223 - ru * 42);
          g = Math.round(176 + ru * 14);
          b = Math.round(122 + ru * 90);
        }

        if (alpha < 0.03) continue;

        // Subtle pointer magnetic bend when hovering canvas
        if (lxPtr.inside && !snap) {
          const dx = lxPtr.x - x;
          const dy = lxPtr.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist < 82 && dist > 4) {
            const pull = (1 - dist / 82) * 7;
            x += (dx / dist) * pull;
            y += (dy / dist) * pull;
          }
        }

        // Tapered motion trail on validated signals
        if (p.validated && !snap) {
          const trailLen = (rightOn || leftOn) ? 18 : 12;
          const tGrad = ctx.createLinearGradient(x - trailLen, y, x, y);
          tGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
          tGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.52).toFixed(3)})`);
          ctx.strokeStyle = tGrad;
          ctx.lineWidth = p.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(x - trailLen, y);
          ctx.lineTo(x, y);
          ctx.stroke();
        }

        // Soft halo on validated signals
        if (p.validated) {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, p.size * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Central Reframe Optical Aperture Gyroscope (3 counter-rotating rings)
      ctx.save();
      ctx.translate(xC, yC);
      const gyroR = centerOn ? 25 : 19;

      // Outer dashed ring
      ctx.save();
      ctx.rotate(snap ? 0 : t * (centerOn ? 0.55 : 0.2));
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = centerOn ? 'rgba(223, 176, 122, 0.85)' : 'rgba(223, 176, 122, 0.34)';
      ctx.lineWidth = centerOn ? 1.5 : 1.0;
      ctx.beginPath();
      ctx.arc(0, 0, gyroR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Middle counter-rotating segmented ring
      ctx.save();
      ctx.rotate(snap ? 0 : -t * (centerOn ? 0.85 : 0.32));
      ctx.setLineDash([12, 8]);
      ctx.strokeStyle = centerOn ? 'rgba(180, 154, 248, 0.82)' : 'rgba(124, 183, 232, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, gyroR * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Core lens glow
      const coreGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, gyroR * 0.65);
      coreGlow.addColorStop(0, centerOn ? 'rgba(240, 236, 228, 0.95)' : 'rgba(124, 183, 232, 0.85)');
      coreGlow.addColorStop(0.35, centerOn ? 'rgba(223, 176, 122, 0.55)' : 'rgba(124, 183, 232, 0.25)');
      coreGlow.addColorStop(1, 'rgba(6, 9, 16, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, gyroR * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = centerOn ? '#f5ead6' : '#9ccaf0';
      ctx.beginPath();
      ctx.arc(0, 0, centerOn ? 4.2 : 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Intake & Ship terminal beacons
      [[xL, yC, '#7cb7e8', leftOn], [xR, yC, '#dfb07a', rightOn]].forEach(([bx, by, col, active]) => {
        ctx.fillStyle = active ? 'rgba(223, 176, 122, 0.22)' : 'rgba(124, 183, 232, 0.12)';
        ctx.beginPath();
        ctx.arc(bx, by, active ? 10 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, active ? 3.8 : 3.0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 8. Shockwave ripples on stage switch / loop arrival
      if (!snap && lxRipples.length) {
        for (let k = lxRipples.length - 1; k >= 0; k--) {
          const rp = lxRipples[k];
          rp.r += (rp.maxR - rp.r) * 0.1 + 1.2;
          rp.alpha *= 0.91;
          if (rp.alpha < 0.01) {
            lxRipples.splice(k, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(${rp.rgb[0]}, ${rp.rgb[1]}, ${rp.rgb[2]}, ${rp.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    // Scroll-triggered one-shot portrait light sweep + visibility gating
    if ('IntersectionObserver' in window) {
      let swept = false;
      new IntersectionObserver((entries) => {
        lxInView = !!entries[0]?.isIntersecting;
        if (lxInView && !swept) {
          swept = true;
          lxStart = performance.now();
          if (lxSheen && hasGsap && !reducedMotion) {
            window.gsap.fromTo(
              lxSheen,
              { xPercent: -115, opacity: 0.85 },
              { xPercent: 120, opacity: 0, duration: 1.05, delay: 0.2, ease: 'power2.inOut' }
            );
          }
          if (!reducedMotion) emitLxRipple(0.29, 0.48, [180, 154, 248]);
        }
      }, { threshold: 0.15 }).observe(loopxStage);
    }

    resizeLx();
    activateLx(0, false, false);

    if (reducedMotion) {
      drawLoopx(performance.now(), true);
    } else {
      const tickLoopx = (now) => {
        if (lxInView) {
          drawLoopx(now, false);
          if (!lxPaused) {
            const elapsed = now - lxStart;
            if (elapsed > LX_MS) {
              activateLx(lxIdx + 1, true, true);
            } else if (lxBars[lxIdx]) {
              const ratio = Math.min(1, Math.max(0.03, elapsed / LX_MS));
              lxBars[lxIdx].style.transform = `scaleX(${ratio.toFixed(4)})`;
            }
          }
        }
        requestAnimationFrame(tickLoopx);
      };
      requestAnimationFrame(tickLoopx);
    }
  }

  /* ============================================================
     7b. Corner Interactive Companion: Loopback Mina
     Spritesheet: 8 cols x 4 rows (Row 0 idle, Row 1 wave, Row 2-3 16 gaze angles)
     ============================================================ */
  const minaWidget = document.querySelector('[data-mina-widget]');
  if (minaWidget) {
    const sprite = minaWidget.querySelector('.mina-sprite');
    const spriteBtn = minaWidget.querySelector('[data-mina-sprite]');
    const hideBtn = minaWidget.querySelector('[data-mina-hide]');
    const showBtn = minaWidget.querySelector('[data-mina-show]');
    const bubble = minaWidget.querySelector('[data-mina-bubble]');
    const wakeBtns = [...document.querySelectorAll('[data-mina-wake]')];

    let hidden = false;
    let mode = 'idle'; // 'idle' | 'gaze' | 'wave'
    let lastMove = 0;
    let idleFrame = 0;
    let waveTimer = null;
    let bubbleTimer = null;
    let targetAngle = -Math.PI / 2;
    let currentAngle = -Math.PI / 2;

    const setSpriteFrame = (row, col) => {
      if (!sprite) return;
      const w = sprite.offsetWidth || 112;
      const h = sprite.offsetHeight || 122;
      sprite.style.backgroundPosition = `${-(col * w)}px ${-(row * h)}px`;
    };

    const showMina = () => {
      hidden = false;
      minaWidget.classList.remove('is-hidden');
      if (showBtn) showBtn.hidden = true;
    };

    const hideMina = () => {
      hidden = true;
      minaWidget.classList.add('is-hidden');
      if (showBtn) showBtn.hidden = false;
    };

    const triggerWave = (customBubble) => {
      showMina();
      if (bubble) {
        const defaultMsg = minaWidget.dataset.defaultBubble || bubble.textContent;
        bubble.textContent = typeof customBubble === 'string' && customBubble ? customBubble : defaultMsg;
        bubble.classList.add('is-visible');
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => bubble.classList.remove('is-visible'), 2600);
      }
      if (reducedMotion) {
        setSpriteFrame(1, 2);
        return;
      }
      mode = 'wave';
      clearInterval(waveTimer);
      const seq = [0, 1, 2, 2, 2, 1, 0];
      let step = 0;
      setSpriteFrame(1, seq[0]);
      waveTimer = setInterval(() => {
        step += 1;
        if (step >= seq.length) {
          clearInterval(waveTimer);
          mode = 'idle';
          return;
        }
        setSpriteFrame(1, seq[step]);
      }, 150);
    };

    if (hideBtn) hideBtn.addEventListener('click', hideMina);
    if (showBtn) showBtn.addEventListener('click', () => triggerWave());
    if (spriteBtn) spriteBtn.addEventListener('click', () => triggerWave());
    wakeBtns.forEach((btn) => btn.addEventListener('click', () => triggerWave()));

    // Context-aware quiet zone (#publications / #contact) & after-hours greeting
    if ('IntersectionObserver' in window) {
      const pubSec = document.getElementById('publications');
      const contactSec = document.getElementById('contact');
      const afterSec = document.getElementById('after-hours');
      const quietSet = new Set();
      let greetedAfterHours = false;

      const updateQuiet = () => {
        const isQuiet = quietSet.size > 0;
        document.body.classList.toggle('in-quiet-zone', isQuiet);
        minaWidget.classList.toggle('is-quiet', isQuiet);
      };

      const ctxObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (id === 'publications' || id === 'contact') {
            if (entry.isIntersecting) quietSet.add(id);
            else quietSet.delete(id);
            updateQuiet();
          } else if (id === 'after-hours' && entry.isIntersecting && !greetedAfterHours) {
            greetedAfterHours = true;
            quietSet.clear();
            updateQuiet();
            if (!hidden && window.innerWidth > 720) {
              triggerWave(minaWidget.dataset.workshopBubble || '');
            }
          }
        });
      }, { threshold: 0.22 });

      if (pubSec) ctxObs.observe(pubSec);
      if (contactSec) ctxObs.observe(contactSec);
      if (afterSec) ctxObs.observe(afterSec);
    }

    // On narrow phones start tucked into the unobtrusive pill so Mina never blocks reading.
    if (window.innerWidth <= 720) {
      hideMina();
    }

    if (reducedMotion) {
      setSpriteFrame(1, 2);
    } else {
      window.addEventListener('pointermove', (e) => {
        if (hidden || mode === 'wave') return;
        const rect = sprite.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.44;
        targetAngle = Math.atan2(e.clientY - cy, e.clientX - cx);
        lastMove = performance.now();
        mode = 'gaze';
      }, { passive: true });

      setInterval(() => {
        if (hidden || mode === 'wave') return;
        const now = performance.now();
        if (mode === 'gaze' && now - lastMove > 3200) {
          mode = 'idle';
        }
        if (mode === 'gaze') {
          let diff = targetAngle - currentAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          currentAngle += diff * 0.35;
          const shifted = (currentAngle + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
          const idx = Math.round((shifted / (Math.PI * 2)) * 16) % 16;
          setSpriteFrame(idx < 8 ? 2 : 3, idx % 8);
        } else {
          idleFrame = (idleFrame + 1) % 7;
          setSpriteFrame(0, idleFrame);
        }
      }, 140);
    }
  }

  /* ============================================================
     8. Hero Kinetic Canvas: Attend -> Prune -> Compress -> Speculate
     ============================================================ */
  const canvas = document.getElementById('inference-field');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const phaseButtons = [...document.querySelectorAll('[data-phase-index]')];
  const phaseBars = phaseButtons.map((btn) => btn.querySelector('.phase-progress'));
  const phaseTelemetryEl = document.querySelector('[data-phase-telemetry]');
  const phaseTelemetryLabels = [
    '64 tok · dense attn',
    '24 tok · −62% pruned',
    '4 KV banks · packed',
    'draft tree · verify'
  ];
  const N = 64;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let phase = 0;
  let phaseStart = performance.now();
  const PHASE_MS = 6400;
  let inView = true;
  const pointer = { x: 0.65, y: 0.45, tx: 0.65, ty: 0.45, inside: false, cx: 0, cy: 0 };
  const ripples = [];

  // Deterministic PRNG so layout is always reproducible and calm.
  let seed = 20261215;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Precompute normalized coordinates for each of the 4 research phases.
  const nodes = Array.from({ length: N }, (_, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    // Salience score: ~38% survive pruning and compress into KV cache banks.
    const salient = ((i * 7 + row * 3) % 11) < 4 || (col >= 2 && col <= 5 && (row === 2 || row === 5));
    const jitterX = (rand() - 0.5) * 0.022;
    const jitterY = (rand() - 0.5) * 0.028;

    // Phase 0: Attend (structured matrix across right-center observatory)
    const p0x = 0.28 + (col / 7) * 0.66 + jitterX;
    const p0y = 0.14 + (row / 7) * 0.72 + jitterY;

    // Phase 1: Prune (salient nodes step forward; pruned nodes sink & fade)
    const p1x = salient ? 0.34 + (col / 7) * 0.58 : p0x + (rand() - 0.5) * 0.08;
    const p1y = salient ? 0.18 + (row / 7) * 0.60 : Math.min(0.95, p0y + 0.14 + rand() * 0.08);

    return {
      i,
      col,
      row,
      salient,
      driftPhase: rand() * Math.PI * 2,
      driftSpeed: 0.45 + rand() * 0.55,
      targets: [
        { x: p0x, y: p0y, r: salient ? 3.0 : 2.1, a: salient ? 0.85 : 0.48, tone: salient ? 2 : 0 },
        { x: p1x, y: p1y, r: salient ? 3.5 : 1.15, a: salient ? 0.96 : 0.12, tone: salient ? 1 : 0 },
        { x: p0x, y: p0y, r: 2.0, a: 0.2, tone: 0 },
        { x: p0x, y: p0y, r: 2.0, a: 0.2, tone: 0 }
      ],
      x: p0x,
      y: p0y,
      vx: 0,
      vy: 0,
      r: salient ? 3.0 : 2.1,
      a: salient ? 0.85 : 0.48,
      tone: salient ? 2 : 0
    };
  });

  // Phase 2: Compress (pack salient nodes tightly into neat 4-column KV cache banks)
  const salientNodes = nodes.filter((n) => n.salient);
  salientNodes.forEach((n, idx) => {
    const bank = Math.floor(idx / 6);
    const slot = idx % 6;
    n.targets[2] = {
      x: 0.52 + bank * 0.085,
      y: 0.24 + slot * 0.088,
      r: 3.1,
      a: 0.95,
      tone: bank % 2 === 0 ? 1 : 2
    };
  });
  nodes.filter((n) => !n.salient).forEach((n, idx) => {
    n.targets[2] = {
      x: 0.24 + (idx % 6) * 0.042,
      y: 0.22 + Math.floor(idx / 6) * 0.10,
      r: 1.0,
      a: 0.09,
      tone: 0
    };
  });

  // Phase 3: Speculate (branching draft tree with accepted gold spine + cool speculative branches)
  const treeEdges = [];
  const treeCoords = [];
  // Main accepted spine (10 steps)
  for (let s = 0; s < 10; s++) {
    treeCoords.push({
      x: 0.22 + s * 0.072,
      y: 0.48 + Math.sin(s * 0.52) * 0.045,
      r: 3.3,
      a: 0.96,
      tone: 1,
      depth: s
    });
    if (s > 0) treeEdges.push([s - 1, s, true]);
  }
  // Upper & lower speculative draft branches
  let cursor = 10;
  for (let root = 2; root < 9 && cursor < N; root++) {
    const dirList = [-1, 1];
    for (const dir of dirList) {
      if (cursor >= N) break;
      const rootPt = treeCoords[root];
      const len = 3 + (root % 2);
      let prev = root;
      for (let step = 1; step <= len && cursor < N; step++) {
        const bx = rootPt.x + step * 0.056;
        const by = rootPt.y + dir * (0.068 * step + (step > 1 ? 0.018 * dir * step : 0));
        const kept = step === 1 && root % 2 === 0;
        treeCoords.push({
          x: Math.min(0.94, bx),
          y: Math.max(0.12, Math.min(0.86, by)),
          r: kept ? 2.6 : 1.9,
          a: kept ? 0.8 : 0.42,
          tone: 2,
          depth: root + step
        });
        treeEdges.push([prev, cursor, false]);
        prev = cursor;
        cursor++;
      }
    }
  }
  while (treeCoords.length < N) {
    const idx = treeCoords.length;
    treeCoords.push({
      x: 0.2 + ((idx * 17) % 72) / 100,
      y: 0.16 + ((idx * 29) % 68) / 100,
      r: 1.1,
      a: 0.12,
      tone: 0,
      depth: 12
    });
  }
  nodes.forEach((n, idx) => {
    n.targets[3] = treeCoords[idx];
  });

  // Precompute calm attention links for Phase 0 & Phase 1
  const attendEdges = [];
  for (let i = 0; i < N; i++) {
    const a = nodes[i];
    if (a.col < 7) attendEdges.push([i, i + 1]);
    if (a.row < 7) attendEdges.push([i, i + 8]);
    if (a.salient && i + 9 < N && nodes[i + 9].salient) attendEdges.push([i, i + 9]);
  }

  // Occasional delicate orbital light streaks across the upper dark sky
  const streaks = Array.from({ length: 3 }, (_, idx) => ({
    active: false,
    nextAt: performance.now() + 1400 + idx * 2900,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1
  }));

  const setPhase = (next, manual = false) => {
    phase = ((next % 4) + 4) % 4;
    phaseStart = performance.now();
    phaseButtons.forEach((btn, idx) => {
      const active = idx === phase;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      if (phaseBars[idx]) {
        phaseBars[idx].style.transform = active ? 'scaleX(0.02)' : 'scaleX(0)';
      }
    });
    if (phaseTelemetryEl) {
      phaseTelemetryEl.textContent = phaseTelemetryLabels[phase] || '';
      if (hasGsap && !reducedMotion) {
        window.gsap.fromTo(
          phaseTelemetryEl,
          { opacity: 0.2, y: 4 },
          { opacity: 0.9, y: 0, duration: 0.34, ease: 'expo.out', clearProps: 'transform' }
        );
      }
    }
    if (!reducedMotion && width > 0) {
      const cx = phase === 2 ? width * 0.65 : (phase === 3 ? width * 0.52 : width * 0.62);
      const cy = height * 0.48;
      ripples.push({
        x: cx,
        y: cy,
        r: 14,
        maxR: Math.min(width, height) * 0.36,
        alpha: manual ? 0.34 : 0.2,
        warm: phase === 1 || phase === 3
      });
    }
    if (reducedMotion || manual) drawFrame(performance.now(), reducedMotion);
  };

  phaseButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPhase(parseInt(btn.dataset.phaseIndex || '0', 10), true);
    });
  });

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(360, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reducedMotion) drawFrame(performance.now(), true);
  };

  window.addEventListener('resize', resize, { passive: true });
  const heroSection = canvas.closest('.hero');
  if (heroSection) {
    heroSection.addEventListener('pointerenter', () => { pointer.inside = true; });
    heroSection.addEventListener('pointerleave', () => { pointer.inside = false; });
  }
  window.addEventListener('pointermove', (e) => {
    pointer.tx = e.clientX / Math.max(1, window.innerWidth);
    pointer.ty = e.clientY / Math.max(1, window.innerHeight);
    if (heroSection) {
      const rect = canvas.getBoundingClientRect();
      pointer.cx = e.clientX - rect.left;
      pointer.cy = e.clientY - rect.top;
    }
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.05 }).observe(canvas);
  }

  const toneRGB = (tone) => {
    if (tone > 1.5) return [124, 183, 232]; // cool glacier blue
    if (tone > 0.5) return [223, 176, 122]; // warm brass amber
    return [186, 198, 218];                 // crisp slate ivory
  };

  const drawFrame = (now, snap = false) => {
    const t = now * 0.001;
    const elapsed = now - phaseStart;
    if (!snap && elapsed > PHASE_MS) {
      setPhase(phase + 1, false);
    }
    if (!snap && phaseBars[phase]) {
      const pct = Math.min(1, Math.max(0.02, elapsed / PHASE_MS));
      phaseBars[phase].style.transform = `scaleX(${pct.toFixed(4)})`;
    }

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    const px = (pointer.x - 0.5) * 18;
    const py = (pointer.y - 0.5) * 12;

    ctx.clearRect(0, 0, width, height);

    // Subtle observatory atmospheric glow behind the right token field
    const glowCool = ctx.createRadialGradient(
      width * 0.72 + px * 0.6, height * 0.36 + py * 0.6, 10,
      width * 0.72, height * 0.42, Math.max(width, height) * 0.56
    );
    glowCool.addColorStop(0, 'rgba(64, 112, 168, 0.22)');
    glowCool.addColorStop(0.5, 'rgba(30, 52, 86, 0.09)');
    glowCool.addColorStop(1, 'rgba(7, 10, 16, 0)');
    ctx.fillStyle = glowCool;
    ctx.fillRect(0, 0, width, height);

    const glowWarm = ctx.createRadialGradient(
      width * 0.66 - px * 0.3, height * 0.54 - py * 0.3, 8,
      width * 0.66, height * 0.54, Math.max(width, height) * 0.38
    );
    glowWarm.addColorStop(0, 'rgba(223, 176, 122, 0.11)');
    glowWarm.addColorStop(1, 'rgba(7, 10, 16, 0)');
    ctx.fillStyle = glowWarm;
    ctx.fillRect(0, 0, width, height);

    // Subtle precision coordinate grid in the far background
    ctx.strokeStyle = 'rgba(224, 234, 248, 0.036)';
    ctx.lineWidth = 1;
    const step = 64;
    ctx.beginPath();
    for (let gx = (width % step) * 0.5; gx < width; gx += step) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
    }
    for (let gy = (height % step) * 0.5; gy < height; gy += step) {
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
    }
    ctx.stroke();

    // Damped spring integration toward active phase targets (physical settle)
    const stiffness = 0.036;
    const damping = 0.78;
    const scalarEase = snap ? 1 : 0.08;
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      const tgt = n.targets[phase];
      if (snap) {
        n.x = tgt.x;
        n.y = tgt.y;
        n.vx = 0;
        n.vy = 0;
      } else {
        n.vx = (n.vx + (tgt.x - n.x) * stiffness) * damping;
        n.vy = (n.vy + (tgt.y - n.y) * stiffness) * damping;
        n.x += n.vx;
        n.y += n.vy;
      }
      n.r += (tgt.r - n.r) * scalarEase;
      n.a += (tgt.a - n.a) * scalarEase;
      n.tone += (tgt.tone - n.tone) * scalarEase;
    }

    const posX = (n) => n.x * width + px * (0.4 + (n.i % 5) * 0.14) + (snap ? 0 : Math.cos(t * n.driftSpeed + n.driftPhase) * 3.2);
    const posY = (n) => n.y * height + py * (0.4 + (n.i % 4) * 0.14) + (snap ? 0 : Math.sin(t * n.driftSpeed + n.driftPhase) * 3.2);

    // Phase-switch impact rings (restrained observatory pulse)
    if (!snap && ripples.length) {
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k];
        rp.r += (rp.maxR - rp.r) * 0.085 + 1.4;
        rp.alpha *= 0.92;
        if (rp.alpha < 0.008) {
          ripples.splice(k, 1);
          continue;
        }
        ctx.strokeStyle = rp.warm
          ? `rgba(223, 176, 122, ${rp.alpha.toFixed(3)})`
          : `rgba(124, 183, 232, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Phase-specific structural edges
    if (phase === 0 || phase === 1) {
      for (let e = 0; e < attendEdges.length; e++) {
        const [ia, ib] = attendEdges[e];
        const a = nodes[ia];
        const b = nodes[ib];
        const bothSalient = a.salient && b.salient;
        const alpha = Math.min(a.a, b.a) * (phase === 1 ? (bothSalient ? 0.5 : 0.18) : (bothSalient ? 0.36 : 0.22));
        if (alpha < 0.025) continue;
        const ax = posX(a);
        const ay = posY(a);
        const bx = posX(b);
        const by = posY(b);
        ctx.strokeStyle = phase === 1 && bothSalient
          ? `rgba(223, 176, 122, ${alpha.toFixed(3)})`
          : (bothSalient ? `rgba(124, 183, 232, ${alpha.toFixed(3)})` : `rgba(148, 174, 210, ${alpha.toFixed(3)})`);
        ctx.lineWidth = bothSalient ? 1.25 : 0.8;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Subtle traveling attention packet along salient links
        if (!snap && bothSalient && e % 3 === 0) {
          const u = (t * 0.38 + e * 0.17) % 1;
          const sx = ax + (bx - ax) * u;
          const sy = ay + (by - ay) * u;
          ctx.fillStyle = phase === 1 ? 'rgba(223, 176, 122, 0.85)' : 'rgba(124, 183, 232, 0.82)';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (phase === 2) {
      // Draw subtle KV cache memory bank outlines around compressed columns
      const banks = 4;
      for (let b = 0; b < banks; b++) {
        const bx = (0.52 + b * 0.085) * width + px * 0.55 - 16;
        const by = 0.20 * height + py * 0.55;
        const bw = 32;
        const bh = 0.56 * height;
        ctx.strokeStyle = b % 2 === 0 ? 'rgba(223, 176, 122, 0.22)' : 'rgba(124, 183, 232, 0.22)';
        ctx.fillStyle = b % 2 === 0 ? 'rgba(223, 176, 122, 0.035)' : 'rgba(124, 183, 232, 0.035)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.fill();
        ctx.stroke();
      }
    } else if (phase === 3) {
      // Speculative tree edges + sweeping verification wave
      const wave = ((now - phaseStart) % 3400) / 3400;
      const waveX = (0.18 + wave * 0.8) * width;
      for (let e = 0; e < treeEdges.length; e++) {
        const [ia, ib, accepted] = treeEdges[e];
        const a = nodes[ia];
        const b = nodes[ib];
        const ax = posX(a);
        const ay = posY(a);
        const bx = posX(b);
        const by = posY(b);
        const verified = bx <= waveX;
        ctx.strokeStyle = accepted
          ? (verified ? 'rgba(223, 176, 122, 0.72)' : 'rgba(223, 176, 122, 0.34)')
          : (verified ? 'rgba(124, 183, 232, 0.14)' : 'rgba(124, 183, 232, 0.42)');
        ctx.lineWidth = accepted ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      // Subtle vertical verification scanline
      if (!snap) {
        const grad = ctx.createLinearGradient(waveX - 36, 0, waveX + 8, 0);
        grad.addColorStop(0, 'rgba(124, 183, 232, 0)');
        grad.addColorStop(0.85, 'rgba(124, 183, 232, 0.12)');
        grad.addColorStop(1, 'rgba(223, 176, 122, 0.25)');
        ctx.fillStyle = grad;
        ctx.fillRect(waveX - 36, height * 0.1, 44, height * 0.8);
      }
    }

    // Render token nodes + velocity trails during fast morphs + cursor attention chords
    const canInteract = !snap && finePointer && pointer.inside;
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      let x = posX(n);
      let y = posY(n);
      const [r, g, b] = toneRGB(n.tone);
      const pulse = snap ? 1 : 0.9 + 0.1 * Math.sin(t * 2.1 + n.driftPhase);
      const alpha = Math.min(1, n.a * pulse);

      // Interactive cursor attention chords on nearby active tokens
      if (canInteract && alpha > 0.35) {
        const dx = pointer.cx - x;
        const dy = pointer.cy - y;
        const dist = Math.hypot(dx, dy);
        if (dist < 155 && dist > 6) {
          const pull = (1 - dist / 155);
          x += (dx / dist) * pull * 8;
          y += (dy / dist) * pull * 8;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(pull * 0.28).toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(pointer.cx, pointer.cy);
          ctx.stroke();
        }
      }

      // Subtle velocity trail only while morphing between phases
      if (!snap && alpha > 0.4) {
        const speed = Math.hypot(n.vx * width, n.vy * height);
        if (speed > 1.8) {
          const tx = x - n.vx * width * 3.4;
          const ty = y - n.vy * height * 3.4;
          const tGrad = ctx.createLinearGradient(tx, ty, x, y);
          tGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
          tGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${(Math.min(0.45, alpha * 0.45)).toFixed(3)})`);
          ctx.strokeStyle = tGrad;
          ctx.lineWidth = Math.max(1, n.r * 0.7);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      }

      if (n.r > 2.4 && alpha > 0.5) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.18).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, n.r * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle luminous signal streaks gliding through the dark field
    if (!snap) {
      streaks.forEach((s) => {
        if (!s.active && now >= s.nextAt) {
          s.active = true;
          s.x = width * (0.18 + Math.random() * 0.52);
          s.y = height * (0.04 + Math.random() * 0.34);
          const speed = 7.5 + Math.random() * 4.5;
          const angle = 0.36 + Math.random() * 0.18;
          s.vx = Math.cos(angle) * speed;
          s.vy = Math.sin(angle) * speed;
          s.life = 0;
          s.maxLife = 42 + Math.random() * 24;
        }
        if (!s.active) return;
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        const p = s.life / s.maxLife;
        const fade = Math.sin(p * Math.PI);
        const tail = 86;
        const tx = s.x - s.vx * (tail / 9);
        const ty = s.y - s.vy * (tail / 9);
        const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
        grad.addColorStop(0, 'rgba(223, 176, 122, 0)');
        grad.addColorStop(0.7, `rgba(124, 183, 232, ${(0.22 * fade).toFixed(3)})`);
        grad.addColorStop(1, `rgba(240, 236, 228, ${(0.72 * fade).toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        if (s.life >= s.maxLife || s.x > width + 100 || s.y > height + 100) {
          s.active = false;
          s.nextAt = now + 2600 + Math.random() * 3800;
        }
      });
    }
  };

  resize();
  if (reducedMotion) {
    drawFrame(performance.now(), true);
  } else {
    const loop = (now) => {
      if (inView) drawFrame(now, false);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
