/*
 * Xenon particle X: the logo made of glowing particles that breaks apart and
 * re-forms into a new shape for each step of the scroll story.
 *   0 logo  ->  1 scrolling feed  ->  2 three-second ring  ->  3 phone with an ad  ->  4 logo
 * Needs three.js (loaded before this file). If WebGL or three.js is missing,
 * the page keeps the plain phone animation instead.
 */
(function () {
  const story = document.getElementById('story');
  if (!story || !window.THREE) return;
  const canvas = document.createElement('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  if (!renderer || !renderer.getContext()) return;

  canvas.className = 'xgl';
  canvas.setAttribute('aria-hidden', 'true');
  story.querySelector('.story-pin').prepend(canvas);
  story.classList.add('gl');

  const small = Math.min(innerWidth, innerHeight) < 700;
  const COUNT = small ? 14000 : 26000;
  const R = Math.random, rr = (a, b) => a + R() * (b - a), TAU = Math.PI * 2;

  /* ---------- shapes ---------- */
  // logo proportions taken from logo.svg (100-unit box, square 35..65)
  const U = 0.9 / 15;
  const RX = 44 * U, RY = 15 * U, SQ = 15 * U, XB = 8.5 * U;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const E1 = rot(RX * Math.cos(-0.65), RY * Math.sin(-0.65), 38 * Math.PI / 180); // electron spots on the rings
  const cats = new Uint8Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = R();
    cats[i] = r < 0.32 ? 0 : r < 0.46 ? 1 : r < 0.52 ? 2 : r < 0.92 ? 3 : 4; // X bars, square edge, square face, rings, electrons
  }

  const logo = (i, s) => {
    let x, y, z = rr(-0.12, 0.12);
    switch (cats[i]) {
      case 0: { const t = rr(-XB, XB), w = rr(-0.17, 0.17); const d = R() < 0.5 ? 1 : -1; x = t + w * 0.707; y = d * t - d * w * 0.707; break; }
      case 1: { const p = R() * 4, q = (p % 1) * 2 - 1; const side = Math.floor(p); x = side === 0 ? q * SQ : side === 1 ? SQ : side === 2 ? -q * SQ : -SQ; y = side === 0 ? SQ : side === 1 ? q * SQ : side === 2 ? -SQ : -q * SQ; x += rr(-0.025, 0.025); y += rr(-0.025, 0.025); break; }
      case 2: { x = rr(-SQ, SQ); y = rr(-SQ, SQ); z = rr(-0.2, -0.1); break; }
      case 3: { const a = R() * TAU, k = rr(-0.035, 0.035); const p = rot((RX + k) * Math.cos(a), (RY + k) * Math.sin(a), (R() < 0.5 ? 38 : -38) * Math.PI / 180); x = p[0]; y = p[1]; z = rr(-0.05, 0.05) + Math.sin(a) * 0.35; break; }
      default: { const g = () => (R() + R() + R() - 1.5) * 0.16; const sgn = R() < 0.5 ? 1 : -1; x = sgn * E1[0] + g(); y = sgn * E1[1] + g(); z = g(); }
    }
    return [x * s, y * s, z * s];
  };

  const rectEdge = (w, h) => {
    const per = 2 * (w + h), d = R() * per;
    if (d < w) return [d - w / 2, h / 2];
    if (d < w + h) return [w / 2, h / 2 - (d - w)];
    if (d < 2 * w + h) return [w / 2 - (d - w - h), -h / 2];
    return [-w / 2, -h / 2 + (d - 2 * w - h)];
  };

  const feed = () => { // a column of ad cards (it scrolls upward in the shader)
    const card = Math.floor(R() * 5), cy = -4.8 + card * 2.4;
    let x, y;
    if (R() < 0.62) { [x, y] = rectEdge(1.7, 2.05); } else { x = rr(-0.85, 0.85); y = rr(-1.02, 1.02); }
    return [x + rr(-0.02, 0.02), y + cy, rr(-0.08, 0.08)];
  };

  const ring = () => {
    const r = R();
    if (r < 0.78) { const a = R() * TAU, k = 2.0 + rr(-0.07, 0.07); return [Math.cos(a) * k, Math.sin(a) * k, rr(-0.06, 0.06)]; }
    const a = R() * TAU, k = Math.sqrt(R()) * 1.6; return [Math.cos(a) * k, Math.sin(a) * k, rr(-0.5, 0.5)];
  };

  const phone = () => {
    const r = R(), W = 1.85, H = 3.8;
    let x, y;
    if (r < 0.42) { [x, y] = rectEdge(W, H); }
    else if (r < 0.56) { [x, y] = rectEdge(W - 0.26, H - 0.26); }
    else if (r < 0.74) { x = rr(-0.7, 0.7); y = rr(-1.25, -0.75); }          // caption bubble
    else if (r < 0.79) { x = rr(-0.3, 0.3); y = H / 2 - 0.25 + rr(-0.03, 0.03); } // top bar
    else { x = rr(-W / 2 + 0.15, W / 2 - 0.15); y = rr(-H / 2 + 0.15, H / 2 - 0.15); }
    return [x, y, rr(-0.07, 0.07)];
  };

  const shapes = [i => logo(i, 1), feed, ring, phone, i => logo(i, 1.12)];
  const geo = new THREE.BufferGeometry();
  shapes.forEach((fn, k) => {
    const arr = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) { const p = fn(i); arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2]; }
    geo.setAttribute(k === 0 ? 'position' : 'p' + k, new THREE.BufferAttribute(arr, 3));
  });
  const rnd = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3);
  const palette = {
    0: [1, 1, 1], 1: [0.62, 0.66, 0.78], 2: [0.25, 0.3, 0.45], 3: [0.78, 0.84, 1], 4: [0.12, 0.42, 1]
  };
  for (let i = 0; i < COUNT; i++) {
    rnd[i * 3] = R(); rnd[i * 3 + 1] = R(); rnd[i * 3 + 2] = R();
    let c = palette[cats[i]];
    if (cats[i] === 3 && R() < 0.35) c = [0.43, 0.63, 1];
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  const catF = new Float32Array(COUNT); for (let i = 0; i < COUNT; i++) catF[i] = cats[i];
  geo.setAttribute('cat', new THREE.BufferAttribute(catF, 1));
  geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 3));
  geo.setAttribute('col', new THREE.BufferAttribute(col, 3));

  const uniforms = {
    uP: { value: 0 }, uTime: { value: 0 }, uPix: { value: 1 }, uSize: { value: small ? 22 : 19 }, uMouse: { value: new THREE.Vector2(9, 9) }, uRepel: { value: 0 }, uAspect: { value: 1 }, uGlowE: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4;
      attribute vec3 rnd; attribute vec3 col;
      uniform float uP; uniform float uTime; uniform float uPix; uniform float uSize;
      uniform vec2 uMouse; uniform float uRepel; uniform float uAspect; uniform float uGlowE;
      attribute float cat;
      varying vec3 vCol; varying float vA;
      vec3 pick(float i) {
        if (i < 0.5) return position;
        if (i < 1.5) return vec3(p1.x, mod(p1.y + uTime * 1.6 + 6.0, 12.0) - 6.0, p1.z);
        if (i < 2.5) return p2;
        if (i < 3.5) return p3;
        return p4;
      }
      void main() {
        float i = floor(uP);
        float f = uP - i;
        vec3 a = pick(i);
        vec3 b = pick(min(i + 1.0, 4.0));
        float e = f * f * (3.0 - 2.0 * f);
        vec3 pos = mix(a, b, e);
        float burst = sin(f * 3.14159);
        vec3 dir = normalize(rnd - 0.5 + 0.0001);
        pos += dir * burst * (1.2 + rnd.z * 2.6);
        pos += 0.025 * vec3(sin(uTime * 1.3 + rnd.x * 40.0), cos(uTime * 1.1 + rnd.y * 40.0), sin(uTime * 0.9 + rnd.z * 40.0));
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        // cursor pushes particles apart
        vec4 cl = projectionMatrix * mv;
        vec2 nd = cl.xy / cl.w;
        vec2 d = nd - uMouse; d.x *= uAspect;
        float dist = length(d);
        float k = smoothstep(0.32, 0.0, dist) * uRepel;
        vec2 sdir = normalize(d + 0.0001); sdir.x /= uAspect;
        mv.xy += sdir * k * (0.9 + rnd.z * 1.6) * (-mv.z / 9.0);
        mv.xyz += (rnd - 0.5) * k * 0.9;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPix * (0.45 + rnd.x * 0.9) / -mv.z;
        vCol = mix(col, vec3(0.43, 0.63, 1.0), max(burst * 0.6, k * 0.8));
        if (cat > 3.5) { vCol = mix(vCol, vec3(0.6, 0.8, 1.0), uGlowE); gl_PointSize *= 1.0 + uGlowE * 0.8; }
        vA = (0.5 + 0.5 * rnd.y) * (1.0 - burst * 0.35);
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vCol, a * a * vA);
      }`
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 9;
  const group = new THREE.Group();
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  group.add(pts);
  scene.add(group);

  let baseX = 0, baseY = 0, baseS = 1;
  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix(); uniforms.uAspect.value = camera.aspect;
    uniforms.uPix.value = h * dpr / 820;
    const visH = 2 * 9 * Math.tan(20 * Math.PI / 180), visW = visH * camera.aspect;
    if (camera.aspect < 0.95) { baseS = Math.min(1, visW * 0.92 / 5.8); baseX = 0; baseY = visH * 0.2; }
    else { baseS = 1; baseX = Math.min(visW * 0.24, 3.2); baseY = 0; }
  };
  resize();
  addEventListener('resize', resize);

  // input
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  const pin = story.querySelector('.story-pin');
  const mouse = new THREE.Vector2(9, 9), mouseT = new THREE.Vector2(9, 9);
  let repelT = 0, lastMove = 0;
  const onMove = (x, y) => {
    const r = pin.getBoundingClientRect();
    tmx = x / innerWidth * 2 - 1; tmy = y / innerHeight * 2 - 1;
    mouseT.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height * 2 - 1));
    if (mouse.x > 5) mouse.copy(mouseT);
    repelT = 1; lastMove = performance.now();
  };
  addEventListener('pointermove', e => onMove(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t) onMove(t.clientX, t.clientY); }, { passive: true });
  pin.addEventListener('pointerleave', () => { repelT = 0; });

  /* ---------- electrons: click to zoom in and learn more ---------- */
  const INFO = [
    { kicker: 'Why the name', title: 'Xenon makes things glow.', body: 'Xenon is a noble gas that lights up when energy runs through it. It is inside camera flashes and cinema projectors. That is our job too: we put energy into your product and make it shine on every screen.', cta: 'See what we make', href: '#work' },
    { kicker: 'Behind the scenes', title: 'One product, endless creators.', body: 'Our AI creators can be any age, style or language. We test which face, voice and hook your customers trust, without casting, travel or a single shoot. When one wins, we make more like it.', cta: 'Get ideas for your product', href: '#contact' }
  ];
  const hits = [document.getElementById('ehitA'), document.getElementById('ehitB')];
  const panel = document.getElementById('epanel');
  const ep = id => document.getElementById(id);
  let zoomed = -1, zoomT = 0, lastFocus = null, openY = 0;
  addEventListener('scroll', () => { if (zoomed >= 0 && Math.abs(scrollY - openY) > 60) closeInfo(); }, { passive: true });
  const openInfo = k => {
    zoomed = k; lastFocus = document.activeElement;
    const it = INFO[k];
    ep('epKicker').textContent = it.kicker; ep('epTitle').textContent = it.title; ep('epBody').textContent = it.body;
    ep('epCta').textContent = it.cta; ep('epCta').href = it.href;
    ep('epNext').textContent = k === 0 ? 'Next electron →' : '← Other electron';
    panel.hidden = false; story.classList.add('zoomed');
    openY = scrollY;
    setTimeout(() => ep('epClose').focus({ preventScroll: true }), 50);
  };
  const closeInfo = () => {
    if (zoomed < 0) return;
    zoomed = -1; panel.hidden = true; story.classList.remove('zoomed');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  hits.forEach((b, k) => b && b.addEventListener('click', () => openInfo(k)));
  ep('epClose').addEventListener('click', closeInfo);
  ep('epNext').addEventListener('click', () => openInfo(zoomed === 0 ? 1 : 0));
  ep('epCta').addEventListener('click', closeInfo);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeInfo(); });
  pin.addEventListener('click', e => { if (zoomed >= 0 && !panel.contains(e.target) && !e.target.closest('.ehit')) closeInfo(); });
  const eLocal = [new THREE.Vector3(E1[0], E1[1], 0), new THREE.Vector3(-E1[0], -E1[1], 0)];
  const eWorld = [new THREE.Vector3(), new THREE.Vector3()];
  const tmpV = new THREE.Vector3();

  // render only while the story is on screen
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(story);

  let cur = 0, running = false, last = performance.now(), t = 0;
  const N = 5;
  const target = () => {
    const r = story.getBoundingClientRect();
    const total = story.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
    const x = Math.min(N - 0.0001, p * N);
    const s = Math.floor(x), fr = x - s;
    // hold each shape, then morph to the next during the last 40% of its step
    return s >= N - 1 ? N - 1 : s + Math.max(0, (fr - 0.6) / 0.4);
  };
  function loop() {
    if (running) return; running = true;
    const frame = now => {
      if (!visible) { running = false; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      cur += (target() - cur) * Math.min(1, dt * 5);
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      const f = cur - Math.floor(cur), burst = Math.sin(f * Math.PI);
      uniforms.uP.value = cur; uniforms.uTime.value = t;
      // cursor scatter: eases in on movement, fades when the cursor rests or leaves
      if (now - lastMove > 900) repelT = 0;
      mouse.lerp(mouseT, Math.min(1, dt * 9));
      uniforms.uMouse.value.copy(mouse);
      uniforms.uRepel.value += ((zoomed >= 0 ? 0 : repelT) - uniforms.uRepel.value) * Math.min(1, dt * 4);

      zoomT += ((zoomed >= 0 ? 1 : 0) - zoomT) * Math.min(1, dt * 3);
      const calm = 1 - zoomT;
      const tall = camera.aspect < 0.95;
      const endK = tall ? Math.min(1, Math.max(0, cur - 3.4) / 0.6) * (1 - zoomT) : 0;
      group.position.set(baseX, baseY + endK * 0.75, 0);
      group.scale.setScalar(baseS * (1 - endK * 0.3));
      group.rotation.y = (Math.sin(t * 0.35) * 0.32 + mx * 0.35) * calm + burst * 0.9;
      group.rotation.x = (Math.sin(t * 0.27) * 0.1 + my * 0.2) * calm;
      group.rotation.z = burst * 0.25;
      group.updateMatrixWorld();

      // electrons only exist in the logo shapes (first and last step)
      const logoK = cur < 0.12 ? 1 : cur > 3.88 ? 1.12 : 0;
      uniforms.uGlowE.value += (((logoK && zoomed < 0) ? 0.5 + 0.5 * Math.sin(t * 3) : zoomed >= 0 ? 1 : 0) - uniforms.uGlowE.value) * Math.min(1, dt * 6);
      const pr = pin.getBoundingClientRect();
      eLocal.forEach((v, k) => {
        eWorld[k].copy(v).multiplyScalar(logoK || 1).applyMatrix4(group.matrixWorld);
        const b = hits[k]; if (!b) return;
        const show = !!logoK && zoomed < 0;
        if (b.hidden === show) { b.hidden = !show; b.tabIndex = show ? 0 : -1; }
        if (show) {
          tmpV.copy(eWorld[k]).project(camera);
          b.style.transform = `translate(${((tmpV.x + 1) / 2 * pr.width).toFixed(1)}px, ${((1 - tmpV.y) / 2 * pr.height).toFixed(1)}px)`;
        }
      });

      // zoom the camera toward the chosen electron
      const ez = zoomed >= 0 ? eWorld[zoomed] : null;
      if (ez) { camera.userData.tx = ez.x; camera.userData.ty = ez.y; }
      const tx = camera.userData.tx || 0, ty = camera.userData.ty || 0;
      const side = camera.aspect < 0.95 ? 0 : -1.1; // look left of the electron so it sits right of the panel
      camera.position.set((tx + side) * zoomT * 0.85, (ty - (camera.aspect < 0.95 ? 0.9 : 0)) * zoomT * 0.85, 9 - 5.2 * zoomT);
      camera.lookAt((tx + side) * zoomT, (ty - (camera.aspect < 0.95 ? 0.9 : 0)) * zoomT, 0);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    };
    last = performance.now();
    requestAnimationFrame(frame);
  }
  loop();
})();
