/* ══════════════════════════════════════════════
   IRON FORGE GYM — script.js
   ══════════════════════════════════════════════ */

/* CUSTOM CURSOR */
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});
(function animateRing() {
  ringX += (mouseX - ringX) * 0.11;
  ringY += (mouseY - ringY) * 0.11;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
})();
document.querySelectorAll('a,button,.flip-card,.plan-card,.glass-card,.loc-item').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.classList.add('grow'); cursorRing.classList.add('grow'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('grow'); cursorRing.classList.remove('grow'); });
});

/* THREE.JS HERO SCENE */
(function initThree() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  /* Particles */
  const count = 3200;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i*3]   = (Math.random() - 0.5) * 26;
    pos[i*3+1] = (Math.random() - 0.5) * 14;
    pos[i*3+2] = (Math.random() - 0.5) * 10;
    const t = Math.random();
    col[i*3] = 1.0; col[i*3+1] = t * 0.42; col[i*3+2] = 0.02;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
  const pMat = new THREE.PointsMaterial({ size:0.038, vertexColors:true, transparent:true, opacity:0.65, sizeAttenuation:true });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* Wireframe Objects */
  function makeWire(geo, color, opacity) {
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, wireframe:true, transparent:true, opacity }));
  }
  const ico  = makeWire(new THREE.IcosahedronGeometry(1.9,1), 0xff0033, 0.22); ico.position.set(4.8, 0.6,-2.5); scene.add(ico);
  const oct  = makeWire(new THREE.OctahedronGeometry(1.3,0),  0xff6600, 0.16); oct.position.set(-4.8,1.8,-3);   scene.add(oct);
  const tor  = makeWire(new THREE.TorusGeometry(1.2,.38,9,22),0xff0033, 0.11); tor.position.set(-2.2,-2.8,-2);  scene.add(tor);
  const tet  = makeWire(new THREE.TetrahedronGeometry(1.5,0), 0xff3300, 0.13); tet.position.set(2.6,-2.2,-3.5); scene.add(tet);
  const ico2 = makeWire(new THREE.IcosahedronGeometry(0.8,0), 0xff6a00, 0.18); ico2.position.set(-1.2,3.2,-2);  scene.add(ico2);

  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  (function animate() {
    requestAnimationFrame(animate);
    particles.rotation.y += 0.00042; particles.rotation.x += 0.0001;
    ico.rotation.x  += 0.003;  ico.rotation.y  += 0.0048;
    oct.rotation.x  -= 0.0038; oct.rotation.z  += 0.0028;
    tor.rotation.x  += 0.0075; tor.rotation.y  += 0.0038;
    tet.rotation.y  += 0.0055; tet.rotation.z  += 0.0028;
    ico2.rotation.x += 0.006;  ico2.rotation.y -= 0.0042;
    camera.position.x += (mx * 0.28 - camera.position.x) * 0.04;
    camera.position.y += (-my * 0.18 - camera.position.y) * 0.04;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
  })();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* NAV SCROLL */
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
});

/* LIVE STATUS */
function updateLiveStatus() {
  const now  = new Date();
  const day  = now.getDay();
  const time = now.getHours() + now.getMinutes() / 60;
  let isOpen = false;
  if      (day >= 1 && day <= 5) isOpen = time >= 5  && time < 23;
  else if (day === 6)             isOpen = time >= 5  && time < 22;
  else                            isOpen = time >= 6  && time < 21;

  const badge = document.getElementById('live-status');
  const text  = document.getElementById('status-text');
  const dot   = badge.querySelector('.status-dot');
  if (isOpen) {
    badge.style.background = 'rgba(0,255,136,0.05)'; badge.style.borderColor = 'rgba(0,255,136,0.3)'; badge.style.color = '#00ff88';
    dot.style.background   = '#00ff88'; dot.style.boxShadow = '0 0 6px #00ff88'; text.textContent = 'Open Now';
  } else {
    badge.style.background = 'rgba(255,0,51,0.05)'; badge.style.borderColor = 'rgba(255,0,51,0.3)'; badge.style.color = '#ff0033';
    dot.style.background   = '#ff0033'; dot.style.boxShadow = '0 0 6px #ff0033'; text.textContent = 'Closed Now';
  }
}
updateLiveStatus();
setInterval(updateLiveStatus, 60000);

