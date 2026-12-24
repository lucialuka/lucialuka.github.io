import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { PurposePillarId, ThemeMode } from '../data/content';

interface PurposeSculpture3DProps {
  pillar: PurposePillarId;
  theme: ThemeMode;
  scrollProgress: number;
}

const PILLAR_TARGETS: Record<
  PurposePillarId,
  { camY: number; camZ: number; camX: number; explode: number; focusY: number }
> = {
  overview: { camX: 0.4, camY: 2.35, camZ: 6.3, explode: 0.35, focusY: 0.15 },
  ml: { camX: -0.5, camY: 3.1, camZ: 5.2, explode: 1.0, focusY: 1.05 },
  hardware: { camX: 0.8, camY: 1.4, camZ: 4.8, explode: 0.95, focusY: -0.95 },
  mechatronics: { camX: -0.8, camY: 2.0, camZ: 5.1, explode: 0.9, focusY: 0.12 },
};

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function createDieTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121417';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(217, 119, 87, 0.24)';
    ctx.lineWidth = 1.5;
    for (let i = 32; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 20);
      ctx.lineTo(i, 492);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(20, i);
      ctx.lineTo(492, i);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(244, 241, 234, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 464, 464);
    ctx.strokeRect(64, 64, 384, 384);

    // Fine copper traces along perimeter
    ctx.fillStyle = '#c87c52';
    for (let p = 56; p <= 456; p += 28) {
      ctx.fillRect(p - 3, 12, 6, 14);
      ctx.fillRect(p - 3, 486, 6, 14);
      ctx.fillRect(12, p - 3, 14, 6);
      ctx.fillRect(486, p - 3, 14, 6);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function createVernierTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#19191b';
    ctx.fillRect(0, 0, 1024, 128);
    for (let i = 0; i < 120; i += 1) {
      const x = (i / 120) * 1024;
      const major = i % 10 === 0;
      const medium = i % 5 === 0;
      ctx.fillStyle = major ? '#d97757' : 'rgba(244, 241, 234, 0.45)';
      const h = major ? 54 : medium ? 34 : 18;
      ctx.fillRect(x, 64 - h / 2, major ? 3 : 1.5, h);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function createOctagonShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function PurposeSculpture3D({ pillar, theme, scrollProgress }: PurposeSculpture3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ pillar, theme, scrollProgress });
  stateRef.current = { pillar, theme, scrollProgress };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Machine Learning, Hardware, and Mechatronics Co-Design Sculpture');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const darkBg = new THREE.Color(0x060607);
    const lightBg = new THREE.Color(0xede6d8);
    scene.background = (stateRef.current.theme === 'dark' ? darkBg : lightBg).clone();
    scene.fog = new THREE.FogExp2(scene.background.getHex(), 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0.4, 2.35, 6.3);

    // 3-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xdce6f2, 0x3b2c20, 0.85);
    const keyLight = new THREE.DirectionalLight(0xfff1de, 2.1);
    keyLight.position.set(4.5, 6.8, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      const d = 4.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
    }
    const rimLight = new THREE.DirectionalLight(0xd97757, 1.35);
    rimLight.position.set(-5.2, 2.4, -4.6);
    const fillLight = new THREE.DirectionalLight(0x9fb8d4, 0.55);
    fillLight.position.set(-3.5, -2.0, 4.0);
    scene.add(hemiLight, keyLight, rimLight, fillLight);

    // Shared materials (distinct roughness/metalness contrast across adjacent parts)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const dieTex = createDieTexture(maxAniso);
    const vernierTex = createVernierTexture(maxAniso);

    const titaniumDark = new THREE.MeshPhysicalMaterial({
      color: 0x1d1f24,
      metalness: 0.86,
      roughness: 0.34,
      clearcoat: 0.15,
    });
    const anodizedCharcoal = new THREE.MeshStandardMaterial({
      color: 0x2a2d34,
      metalness: 0.65,
      roughness: 0.62,
    });
    const brushedCopper = new THREE.MeshPhysicalMaterial({
      color: 0xd97757,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.35,
    });
    const satinAluminum = new THREE.MeshStandardMaterial({
      color: 0xc9c3b8,
      metalness: 0.82,
      roughness: 0.26,
    });
    const dieSurfaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: dieTex,
      metalness: 0.45,
      roughness: 0.42,
    });
    const vernierMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: vernierTex,
      metalness: 0.55,
      roughness: 0.36,
    });

    const disposables: { dispose: () => void }[] = [
      envTarget,
      dieTex,
      vernierTex,
      titaniumDark,
      anodizedCharcoal,
      brushedCopper,
      satinAluminum,
      dieSurfaceMat,
      vernierMat,
    ];

    const root = new THREE.Group();
    scene.add(root);

    // =========================================================================
    // LAYER 1: HARDWARE SILICON DIE ASSEMBLY (Bottom)
    // =========================================================================
    const hardwareGroup = new THREE.Group();
    root.add(hardwareGroup);

    const plinthGeo = new THREE.ExtrudeGeometry(createOctagonShape(1.55), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    plinthGeo.rotateX(Math.PI / 2);
    plinthGeo.center();
    const plinthMesh = new THREE.Mesh(plinthGeo, titaniumDark);
    plinthMesh.castShadow = !isSoftwareGl;
    plinthMesh.receiveShadow = !isSoftwareGl;
    hardwareGroup.add(plinthMesh);
    disposables.push(plinthGeo);

    const diePlateGeo = new THREE.BoxGeometry(2.02, 0.08, 2.02);
    const diePlateMesh = new THREE.Mesh(diePlateGeo, dieSurfaceMat);
    diePlateMesh.position.y = 0.13;
    diePlateMesh.receiveShadow = !isSoftwareGl;
    hardwareGroup.add(diePlateMesh);
    disposables.push(diePlateGeo);

    // 8x8 Instanced SM80 compute tiles
    const tileGeo = new THREE.BoxGeometry(0.16, 0.06, 0.16);
    const tileInst = new THREE.InstancedMesh(tileGeo, satinAluminum, 64);
    const scratchObj = new THREE.Object3D();
    const scratchColor = new THREE.Color();
    let tileIdx = 0;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const distCenter = Math.hypot(r - 3.5, c - 3.5);
        const hScale = 0.75 + (1 - distCenter / 5.2) * 0.9;
        scratchObj.position.set((c - 3.5) * 0.21, 0.18 + hScale * 0.025, (r - 3.5) * 0.21);
        scratchObj.scale.set(1, hScale, 1);
        scratchObj.rotation.set(0, 0, 0);
        scratchObj.updateMatrix();
        tileInst.setMatrixAt(tileIdx, scratchObj.matrix);
        const isHotCore = r >= 2 && r <= 5 && c >= 2 && c <= 5;
        scratchColor.setHex(isHotCore ? 0xd97757 : 0x626772);
        tileInst.setColorAt(tileIdx, scratchColor);
        tileIdx += 1;
      }
    }
    tileInst.instanceMatrix.needsUpdate = true;
    if (tileInst.instanceColor) tileInst.instanceColor.needsUpdate = true;
    tileInst.computeBoundingSphere();
    hardwareGroup.add(tileInst);
    disposables.push(tileGeo);

    // 16 Copper edge pins around the silicon die
    const pinGeo = new THREE.BoxGeometry(0.08, 0.04, 0.18);
    const pinInst = new THREE.InstancedMesh(pinGeo, brushedCopper, 16);
    for (let i = 0; i < 16; i += 1) {
      const side = Math.floor(i / 4);
      const offset = ((i % 4) - 1.5) * 0.44;
      if (side === 0) {
        scratchObj.position.set(offset, 0.06, 1.15);
        scratchObj.rotation.set(0, 0, 0);
      } else if (side === 1) {
        scratchObj.position.set(offset, 0.06, -1.15);
        scratchObj.rotation.set(0, 0, 0);
      } else if (side === 2) {
        scratchObj.position.set(1.15, 0.06, offset);
        scratchObj.rotation.set(0, Math.PI / 2, 0);
      } else {
        scratchObj.position.set(-1.15, 0.06, offset);
        scratchObj.rotation.set(0, Math.PI / 2, 0);
      }
      scratchObj.scale.set(1, 1, 1);
      scratchObj.updateMatrix();
      pinInst.setMatrixAt(i, scratchObj.matrix);
    }
    pinInst.instanceMatrix.needsUpdate = true;
    pinInst.computeBoundingSphere();
    hardwareGroup.add(pinInst);
    disposables.push(pinGeo);

    // =========================================================================
    // LAYER 2: MECHATRONICS GIMBAL & QUAD-ROTOR FRAME (Middle)
    // =========================================================================
    const mechatronicsGroup = new THREE.Group();
    root.add(mechatronicsGroup);

    const outerGimbalGeo = new THREE.TorusGeometry(1.78, 0.042, 16, 72);
    const outerGimbal = new THREE.Mesh(outerGimbalGeo, satinAluminum);
    outerGimbal.rotation.x = Math.PI / 2;
    mechatronicsGroup.add(outerGimbal);
    disposables.push(outerGimbalGeo);

    const innerGimbalGeo = new THREE.TorusGeometry(1.38, 0.032, 14, 64);
    const innerGimbal = new THREE.Mesh(innerGimbalGeo, brushedCopper);
    innerGimbal.rotation.x = Math.PI / 2;
    mechatronicsGroup.add(innerGimbal);
    disposables.push(innerGimbalGeo);

    // Central flight-controller machined hub (LatheGeometry)
    const hubProfile = [
      new THREE.Vector2(0.01, -0.14),
      new THREE.Vector2(0.36, -0.14),
      new THREE.Vector2(0.44, -0.06),
      new THREE.Vector2(0.44, 0.06),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.01, 0.14),
    ];
    const hubGeo = new THREE.LatheGeometry(hubProfile, 24);
    const hubMesh = new THREE.Mesh(hubGeo, titaniumDark);
    mechatronicsGroup.add(hubMesh);
    disposables.push(hubGeo);

    // 4 Quad-rotor arms + shrouded ducts + spinning blade bars
    const armGeo = new THREE.CylinderGeometry(0.032, 0.042, 1.32, 12);
    const shroudGeo = new THREE.TorusGeometry(0.32, 0.028, 12, 32);
    const motorCapGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.11, 16);
    const bladeGeo = new THREE.BoxGeometry(0.52, 0.014, 0.045);
    disposables.push(armGeo, shroudGeo, motorCapGeo, bladeGeo);

    const rotors: THREE.Group[] = [];
    for (let i = 0; i < 4; i += 1) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const armPivot = new THREE.Group();
      armPivot.rotation.y = angle;

      const arm = new THREE.Mesh(armGeo, anodizedCharcoal);
      arm.rotation.z = Math.PI / 2;
      arm.position.x = 0.72;
      armPivot.add(arm);

      const pod = new THREE.Group();
      pod.position.set(1.36, 0.03, 0);

      const shroud = new THREE.Mesh(shroudGeo, satinAluminum);
      shroud.rotation.x = Math.PI / 2;
      pod.add(shroud);

      const cap = new THREE.Mesh(motorCapGeo, brushedCopper);
      pod.add(cap);

      const rotorSpin = new THREE.Group();
      rotorSpin.position.y = 0.065;
      const bladeA = new THREE.Mesh(bladeGeo, titaniumDark);
      const bladeB = new THREE.Mesh(bladeGeo, titaniumDark);
      bladeB.rotation.y = Math.PI / 2;
      rotorSpin.add(bladeA, bladeB);
      pod.add(rotorSpin);
      rotors.push(rotorSpin);

      armPivot.add(pod);
      mechatronicsGroup.add(armPivot);
    }

    // =========================================================================
    // LAYER 3: MACHINE LEARNING LATTICE & HUMAN CONTROL VERNIER (Upper)
    // =========================================================================
    const mlGroup = new THREE.Group();
    root.add(mlGroup);

    // Calibrated human-control outer vernier cylinder ring
    const vernierGeo = new THREE.CylinderGeometry(2.08, 2.08, 0.16, 64, 1, true);
    const vernierMesh = new THREE.Mesh(vernierGeo, vernierMat);
    vernierMesh.material.side = THREE.DoubleSide;
    mlGroup.add(vernierMesh);
    disposables.push(vernierGeo);

    // Precision geometric lattice (20 nodes in 3 concentric shells + connecting filaments)
    const latticePoints: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      latticePoints.push(new THREE.Vector3(Math.cos(a) * 1.15, -0.18, Math.sin(a) * 1.15));
    }
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      latticePoints.push(new THREE.Vector3(Math.cos(a) * 0.72, 0.24, Math.sin(a) * 0.72));
    }
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      latticePoints.push(new THREE.Vector3(Math.cos(a) * 0.34, 0.56, Math.sin(a) * 0.34));
    }

    const nodeGeo = new THREE.OctahedronGeometry(0.068, 1);
    const nodeInst = new THREE.InstancedMesh(nodeGeo, brushedCopper, latticePoints.length);
    latticePoints.forEach((pt, idx) => {
      scratchObj.position.copy(pt);
      scratchObj.scale.setScalar(idx >= 16 ? 1.2 : 0.92);
      scratchObj.rotation.set(0.3, idx * 0.4, 0);
      scratchObj.updateMatrix();
      nodeInst.setMatrixAt(idx, scratchObj.matrix);
    });
    nodeInst.instanceMatrix.needsUpdate = true;
    nodeInst.computeBoundingSphere();
    mlGroup.add(nodeInst);
    disposables.push(nodeGeo);

    const linePositions: number[] = [];
    for (let i = 0; i < latticePoints.length; i += 1) {
      for (let j = i + 1; j < latticePoints.length; j += 1) {
        if (latticePoints[i].distanceTo(latticePoints[j]) < 1.05) {
          linePositions.push(
            latticePoints[i].x,
            latticePoints[i].y,
            latticePoints[i].z,
            latticePoints[j].x,
            latticePoints[j].y,
            latticePoints[j].z,
          );
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xd97757,
      transparent: true,
      opacity: 0.42,
    });
    const latticeLines = new THREE.LineSegments(lineGeo, lineMat);
    mlGroup.add(latticeLines);
    disposables.push(lineGeo, lineMat);

    // Subtle grounded contact shadow disc
    const shadowGeo = new THREE.CircleGeometry(2.6, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.55;
    scene.add(shadowDisc);
    disposables.push(shadowGeo, shadowMat);

    // =========================================================================
    // INTERACTION, DAMPING & SOFTWARE-WEBGL SAFE LOOP
    // =========================================================================
    const drag = { active: false, lastX: 0, lastY: 0, yaw: 0.48, pitch: 0.14 };
    const current = {
      camX: 0.4,
      camY: 2.35,
      camZ: 6.3,
      explode: 0.35,
      focusY: 0.15,
    };
    const lookTarget = new THREE.Vector3(0, 0.15, 0);

    const onPointerDown = (event: PointerEvent) => {
      drag.active = true;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      renderer.domElement.style.cursor = 'grabbing';
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active) return;
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.yaw += dx * 0.0075;
      drag.pitch = THREE.MathUtils.clamp(drag.pitch + dy * 0.005, -0.35, 0.65);
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
    };

    const onPointerUp = () => {
      drag.active = false;
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!mountRef.current) return;
      const w = Math.max(mountRef.current.clientWidth, 280);
      const h = Math.max(mountRef.current.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let isVisible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !disposed) scheduleNext();
      },
      { threshold: 0.05 },
    );
    visibilityObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, 90);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(cb, 120);
      }
    }

    function scheduleNext() {
      if (disposed || !isVisible) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      if (!reducedMotion) elapsed += dt;

      const { pillar: activePillar, theme: activeTheme, scrollProgress: sp } = stateRef.current;
      const target = PILLAR_TARGETS[activePillar];

      // Smoothly adapt backdrop and fog to dark (#060607) or pale beige (#ede6d8)
      const desiredBg = activeTheme === 'dark' ? darkBg : lightBg;
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(desiredBg, Math.min(1, dt * 8));
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(scene.background);
        }
      }
      shadowMat.opacity = activeTheme === 'dark' ? 0.34 : 0.14;
      lineMat.color.setHex(activeTheme === 'dark' ? 0xd97757 : 0x9c482b);
      lineMat.opacity = activeTheme === 'dark' ? 0.45 : 0.62;

      // Damped camera & layer separation
      const scrollExplodeBonus = sp * 0.42;
      current.camX = THREE.MathUtils.damp(current.camX, target.camX, 4.5, dt);
      current.camY = THREE.MathUtils.damp(current.camY, target.camY, 4.5, dt);
      current.camZ = THREE.MathUtils.damp(current.camZ, target.camZ, 4.5, dt);
      current.explode = THREE.MathUtils.damp(current.explode, target.explode + scrollExplodeBonus, 4.2, dt);
      current.focusY = THREE.MathUtils.damp(current.focusY, target.focusY, 4.5, dt);

      // Position the 3 strata vertically
      hardwareGroup.position.y = -0.58 - current.explode * 0.56;
      mechatronicsGroup.position.y = 0.08 + Math.sin(elapsed * 1.1) * 0.04;
      mlGroup.position.y = 0.66 + current.explode * 0.58;

      // Gentle mechanical & orbital motion
      if (!reducedMotion) {
        root.rotation.y = drag.yaw + elapsed * 0.18 + sp * 0.55;
        root.rotation.x = drag.pitch + Math.sin(elapsed * 0.45) * 0.04;
        outerGimbal.rotation.z = Math.sin(elapsed * 0.7) * 0.14;
        innerGimbal.rotation.y = Math.cos(elapsed * 0.85) * 0.18;
        vernierMesh.rotation.y = -elapsed * 0.22;
        mlGroup.rotation.y = elapsed * 0.14;
        rotors.forEach((rotor, idx) => {
          rotor.rotation.y += dt * (idx % 2 === 0 ? 7.5 : -7.5);
        });
      } else {
        root.rotation.y = drag.yaw;
        root.rotation.x = drag.pitch;
      }

      camera.position.set(current.camX, current.camY, current.camZ);
      lookTarget.set(0, current.focusY, 0);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);

      if (!reducedMotion && isVisible) {
        scheduleNext();
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    const onContextLost = (event: Event) => {
      event.preventDefault();
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="purpose-3d-canvas"
      data-pillar={pillar}
      className="h-[360px] w-full sm:h-[440px] lg:h-[480px] select-none"
    />
  );
}
