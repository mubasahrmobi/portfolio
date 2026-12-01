// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Typing effect
const words = ['Full-Stack Developer', 'Laravel Developer', 'Next.js & TypeScript Engineer', 'API Architect'];
const typed = document.getElementById('typed');
let w = 0, c = 0, del = false;
(function type() {
  const word = words[w];
  typed.textContent = word.slice(0, c);
  if (!del && c === word.length) { del = true; return setTimeout(type, 1500); }
  if (del && c === 0) { del = false; w = (w + 1) % words.length; }
  c += del ? -1 : 1;
  setTimeout(type, del ? 40 : 90);
})();

// Scroll reveal + counters
const counted = new WeakSet();
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  const n = e.target.querySelector('[data-count]');
  if (n && !counted.has(n)) {
    counted.add(n);
    const to = +n.dataset.count; let v = 0;
    const t = setInterval(() => { v += Math.max(1, to / 40); if (v >= to) { v = to; clearInterval(t); } n.textContent = Math.round(v); }, 35);
  }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Scroll progress
const bar = document.querySelector('.progress');
addEventListener('scroll', () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, { passive: true });

// Custom cursor
const cur = document.querySelector('.cursor');
addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; });
document.querySelectorAll('a,.chips span').forEach(el => {
  el.addEventListener('mouseenter', () => cur.classList.add('big'));
  el.addEventListener('mouseleave', () => cur.classList.remove('big'));
});

// 3D tilt + spotlight
document.querySelectorAll('.tilt').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    el.style.transform = `perspective(800px) rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 14}deg) translateY(-6px)`;
  });
  el.addEventListener('mouseleave', () => { el.style.transform = ''; });
});

// Three.js hero: morphing green 3D shape + orbiting rings
(function hero3d() {
  const cv = document.getElementById('three');
  if (!cv || typeof THREE === 'undefined') return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch (e) { return; }
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(45, 1, .1, 100);
  cam.position.z = 9.5;

  scene.add(new THREE.AmbientLight(0xffffff, .7));
  const l1 = new THREE.PointLight(0x6AA594, 1.6, 30); l1.position.set(5, 5, 6); scene.add(l1);
  const l2 = new THREE.PointLight(0x3D7766, 1.2, 30); l2.position.set(-6, -3, 4); scene.add(l2);

  const group = new THREE.Group(); scene.add(group);
  const geo = new THREE.IcosahedronGeometry(1.55, 3);
  const base = geo.attributes.position.array.slice();
  const solid = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3D7766, roughness: .25, metalness: .35, flatShading: true }));
  const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xE0EEEA, wireframe: true, transparent: true, opacity: .25 }));
  group.add(solid, wire);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0x6AA594, metalness: .5, roughness: .3 });
  const rings = [2.5, 3.1].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, .02 + i * .01, 12, 120), ringMat);
    m.rotation.x = 1.1 + i * .6; m.rotation.y = i * .8; group.add(m); return m;
  });
  const orbs = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(.14 + i * .04, 24, 24), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x0B0F0D : 0x4F8C7A, roughness: .3 }));
    group.add(m); return m;
  });

  function resize() {
    const r = cv.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(r.width, r.height, false);
    cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  let mx = 0, my = 0, sy = 0;
  addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  addEventListener('scroll', () => { sy = scrollY; }, { passive: true });

  const pos = geo.attributes.position;
  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
      const k = 1 + .12 * Math.sin(x * 2 + t * 1.2) * Math.cos(y * 2 + t * .9) + .06 * Math.sin(z * 3 + t);
      pos.setXYZ(i, x * k, y * k, z * k);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    group.rotation.y += (mx * 1.2 + t * .15 - group.rotation.y) * .05;
    group.rotation.x += (my * .8 + sy * .0008 - group.rotation.x) * .05;
    rings.forEach((r, i) => { r.rotation.z = t * (.3 + i * .15); });
    orbs.forEach((o, i) => { const a = t * (.6 + i * .25) + i * 2.1, R = 2.5 + (i % 2) * .6; o.position.set(Math.cos(a) * R, Math.sin(a * 1.3) * 1.2, Math.sin(a) * R); });
    renderer.render(scene, cam);
    requestAnimationFrame(loop);
  })();
})();


// Scale live iframe previews to fit their browser frame
const fit = () => document.querySelectorAll('.shot').forEach(s => {
  const f = s.querySelector('.live'); if (!f) return;
  const k = s.clientWidth / 1280;
  f.style.transform = `scale(${k})`;
  s.style.height = (36 + 800 * k) + 'px';
  s.style.aspectRatio = 'auto';
});
fit(); addEventListener('resize', fit); addEventListener('load', fit);
