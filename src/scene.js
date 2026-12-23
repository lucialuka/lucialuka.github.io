const PAGE_POSES = {
  home: { radius: 7.4, height: 2.15, lookY: 0.15, spin: 0.085 },
  projects: { radius: 6.2, height: 1.55, lookY: 0.05, spin: 0.11 },
  blog: { radius: 8.6, height: 2.8, lookY: 0.35, spin: 0.05 },
  connect: { radius: 9.2, height: 3.1, lookY: 0.2, spin: 0.045 },
  other: { radius: 8.1, height: 2.4, lookY: 0.2, spin: 0.06 },
};

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function pageKey() {
  return document.body.dataset.page || 'other';
}

export async function mountScene(canvas) {
  const THREE = await import('three');
  const reduced = prefersReducedMotion();
  const mobile = window.matchMedia('(max-width: 720px)').matches;
  const pose = PAGE_POSES[pageKey()] || PAGE_POSES.other;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !mobile,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07090d, 0.045);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 80);
  const root = new THREE.Group();
  scene.add(root);

  const ambient = new THREE.AmbientLight(0x8ea0b8, 0.38);
  const key = new THREE.PointLight(0xe0b07a, 38, 28, 2);
  key.position.set(4.2, 5.4, 3.6);
  const fill = new THREE.PointLight(0x7ad7cf, 26, 26, 2);
  fill.position.set(-5.2, 1.8, -3.4);
  const rim = new THREE.DirectionalLight(0xf4efe6, 0.55);
  rim.position.set(-2, 6, 8);
  scene.add(ambient, key, fill, rim);

  const silicon = new THREE.MeshStandardMaterial({
    color: 0x1a222c,
    metalness: 0.72,
    roughness: 0.28,
    emissive: 0x0b1418,
    emissiveIntensity: 0.35,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: 0xc7925a,
    metalness: 0.88,
    roughness: 0.22,
    emissive: 0x3a2410,
    emissiveIntensity: 0.25,
  });
  const cyan = new THREE.MeshStandardMaterial({
    color: 0x8ee4dc,
    metalness: 0.35,
    roughness: 0.32,
    emissive: 0x2a7a74,
    emissiveIntensity: 0.72,
  });

  const substrate = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 4.3), silicon);
  substrate.position.y = -0.22;
  root.add(substrate);

  const die = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.12, 3.55), new THREE.MeshStandardMaterial({
    color: 0x243140,
    metalness: 0.8,
    roughness: 0.2,
    emissive: 0x102028,
    emissiveIntensity: 0.4,
  }));
  root.add(die);

  const cols = mobile ? 8 : 12;
  const rows = mobile ? 6 : 9;
  const smGeo = new THREE.BoxGeometry(0.28, 0.08, 0.26);
  const smMesh = new THREE.InstancedMesh(smGeo, cyan, cols * rows);
  const dummy = new THREE.Object3D();
  let i = 0;
  for (let z = 0; z < rows; z += 1) {
    for (let x = 0; x < cols; x += 1) {
      dummy.position.set((x - (cols - 1) / 2) * 0.34, 0.1, (z - (rows - 1) / 2) * 0.34);
      dummy.rotation.y = ((x + z) % 2) * 0.04;
      dummy.updateMatrix();
      smMesh.setMatrixAt(i, dummy.matrix);
      i += 1;
    }
  }
  smMesh.instanceMatrix.needsUpdate = true;
  root.add(smMesh);

  const padGeo = new THREE.BoxGeometry(0.12, 0.05, 0.12);
  for (let n = 0; n < 18; n += 1) {
    const pad = new THREE.Mesh(padGeo, copper);
    const side = n < 9 ? -1 : 1;
    pad.position.set(side * 2.55, -0.08, -1.8 + (n % 9) * 0.45);
    root.add(pad);
  }

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe0b07a,
    transparent: true,
    opacity: 0.28,
  });
  const rings = [2.7, 3.35, 4.05].map((radius, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.012, 8, 96), ringMat.clone());
    ring.rotation.x = Math.PI / 2.35 + idx * 0.08;
    ring.material.color.set(idx === 1 ? 0x7ad7cf : 0xe0b07a);
    ring.material.opacity = 0.22 + idx * 0.04;
    root.add(ring);
    return ring;
  });

  const particleCount = reduced ? 180 : mobile ? 420 : 900;
  const positions = new Float32Array(particleCount * 3);
  const speeds = new Float32Array(particleCount);
  for (let p = 0; p < particleCount; p += 1) {
    const t = Math.random() * Math.PI * 2;
    const r = 1.4 + Math.random() * 3.4;
    positions[p * 3] = Math.cos(t) * r;
    positions[p * 3 + 1] = (Math.random() - 0.5) * 2.8;
    positions[p * 3 + 2] = Math.sin(t) * r;
    speeds[p] = 0.15 + Math.random() * 0.55;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      color: 0xf0d7b0,
      size: mobile ? 0.028 : 0.022,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  root.add(particles);

  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        Array.from({ length: 700 * 3 }, () => (Math.random() - 0.5) * 36),
        3,
      ),
    ),
    new THREE.PointsMaterial({ color: 0x9fb0c4, size: 0.03, transparent: true, opacity: 0.45 }),
  );
  scene.add(stars);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { active: false, lx: 0, ly: 0, yaw: 0.42, pitch: 0.18 };
  let scrollN = 0;
  let running = true;
  let frame = 0;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function onPointerMove(event) {
    pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    if (!drag.active) return;
    drag.yaw += (event.clientX - drag.lx) * 0.004;
    drag.pitch = Math.max(0.02, Math.min(0.38, drag.pitch + (event.clientY - drag.ly) * 0.003));
    drag.lx = event.clientX;
    drag.ly = event.clientY;
  }

  function onPointerDown(event) {
    if (event.target !== canvas) return;
    event.preventDefault();
    drag.active = true;
    drag.lx = event.clientX;
    drag.ly = event.clientY;
    canvas.setPointerCapture?.(event.pointerId);
  }

  function onPointerUp() {
    drag.active = false;
  }

  function onScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollN = window.scrollY / max;
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = document.visibilityState === 'visible';
    if (running) tick();
  });
  onScroll();

  const started = performance.now();

  function tick() {
    if (!running) return;
    frame = window.requestAnimationFrame(tick);
    const t = (performance.now() - started) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    if (!reduced) {
      root.rotation.y = drag.yaw + t * pose.spin + pointer.x * 0.18;
      root.rotation.x = drag.pitch + pointer.y * 0.08 + scrollN * 0.22;
      rings.forEach((ring, idx) => {
        ring.rotation.z = t * (0.12 + idx * 0.05);
      });
      const attr = particleGeo.getAttribute('position');
      for (let p = 0; p < particleCount; p += 1) {
        const ix = p * 3;
        const x = attr.array[ix];
        const z = attr.array[ix + 2];
        const ang = speeds[p] * 0.012;
        attr.array[ix] = x * Math.cos(ang) - z * Math.sin(ang);
        attr.array[ix + 2] = x * Math.sin(ang) + z * Math.cos(ang);
        attr.array[ix + 1] += Math.sin(t * speeds[p] + p) * 0.0018;
      }
      attr.needsUpdate = true;
      smMesh.rotation.y = Math.sin(t * 0.4) * 0.01;
    } else {
      root.rotation.y = 0.45;
      root.rotation.x = 0.18;
    }

    const radius = pose.radius - scrollN * 1.15;
    camera.position.set(
      Math.sin(pointer.x * 0.25) * 0.55,
      pose.height + pointer.y * -0.25 + scrollN * 0.35,
      radius,
    );
    camera.lookAt(0, pose.lookY, 0);
    renderer.render(scene, camera);
  }

  document.documentElement.classList.add('scene-ready');
  canvas.dataset.interactive = 'true';
  tick();

  return () => {
    running = false;
    window.cancelAnimationFrame(frame);
    renderer.dispose();
  };
}
