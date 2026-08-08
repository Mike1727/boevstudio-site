const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- mobile nav ---------- */
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("menu-open");
  navToggle.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".mobile-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("menu-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

/* ---------- scroll reveal ---------- */
const revealTargets = document.querySelectorAll(".reveal, .panel");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2, rootMargin: "0px 0px -60px 0px" }
);
revealTargets.forEach((el) => revealObserver.observe(el));

/* ---------- contact form (FormSubmit AJAX) ---------- */
const form = document.getElementById("contactForm");
const successBox = document.getElementById("formSuccess");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitBtn = form.querySelector(".form-submit");
  submitBtn.disabled = true;
  submitBtn.querySelector(".btn-label").textContent = "Отправляю…";

  try {
    const response = await fetch(
      `https://formsubmit.co/ajax/${form.action.split("/").pop()}`,
      {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      }
    );
    if (!response.ok) throw new Error("request failed");

    form.reset();
    form.querySelectorAll(".field, .field-row, .form-note").forEach((el) => (el.hidden = true));
    submitBtn.hidden = true;
    successBox.hidden = false;
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.querySelector(".btn-label").textContent = "Отправить заявку";
    form.submit();
  }
});

/* ---------- 3D blueprint hero ---------- */
async function initHero() {
  const canvas = document.getElementById("heroCanvas");
  const container = document.getElementById("heroVisual");
  if (!canvas || !container) return;

  let THREE;
  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  } catch {
    canvas.style.display = "none";
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    canvas.style.display = "none";
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 6.5);

  const group = new THREE.Group();
  scene.add(group);

  const outerGeo = new THREE.IcosahedronGeometry(2, 0);
  const outerEdges = new THREE.EdgesGeometry(outerGeo);
  const outerLines = new THREE.LineSegments(
    outerEdges,
    new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );
  group.add(outerLines);

  const innerGeo = new THREE.OctahedronGeometry(1.15, 0);
  const innerEdges = new THREE.EdgesGeometry(innerGeo);
  const innerLines = new THREE.LineSegments(
    innerEdges,
    new THREE.LineBasicMaterial({ color: 0xf5a356, transparent: true, opacity: 0.55 })
  );
  group.add(innerLines);

  const vertexCount = outerGeo.attributes.position.count;
  const vertices = Array.from({ length: vertexCount }, (_, i) =>
    new THREE.Vector3(
      outerGeo.attributes.position.getX(i),
      outerGeo.attributes.position.getY(i),
      outerGeo.attributes.position.getZ(i)
    )
  );
  const pointsGeo = new THREE.BufferGeometry().setFromPoints(vertices);
  const points = new THREE.Points(
    pointsGeo,
    new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.06, transparent: true, opacity: 0.9 })
  );
  group.add(points);

  function resize() {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let targetX = 0;
  let targetY = 0;
  window.addEventListener("pointermove", (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.6;
  });

  if (reducedMotion) {
    group.rotation.set(0.4, 0.6, 0);
    renderer.render(scene, camera);
    return;
  }

  let frame = 0;
  function animate() {
    frame += 1;
    group.rotation.y += 0.0028;
    group.rotation.x += 0.0011;
    innerLines.rotation.y -= 0.0022;
    group.rotation.x += (targetY - group.rotation.x) * 0.0006;
    group.rotation.y += (targetX - group.rotation.y) * 0.0006;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

initHero();
