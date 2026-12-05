(() => {
  const D = window.XENON || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isPh = v => /^\[.*\]$/.test(v || '');
  const GROUP = { reel: 'UGC-style video', product: 'Product video', image: 'Product image', static: 'Ad creative' };

  /* ---------- Placeholders from data.js ---------- */
  const c = D.contact || {};
  $$('[data-fill]').forEach(el => { if (c[el.dataset.fill]) el.textContent = c[el.dataset.fill]; });
  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Split headings into words ---------- */
  $$('.split').forEach(h => {
    let i = 0;
    const wrap = node => {
      const w = document.createElement('span'); w.className = 'w';
      const inner = document.createElement('span'); inner.style.setProperty('--i', i++);
      inner.appendChild(node); w.appendChild(inner); return w;
    };
    [...h.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(' ') : wrap(document.createTextNode(part)));
        });
        h.replaceChild(frag, n);
      } else {
        const ph = document.createComment('');
        h.replaceChild(ph, n); h.replaceChild(wrap(n), ph);
      }
    });
  });

  /* ---------- Ad-type screen (used in gallery + modal) ---------- */
  const adScreen = (it, big) => {
    const sq = it.group === 'static' || it.group === 'image';
    return `<div class="ad-frame ${sq ? 'sq ' : ''}${it.image ? 'has-img' : 'tone-' + esc(it.tone || 'blue')}">
      ${it.image ? `<img src="${esc(it.image)}" alt="${esc(it.name)} example" loading="lazy" onerror="this.parentNode.classList.remove('has-img');this.parentNode.classList.add('tone-${esc(it.tone || 'blue')}');this.remove()">` : ''}
      ${it.isConcept ? '<span class="concept">CONCEPT</span>' : ''}
      ${big ? '' : '<span class="ad-open" aria-hidden="true">+</span>'}
      ${it.hook ? (it.group === 'static' ? `<p class="headline${it.headlineLight ? ' light' : ''}">${esc(it.hook)}</p>` : `<p class="cap">${esc(it.hook)}</p>`) : ''}${!it.image && !it.hook ? `<div class="shot" aria-hidden="true"><i></i></div>` : ''}
    </div>`;
  };

  /* ---------- Gallery ---------- */
  const types = D.adTypes || [];
  const gallery = $('#gallery');
  if (gallery) {
    gallery.innerHTML = types.map((it, i) => `
      <div class="ad reveal" data-group="${esc(it.group)}" style="--d:${i % 4}">
        <button type="button" class="ad-btn" data-i="${i}" aria-haspopup="dialog" aria-label="${esc(it.name)}: see how it's built">
          ${adScreen(it)}
          <div class="ad-info">
            <h3>${esc(it.name)}</h3>
            <p>${esc(it.bestFor)}</p>
            <div class="ad-tags"><span>${esc(it.format)}</span><span>${esc(it.length)}</span></div>
          </div>
        </button>
      </div>`).join('');
  }

  // filter with a 3D flip-out / flip-in
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.setAttribute('aria-pressed', b === btn));
    const f = btn.dataset.filter;
    const cards = $$('.ad', gallery);
    const show = el => f === 'all' || el.dataset.group === f;
    if (reduce) { cards.forEach(el => el.classList.toggle('hide', !show(el))); return; }
    cards.forEach(el => { if (!el.classList.contains('hide')) el.classList.add('leaving'); });
    setTimeout(() => {
      cards.forEach(el => {
        el.classList.remove('leaving');
        el.classList.toggle('hide', !show(el));
        if (show(el)) { el.classList.add('entering', 'in'); }
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cards.filter(show).forEach((el, k) => setTimeout(() => el.classList.remove('entering'), k * 70));
      }));
    }, 280);
  }));

  /* ---------- Modal ---------- */
  const modal = $('#modal');
  let cur = 0;
  const openType = i => {
    cur = (i + types.length) % types.length;
    const it = types[cur];
    $('#mMedia').innerHTML = adScreen(it, true);
    $('#mGroup').textContent = GROUP[it.group] || '';
    $('#mTitle').textContent = it.name;
    $('#mMeta').textContent = `${it.format} · ${it.length}`;
    $('#mBest').textContent = `Works well for: ${it.bestFor}`;
    const labels = it.labels || ['Hook', 'Problem', 'Solution & proof', 'CTA'];
    $('#mBeats').innerHTML = (it.beats || []).map((b, k) =>
      `<li style="--i:${k}"><b>${esc(labels[k])}</b><span>${k === 0 && it.hook ? `“${esc(it.hook)}” ` : ''}${esc(b)}</span></li>`).join('');
  };
  if (gallery && modal) {
    gallery.addEventListener('click', e => {
      const b = e.target.closest('.ad-btn'); if (!b) return;
      openType(+b.dataset.i);
      if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
    });
    $('#mClose').addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
    $('#mPrev').addEventListener('click', () => openType(cur - 1));
    $('#mNext').addEventListener('click', () => openType(cur + 1));
    modal.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') openType(cur + 1);
      if (e.key === 'ArrowLeft') openType(cur - 1);
    });
  }

  /* ---------- Formats switcher ---------- */
  const FMT = {
    '9/16': ['Vertical video', 'Instagram Reels and Stories, TikTok, YouTube Shorts.', '1080 × 1920'],
    '4/5': ['Portrait feed', 'Instagram and Facebook feeds, where it fills the most screen.', '1080 × 1350'],
    '1/1': ['Square', 'Feeds, marketplace listings and carousels.', '1080 × 1080']
  };
  const frame = $('#fmtFrame');
  $$('.seg-btn').forEach(btn => btn.addEventListener('click', () => {
    $$('.seg-btn').forEach(b => b.setAttribute('aria-pressed', b === btn));
    const [n, w, dims] = FMT[btn.dataset.ratio];
    frame.style.setProperty('--fw', btn.dataset.w);
    frame.style.setProperty('--fh', btn.dataset.h);
    $('#fmtLabel').textContent = btn.textContent;
    $('#fmtDims').textContent = dims;
    $('#fmtName').textContent = n;
    $('#fmtWhere').textContent = w;
  }));

  /* ---------- Hook lab ---------- */
  const hooks = D.hooks || {};
  const catsEl = $('#cats'), listEl = $('#hookList'), textEl = $('#hookText'), typeEl = $('#hookType'), screen = $('#hookScreen'), hookBar = $('#hookBar');
  const tones = ['rose', 'amber', 'teal', 'blue', 'green', 'steel'];
  let cat = Object.keys(hooks)[0], hIdx = 0, typer;
  const typeOut = str => {
    clearInterval(typer);
    if (reduce) { textEl.textContent = str; hookBar.style.width = '100%'; return; }
    let k = 0; textEl.textContent = ''; hookBar.style.transition = 'none'; hookBar.style.width = '0';
    typer = setInterval(() => {
      textEl.textContent = str.slice(0, ++k);
      hookBar.style.width = `${(k / str.length) * 100}%`;
      if (k >= str.length) clearInterval(typer);
    }, 28);
  };
  const pickHook = i => {
    const list = hooks[cat]; hIdx = (i + list.length) % list.length;
    $$('.hook-opt', listEl).forEach((b, k) => b.setAttribute('aria-pressed', k === hIdx));
    typeEl.textContent = list[hIdx][0];
    typeOut(list[hIdx][1]);
  };
  const pickCat = name => {
    cat = name;
    $$('.filter', catsEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === name));
    const ti = Object.keys(hooks).indexOf(name);
    screen.className = `screen tone-${tones[ti % tones.length]}`;
    listEl.innerHTML = hooks[name].map(([t, h], k) =>
      `<button type="button" class="hook-opt" style="--i:${k}" aria-pressed="false"><b>${esc(t)}</b><span>${esc(h)}</span></button>`).join('');
    $$('.hook-opt', listEl).forEach((b, k) => b.addEventListener('click', () => pickHook(k)));
    pickHook(0);
  };
  if (catsEl && cat) {
    catsEl.innerHTML = Object.keys(hooks).map(n => `<button type="button" class="filter" data-cat="${esc(n)}" aria-pressed="false">${esc(n)}</button>`).join('');
    $$('.filter', catsEl).forEach(b => b.addEventListener('click', () => pickCat(b.dataset.cat)));
    $('#shuffle').addEventListener('click', () => pickHook(hIdx + 1));
    pickCat(cat);
  }

  /* ---------- Anatomy timeline ---------- */
  const BEATS = [
    { t: 0, tag: 'Hook', cap: "My blender couldn't handle frozen fruit." },
    { t: 3, tag: 'Problem', cap: 'Every smoothie: chunks of ice and a burnt-out motor.' },
    { t: 10, tag: 'Solution & proof', cap: 'Frozen mango, ten seconds. Look at that texture.' },
    { t: 25, tag: 'CTA', cap: 'Get yours through the link below.' }
  ];
  const scrub = $('#scrub'), fill = $('#trackFill'), timeEl = $('#anatTime'), playBtn = $('#anatPlay'), aCap = $('#anatCap'), aTag = $('#anatBeatTag'), aBar = $('#anatBar');
  const beatBtns = $$('#beatsUi button');
  let t = 0, playing = false, last = 0, curBeat = -1;
  const setT = v => {
    t = Math.max(0, Math.min(30, v));
    scrub.value = t;
    const pct = (t / 30) * 100;
    fill.style.width = `${pct}%`; aBar.style.width = `${pct}%`;
    timeEl.textContent = `${t.toFixed(1)}s / 30s`;
    let b = 0; BEATS.forEach((x, k) => { if (t >= x.t) b = k; });
    if (b !== curBeat) {
      curBeat = b;
      beatBtns.forEach((el, k) => el.classList.toggle('on', k === b));
      aCap.classList.add('swapping');
      setTimeout(() => { aCap.textContent = BEATS[b].cap; aTag.textContent = BEATS[b].tag; aCap.classList.remove('swapping'); }, reduce ? 0 : 180);
    }
  };
  const tick = now => {
    if (!playing) return;
    const dt = (now - last) / 1000; last = now;
    let nt = t + dt * 3; // 30s ad plays in 10s
    if (nt >= 30) nt = 0;
    setT(nt);
    requestAnimationFrame(tick);
  };
  const setPlay = on => {
    playing = on;
    playBtn.setAttribute('aria-pressed', on);
    playBtn.setAttribute('aria-label', on ? 'Pause the timeline' : 'Play the timeline');
    if (on) { last = performance.now(); requestAnimationFrame(tick); }
  };
  if (scrub) {
    playBtn.addEventListener('click', () => setPlay(!playing));
    scrub.addEventListener('input', () => { setPlay(false); setT(+scrub.value); });
    beatBtns.forEach(b => b.addEventListener('click', () => { setPlay(false); setT(+b.dataset.t + 0.01); }));
    setT(0);
    // start playing the first time it scrolls into view
    if (!reduce && 'IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { setPlay(true); o.disconnect(); } }, { threshold: .5 });
      o.observe($('.anat'));
    }
  }

  /* ---------- Contact links + brief builder ---------- */
  const links = $('#contactLinks');
  if (links) {
    const digits = (c.whatsapp || '').replace(/\D/g, '');
    const handle = (c.instagram || '').replace(/^\[?@?|\]$/g, '');
    const items = [
      { k: 'Email', v: c.email, href: isPh(c.email) ? '#contact' : `mailto:${c.email}`, icon: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>' },
      { k: 'WhatsApp', v: c.whatsappLabel || c.whatsapp, href: isPh(c.whatsapp) ? '#contact' : `https://wa.me/${digits}`, icon: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.6l1-1.3 2 .9c-.2 1.2-1.2 2-2.4 1.9C10.6 15.3 8.4 13 8 9.7c-.1-1.2.7-2.2 1.9-2.4l.9 2z"/>' },
      { k: 'Instagram', v: c.instagram, href: isPh(c.instagram) ? '#contact' : `https://instagram.com/${handle}`, icon: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1"/>' }
    ];
    links.innerHTML = items.map(x => {
      const ext = x.href.startsWith('http');
      return `<a class="c-link" href="${esc(x.href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>
        <span class="ci"><svg viewBox="0 0 24 24" aria-hidden="true">${x.icon}</svg></span>
        <span><small>${x.k}</small><span>${esc(x.v)}</span></span></a>`;
    }).join('');
  }
  const brief = $('#brief');
  if (brief) brief.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(brief);
    let ok = true;
    [['brand', 'errBrand'], ['product', 'errProduct']].forEach(([n]) => {
      const f = brief.elements[n].closest('.field');
      const bad = !String(fd.get(n) || '').trim();
      f.classList.toggle('bad', bad);
      brief.elements[n].setAttribute('aria-invalid', bad);
      if (bad && ok) { brief.elements[n].focus(); ok = false; }
    });
    if (!ok) return;
    const body = [
      `Brand: ${fd.get('brand')}`,
      `Product: ${fd.get('product')}`,
      `Platforms: ${fd.getAll('platform').join(', ') || 'Not sure yet'}`,
      `Needs: ${fd.getAll('need').join(', ') || 'Not sure yet'}`
    ].join('\n');
    const to = isPh(c.email) ? '' : c.email;
    const subj = 'Brief: ' + fd.get('brand');
    const enc = encodeURIComponent;
    const wa = String(c.whatsapp || '').replace(/\D/g, '');
    const opts = $('#briefSend');
    $('#bsGmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${enc(subj)}&body=${enc(body)}`;
    $('#bsMail').href = `mailto:${to}?subject=${enc(subj)}&body=${enc(body)}`;
    const waBtn = $('#bsWa');
    if (wa) waBtn.href = `https://wa.me/${wa}?text=${enc('Hi Xenon, here is my brief:\n' + body)}`; else waBtn.hidden = true;
    $('#bsCopy').onclick = async () => {
      const txt = `To: ${to}\nSubject: ${subj}\n\n${body}`;
      try { await navigator.clipboard.writeText(txt); } catch (_) {
        const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
      }
      $('#bsNote').textContent = `Copied. Paste it into an email to ${to}.`;
    };
    $('#bsNote').textContent = '';
    opts.hidden = false;
    opts.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    $('#bsGmail').focus({ preventScroll: true });
  });
  $$('#brief input[type="text"]').forEach(inp => inp.addEventListener('input', () => {
    inp.closest('.field').classList.remove('bad'); inp.removeAttribute('aria-invalid');
  }));
  $$('#brief .err').forEach(el => {
    const inp = el.closest('.field').querySelector('input');
    inp.setAttribute('aria-describedby', el.id);
  });

  /* ---------- Story: pinned scroll intro ---------- */
  const story = $('#story');
  if (story) {
    const N = 5, dots = $$('.story-dots i', story), stNum = $('#stNum'), spCount = $('#spCount');
    let last = -1, lastN = 0, ticking = false;
    const update = () => {
      ticking = false;
      const r = story.getBoundingClientRect();
      const total = story.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
      const x = p * N;
      const scene = Math.min(N - 1, Math.floor(x));
      if (scene !== last) {
        story.dataset.scene = scene; last = scene;
        dots.forEach((d, i) => d.classList.toggle('on', i === scene));
      }
      if (scene === 2) {
        const n = Math.max(1, 3 - Math.floor((x - 2) * 3));
        if (n !== lastN) { stNum.textContent = n; spCount.textContent = n; lastN = n; }
      }
    };
    story.dataset.scene = 0;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
    requestAnimationFrame(() => story.classList.add('ready'));
  }

  /* ---------- Scroll: progress bar, nav, scroll spy, process line ---------- */
  const nav = $('.nav'), prog = $('#progress'), stepsFill = $('#stepsFill'), stepsEl = $('#steps');
  const spyLinks = $$('[data-spy]');
  const steps = $$('.step');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    nav.classList.toggle('scrolled', scrollY > 10);
    let active = '';
    let best = -Infinity;
    spyLinks.forEach(a => { const s = document.getElementById(a.dataset.spy); if (!s) return; const r = s.getBoundingClientRect(); if (r.top < innerHeight * .4 && r.bottom > innerHeight * .4 && r.top > best) { best = r.top; active = a.dataset.spy; } });
    spyLinks.forEach(a => a.classList.toggle('active', a.dataset.spy === active));
    if (stepsEl) {
      const r = stepsEl.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * .75 - r.top) / (r.height + innerHeight * .25)));
      if (stepsFill) stepsFill.style.transform = `scaleX(${p})`;
      steps.forEach((s, k) => s.classList.toggle('lit', p >= (k / (steps.length - 1 || 1)) - 0.02 && p > 0));
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('.reveal');
  const settle = el => {
    if (el.classList.contains('card')) {
      const d = parseFloat(getComputedStyle(el).transitionDelay) || 0;
      setTimeout(() => el.classList.remove('reveal'), reduce ? 0 : 950 + d * 1000);
    }
  };
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => { el.classList.add('in'); settle(el); });
  } else {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target); settle(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revealEls.forEach(el => io.observe(el));
  }
  $$('.card').forEach(card => { if (!card.classList.contains('reveal')) card.classList.add('in'); });

  /* ---------- Pointer effects (mouse only) ---------- */
  if (finePointer) {
    // 3D tilt on cards and ad frames
    const tiltOn = (el, target, max) => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        target.style.setProperty('--ry', `${(x - .5) * max}deg`);
        target.style.setProperty('--rx', `${(.5 - y) * max * .75}deg`);
        target.style.setProperty('--mx', `${x * 100}%`);
        target.style.setProperty('--my', `${y * 100}%`);
      });
      el.addEventListener('pointerleave', () => { target.style.setProperty('--rx', '0deg'); target.style.setProperty('--ry', '0deg'); });
    };
    $$('.tilt').forEach(el => tiltOn(el, el, 16));
    $$('.ad-btn').forEach(el => tiltOn(el, el.querySelector('.ad-frame'), 22));

    if (!reduce) {
      // magnetic buttons
      $$('.magnet').forEach(b => {
        b.addEventListener('pointermove', e => {
          const r = b.getBoundingClientRect();
          b.style.setProperty('--mx', `${(e.clientX - r.left - r.width / 2) * .25}px`);
          b.style.setProperty('--my', `${(e.clientY - r.top - r.height / 2) * .35}px`);
        });
        b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
      });
      // soft glow that follows the cursor
      const g = $('#cursorGlow');
      let gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy;
      addEventListener('pointermove', e => { gx = e.clientX; gy = e.clientY; g.classList.add('on'); }, { passive: true });
      document.addEventListener('pointerleave', () => g.classList.remove('on'));
      (function follow() { cx += (gx - cx) * .12; cy += (gy - cy) * .12; g.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(follow); })();
    }
  }

  /* ---------- Hero: scene follows the mouse ---------- */
  const rig = $('#rig'), hero = $('#hero');
  if (rig && finePointer && !reduce) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 36;
      ty = ((e.clientY - r.top) / r.height - .5) * -24;
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    (function loop() {
      cx += (tx - cx) * .07; cy += (ty - cy) * .07;
      rig.style.setProperty('--ry', `${cx.toFixed(2)}deg`);
      rig.style.setProperty('--rx', `${cy.toFixed(2)}deg`);
      requestAnimationFrame(loop);
    })();
  }

  if (!reduce) {
    /* electrons orbit the ellipse */
    const dots = ['A', 'B'].map(k => [$('#dot' + k), $('#dot' + k + 'g')]);
    const RX = 44, RY = 15, rot = -38 * Math.PI / 180, start = performance.now();
    const pos = a => { const x = RX * Math.cos(a), y = RY * Math.sin(a); return [50 + x * Math.cos(rot) - y * Math.sin(rot), 50 + x * Math.sin(rot) + y * Math.cos(rot)]; };
    (function spin(now) {
      const a = ((now || start) - start) / 1000 * 0.9;
      [[a, 0], [a + Math.PI, 1]].forEach(([ang, i]) => { const [x, y] = pos(ang); dots[i].forEach(el => { el.setAttribute('cx', x.toFixed(2)); el.setAttribute('cy', y.toFixed(2)); }); });
      requestAnimationFrame(spin);
    })();

    /* headline word swap */
    const swap = $('#heroSwap'), words = ['videos', 'reels', 'ads', 'demos'];
    let wi = 0;
    setInterval(() => {
      swap.classList.add('out');
      setTimeout(() => {
        wi = (wi + 1) % words.length;
        swap.querySelector('em').textContent = words[wi];
        swap.classList.remove('out'); swap.classList.add('pre');
        requestAnimationFrame(() => requestAnimationFrame(() => swap.classList.remove('pre')));
      }, 450);
    }, 2800);

    /* hero phones cycle through ad hooks */
    const heroScreens = $$('.hero [data-cycle]');
    let hi = 0;
    setInterval(() => {
      hi++;
      heroScreens.forEach((s, k) => {
        const vids = types.filter(x => x.hook); const it = vids[(hi * 2 + k) % vids.length]; if (!it) return;
        const cap = s.querySelector('.cap');
        cap.classList.add('swapping');
        setTimeout(() => { cap.textContent = it.hook; s.className = `screen tone-${it.tone}`; cap.classList.remove('swapping'); }, 350);
      });
    }, 5000);

    /* rising particles */
    const pf = $('#particles');
    if (pf) pf.innerHTML = Array.from({ length: 26 }, () =>
      `<i style="left:${Math.random() * 100}%;--s:${(Math.random() * 3 + 1.5).toFixed(1)}px;--t:${(Math.random() * 10 + 9).toFixed(1)}s;--dl:-${(Math.random() * 18).toFixed(1)}s;--dx:${(Math.random() * 80 - 40).toFixed(0)}px"></i>`).join('');
  }
})();