/* ANIMATED COUNTERS */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const span   = el.querySelector('span');
  let current  = 0;
  const step   = target / 55;
  const timer  = setInterval(() => {
    current = Math.min(current + step, target);
    el.childNodes[0].nodeValue = Math.floor(current);
    if (current >= target) clearInterval(timer);
  }, 22);
}
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); counterObs.unobserve(e.target); } });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-num[data-target]').forEach(el => counterObs.observe(el));

/* SCROLL REVEAL */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 60);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('.glass-card,.flip-card,.plan-card,.loc-item,.owner-3d-card').forEach(el => {
  el.classList.add('will-reveal'); revealObs.observe(el);
});

/* 3D TILT */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left)  / r.width  - 0.5;
    const y = (e.clientY - r.top)   / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x*10}deg) rotateX(${-y*8}deg) translateZ(8px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transition = 'transform .5s cubic-bezier(.23,1,.32,1)';
    card.style.transform  = 'perspective(900px) rotateY(0) rotateX(0) translateZ(0)';
  });
  card.addEventListener('mouseenter', () => { card.style.transition = 'transform .1s'; });
});

/* MAGNETIC BUTTONS */
document.querySelectorAll('.btn-magnetic').forEach(btn => {
  btn.addEventListener('mouseenter', () => { btn.style.transition = 'transform .1s'; });
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width  / 2) * 0.28;
    const y = (e.clientY - r.top  - r.height / 2) * 0.28;
    btn.style.transform = `translate(${x}px,${y}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform .5s cubic-bezier(.23,1,.32,1)';
    btn.style.transform  = 'translate(0,0)';
  });
});

/* HERO PARALLAX */
const heroContent = document.querySelector('.hero-content');
window.addEventListener('scroll', () => {
  const sy = window.scrollY, vh = window.innerHeight;
  if (heroContent && sy < vh) {
    heroContent.style.transform = `translateY(${sy * 0.12}px)`;
    heroContent.style.opacity   = `${1 - sy / (vh * 0.75)}`;
  }
});

/* PAYMENT MODAL */
function openPayment() {
  document.getElementById('paymentModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}
function openPaymentPlan(name, price) {
  document.getElementById('payPlan').value = price;
  updateTotal(); openPayment();
}
function closePayment() {
  document.getElementById('paymentModal').classList.remove('active');
  document.body.style.overflow = '';
  document.getElementById('paymentForm').style.display = 'block';
  document.getElementById('successMsg').style.display  = 'none';
}
function updateTotal() {
  const price  = parseInt(document.getElementById('payPlan').value);
  const months = parseInt(document.getElementById('payDuration').value);
  const infoEl = document.getElementById('discount-info');
  let rate = 0, label = 'No discount applied';
  if (months === 3)  { rate = 0.05; label = '5% off — saving ₹' + Math.round(price * months * 0.05).toLocaleString('en-IN'); }
  if (months === 6)  { rate = 0.10; label = '10% off — saving ₹' + Math.round(price * months * 0.10).toLocaleString('en-IN'); }
  if (months === 12) { rate = 0.15; label = '15% off — saving ₹' + Math.round(price * months * 0.15).toLocaleString('en-IN'); }
  const total = Math.round(price * months * (1 - rate));
  infoEl.textContent = label;
  document.getElementById('payTotal').textContent = '₹' + total.toLocaleString('en-IN');
}
function processPayment() {
  const name  = document.getElementById('payName').value.trim();
  const phone = document.getElementById('payPhone').value.trim();
  const email = document.getElementById('payEmail').value.trim();
  if (!name)  { document.getElementById('payName').style.borderColor  = '#ff0033'; document.getElementById('payName').focus();  return; }
  if (!phone) { document.getElementById('payPhone').style.borderColor = '#ff0033'; document.getElementById('payPhone').focus(); return; }
  if (!email) { document.getElementById('payEmail').style.borderColor = '#ff0033'; document.getElementById('payEmail').focus(); return; }
  document.getElementById('paymentForm').style.display = 'none';
  document.getElementById('successMsg').style.display  = 'block';
}
document.getElementById('paymentModal').addEventListener('click', function(e) {
  if (e.target === this) closePayment();
});
document.querySelectorAll('.form-input').forEach(input => {
  input.addEventListener('focus', () => { input.style.borderColor = ''; });
});