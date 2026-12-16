import { useEffect, useRef } from "react";
import * as THREE from "three";

const CARD_DEFS = [
  { title: "MAFIA", subtitle: "SYNDICATE", accent: "#e63946", glyph: "♛" },
  { title: "DETECTIVE", subtitle: "STAKEOUT", accent: "#38bdf8", glyph: "⌖" },
  { title: "DOCTOR", subtitle: "LIFESAVER", accent: "#2dd4bf", glyph: "✚" },
  { title: "HACKER", subtitle: "BLACKOUT", accent: "#22c55e", glyph: "⌘" },
  { title: "JUDGE", subtitle: "PERJURY", accent: "#f4b952", glyph: "⚖" },
  { title: "PSYCHIC", subtitle: "SPIRIT", accent: "#c084fc", glyph: "✦" }
];

function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 240, 200, 1)");
  grad.addColorStop(0.35, "rgba(244, 185, 82, 0.55)");
  grad.addColorStop(1, "rgba(244, 185, 82, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createCardTexture({ title, subtitle, accent, glyph }) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 256, 360);
  bg.addColorStop(0, "#131f3b");
  bg.addColorStop(0.55, "#0a1122");
  bg.addColorStop(1, "#050914");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 360);

  const glow = ctx.createRadialGradient(128, 150, 10, 128, 150, 130);
  glow.addColorStop(0, `${accent}50`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 360);

  ctx.strokeStyle = "rgba(244, 185, 82, 0.6)";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 336);

  ctx.strokeStyle = `${accent}99`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 216, 320);

  ctx.fillStyle = "#f4b952";
  [
    [28, 28],
    [228, 28],
    [28, 332],
    [228, 332]
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();
  });

  ctx.beginPath();
  ctx.arc(128, 148, 56, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(9, 17, 33, 0.88)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.fillStyle = "#f5efe6";
  ctx.font = "bold 54px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(glyph, 128, 152);

  ctx.fillStyle = "#f5efe6";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(title, 128, 248);

  ctx.fillStyle = accent;
  ctx.font = "600 13px sans-serif";
  ctx.fillText(subtitle, 128, 276);

  ctx.fillStyle = "rgba(244, 185, 82, 0.5)";
  ctx.fillRect(78, 296, 100, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function Landing3DScene({ accentPulse = 0 }) {
  const containerRef = useRef(null);
  const pulseRef = useRef(accentPulse);

  useEffect(() => {
    pulseRef.current = accentPulse;
  }, [accentPulse]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const onContextLost = (e) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060b17, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 150);
    camera.position.set(-1.5, 3.2, 13.4);

    // 4-Act Cinematic Camera Spline & LookAt Spline
    const camPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.8, 3.1, 13.2), // Act I: Hero asymmetric establishing shot
      new THREE.Vector3(4.6, 2.5, 9.2),   // Act II: Orbiting right past the tarot cards
      new THREE.Vector3(-4.2, 1.5, 6.8),  // Act III: Low-angle streetlamp alley sweep
      new THREE.Vector3(0.0, 7.6, 7.2)    // Act IV: Elevated tactical overview
    ]);

    const lookPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.4, 0.4, 0),
      new THREE.Vector3(0.0, 0.6, 0),
      new THREE.Vector3(0.4, 0.5, -1.0),
      new THREE.Vector3(0.0, -0.4, 0)
    ]);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Lighting
    const ambient = new THREE.AmbientLight(0x88aadd, 0.55);
    scene.add(ambient);

    const moonLight = new THREE.DirectionalLight(0xdbeafe, 1.45);
    moonLight.position.set(12, 20, -14);
    scene.add(moonLight);

    const goldRim = new THREE.PointLight(0xf4b952, 26, 26, 1.5);
    goldRim.position.set(0, 3.4, 2.4);
    scene.add(goldRim);

    const crimsonRim = new THREE.PointLight(0xe63946, 16, 20, 1.6);
    crimsonRim.position.set(-6.0, 2.4, 3.8);
    scene.add(crimsonRim);

    const cyanRim = new THREE.PointLight(0x38bdf8, 14, 20, 1.6);
    cyanRim.position.set(6.0, 2.4, 3.8);
    scene.add(cyanRim);

    // Full Moon + Atmospheric Halo
    const moonGeo = track(new THREE.SphereGeometry(3.6, 32, 32));
    const moonMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe0eeff,
        transparent: true,
        opacity: 0.92
      })
    );
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(12, 12.5, -38);
    scene.add(moon);

    // Plaza Floor
    const floorGeo = track(new THREE.CircleGeometry(40, 72));
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x091224,
        roughness: 0.28,
        metalness: 0.72
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.8;
    scene.add(floor);

    // Counter-Rotating Golden Arcane / Noir Plaza Rings
    const plazaRings = [];
    [
      { inner: 2.8, outer: 2.86, opacity: 0.35, speed: 0.18 },
      { inner: 4.5, outer: 4.56, opacity: 0.28, speed: -0.14 },
      { inner: 6.4, outer: 6.48, opacity: 0.22, speed: 0.1 },
      { inner: 9.2, outer: 9.28, opacity: 0.16, speed: -0.08 }
    ].forEach(({ inner, outer, opacity, speed }) => {
      const rGeo = track(new THREE.RingGeometry(inner, outer, 80, 1, 0, Math.PI * 1.65));
      const rMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xf4b952,
          transparent: true,
          opacity,
          side: THREE.DoubleSide
        })
      );
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = -1.78;
      rMesh.userData = { speed };
      scene.add(rMesh);
      plazaRings.push(rMesh);
    });

    // Expanding Click Shockwave Ring
    const shockGeo = track(new THREE.RingGeometry(0.4, 0.58, 64));
    const shockMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffd57a,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      })
    );
    const shockwave = new THREE.Mesh(shockGeo, shockMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.y = -1.76;
    scene.add(shockwave);
    let shockProgress = 1;

    // Sweeping Noir Searchlight Cones
    const searchlights = [];
    const coneGeo = track(new THREE.ConeGeometry(3.2, 18, 28, 1, true));
    [
      { x: -9, z: -10, color: 0xf4b952, phase: 0 },
      { x: 9, z: -12, color: 0x38bdf8, phase: 2.1 },
      { x: 0, z: -15, color: 0xe63946, phase: 4.2 }
    ].forEach(({ x, z, color, phase }) => {
      const coneMat = track(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.055,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      const pivot = new THREE.Group();
      pivot.position.set(x, -1.8, z);
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.y = 9;
      cone.rotation.x = Math.PI;
      pivot.add(cone);
      pivot.userData = { phase };
      scene.add(pivot);
      searchlights.push(pivot);
    });

    // Art-Deco Noir City Skyline (Stepped Towers + Flickering Windows)
    const cityGroup = new THREE.Group();
    const buildingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b1529,
        roughness: 0.65,
        metalness: 0.35
      })
    );
    const windowStrips = [];
    const buildingCount = 32;
    for (let i = 0; i < buildingCount; i++) {
      const angle = (i / buildingCount) * Math.PI * 2;
      const radius = 16.5 + (i % 3) * 3.8;
      const bWidth = 1.7 + ((i * 7) % 5) * 0.45;
      const bDepth = 1.7 + ((i * 5) % 4) * 0.45;
      const bHeight = 5.5 + ((i * 11) % 9) * 1.45;

      const tower = new THREE.Group();
      tower.position.set(
        Math.cos(angle) * radius,
        -1.8,
        Math.sin(angle) * radius - 2.5
      );
      tower.lookAt(0, -1.8, 0);

      const baseGeo = track(new THREE.BoxGeometry(bWidth, bHeight, bDepth));
      const baseMesh = new THREE.Mesh(baseGeo, buildingMat);
      baseMesh.position.y = bHeight / 2;
      tower.add(baseMesh);

      // Art-deco stepped crown
      const crownGeo = track(new THREE.BoxGeometry(bWidth * 0.65, bHeight * 0.24, bDepth * 0.65));
      const crownMesh = new THREE.Mesh(crownGeo, buildingMat);
      crownMesh.position.y = bHeight + bHeight * 0.12;
      tower.add(crownMesh);

      if (i % 2 === 0) {
        const wMat = track(
          new THREE.MeshBasicMaterial({
            color: i % 4 === 0 ? 0xf4b952 : 0x7dd3fc,
            transparent: true,
            opacity: 0.45
          })
        );
        const stripGeo = track(new THREE.PlaneGeometry(bWidth * 0.52, bHeight * 0.64));
        const strip = new THREE.Mesh(stripGeo, wMat);
        strip.position.set(0, bHeight * 0.5, bDepth / 2 + 0.03);
        strip.userData = { seed: i * 1.7, baseOpacity: i % 4 === 0 ? 0.5 : 0.34 };
        tower.add(strip);
        windowStrips.push(strip);
      }
      cityGroup.add(tower);
    }
    scene.add(cityGroup);

    // 4 Vintage Streetlamps
    const lampPoleMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1b273d, metalness: 0.85, roughness: 0.28 })
    );
    const lampBulbMat = track(new THREE.MeshBasicMaterial({ color: 0xffd57a }));
    [
      [-6.5, -1.8, -2.5],
      [6.5, -1.8, -2.5],
      [-7.5, -1.8, 4.5],
      [7.5, -1.8, 4.5]
    ].forEach(([lx, ly, lz]) => {
      const poleGeo = track(new THREE.CylinderGeometry(0.06, 0.1, 4.4, 10));
      const pole = new THREE.Mesh(poleGeo, lampPoleMat);
      pole.position.set(lx, ly + 2.2, lz);
      scene.add(pole);

      const bulbGeo = track(new THREE.SphereGeometry(0.24, 14, 14));
      const bulb = new THREE.Mesh(bulbGeo, lampBulbMat);
      bulb.position.set(lx, ly + 4.5, lz);
      scene.add(bulb);
    });

    // Centerpiece: Obsidian & Gold Chess King + 3 Gyroscopic Gimbal Rings
    const centerpiece = new THREE.Group();
    centerpiece.position.set(0.9, 0.35, 0);

    const obsidianMat = track(
      new THREE.MeshStandardMaterial({ color: 0x11192e, metalness: 0.88, roughness: 0.18 })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4b952,
        metalness: 0.92,
        roughness: 0.16,
        emissive: 0x4a2e05,
        emissiveIntensity: 0.45
      })
    );

    const baseMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.25, 0.45, 32)), obsidianMat);
    baseMesh.position.y = -1.25;
    centerpiece.add(baseMesh);

    const collarMesh = new THREE.Mesh(track(new THREE.TorusGeometry(0.75, 0.06, 16, 48)), goldMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = -0.98;
    centerpiece.add(collarMesh);

    const bodyMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.72, 1.9, 32)), obsidianMat);
    bodyMesh.position.y = -0.05;
    centerpiece.add(bodyMesh);

    const crownMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 0.42, 0.48, 8)), goldMat);
    crownMesh.position.y = 1.08;
    centerpiece.add(crownMesh);

    const orbMesh = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.34, 0)), goldMat);
    orbMesh.position.y = 1.65;
    centerpiece.add(orbMesh);

    // 3 Nested Gyroscopic Gimbal Rings
    const gimbal1 = new THREE.Mesh(track(new THREE.TorusGeometry(2.05, 0.026, 12, 84)), goldMat);
    const gimbal2 = new THREE.Mesh(track(new THREE.TorusGeometry(2.45, 0.02, 12, 84)), goldMat);
    const gimbal3 = new THREE.Mesh(track(new THREE.TorusGeometry(2.85, 0.016, 12, 84)), goldMat);
    centerpiece.add(gimbal1, gimbal2, gimbal3);
    scene.add(centerpiece);

    // Orbiting 3D Role Tarot Cards
    const cardGroup = new THREE.Group();
    cardGroup.position.copy(centerpiece.position);
    const cardMeshes = [];
    const cardGeo = track(new THREE.BoxGeometry(1.55, 2.2, 0.06));
    const cardBackMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0f182d, metalness: 0.75, roughness: 0.28 })
    );
    const cardEdgeMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf4b952, metalness: 0.88, roughness: 0.22 })
    );

    CARD_DEFS.forEach((def, idx) => {
      const frontTex = track(createCardTexture(def));
      const frontMat = track(
        new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.3, metalness: 0.25 })
      );
      const card = new THREE.Mesh(cardGeo, [
        cardEdgeMat, cardEdgeMat, cardEdgeMat, cardEdgeMat, frontMat, cardBackMat
      ]);
      const angle = (idx / CARD_DEFS.length) * Math.PI * 2;
      card.userData = { baseAngle: angle, radius: 4.5, bobOffset: idx * 1.05 };
      cardGroup.add(card);
      cardMeshes.push(card);
    });
    scene.add(cardGroup);

    // Rising Golden Embers
    const emberCount = 200;
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 28;
      emberPos[i * 3 + 1] = Math.random() * 12 - 1.5;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const emberGeo = track(new THREE.BufferGeometry());
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
    const glowTex = track(createGlowTexture());
    const emberMat = track(
      new THREE.PointsMaterial({
        size: 0.3,
        map: glowTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const embers = new THREE.Points(emberGeo, emberMat);
    scene.add(embers);

    // Falling Noir Rain Particles
    const rainCount = 260;
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 32;
      rainPos[i * 3 + 1] = Math.random() * 14 - 1.5;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }
    const rainGeo = track(new THREE.BufferGeometry());
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainMat = track(
      new THREE.PointsMaterial({
        color: 0x93c5fd,
        size: 0.08,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
      })
    );
    const rain = new THREE.Points(rainGeo, rainMat);
    scene.add(rain);

    // Interactive Damping State
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let targetScroll = 0;
    let smoothScroll = 0;
    let lastPulseSeen = pulseRef.current;
    let pulseBoost = 0;

    const damp = (curr, target, lambda, dt) =>
      curr + (target - curr) * (1 - Math.exp(-lambda * dt));

    const updatePointer = (clientX, clientY) => {
      targetPointer.x = Math.max(-1, Math.min(1, (clientX / window.innerWidth) * 2 - 1));
      targetPointer.y = Math.max(-1, Math.min(1, -(clientY / window.innerHeight) * 2 + 1));
    };

    const onPointerMove = (e) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches?.[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onPointerDown = () => {
      shockProgress = 0;
      pulseBoost = 1;
    };
    const onDeviceOrientation = (e) => {
      if (e.gamma === null || e.beta === null) return;
      targetPointer.x = Math.max(-1, Math.min(1, e.gamma / 30));
      targetPointer.y = Math.max(-1, Math.min(1, (e.beta - 35) / 30));
    };
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("deviceorientation", onDeviceOrientation, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    const clock = new THREE.Clock();
    const camTargetPos = new THREE.Vector3();
    const lookTargetPos = new THREE.Vector3();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const motionScale = prefersReducedMotion ? 0.15 : 1;

      if (pulseRef.current !== lastPulseSeen) {
        lastPulseSeen = pulseRef.current;
        pulseBoost = 1;
        shockProgress = 0;
      }
      pulseBoost = damp(pulseBoost, 0, 4.5, dt);

      currentPointer.x = damp(currentPointer.x, targetPointer.x, 7.5, dt);
      currentPointer.y = damp(currentPointer.y, targetPointer.y, 7.5, dt);
      smoothScroll = damp(smoothScroll, targetScroll, 5.2, dt);

      // Spline camera flythrough + pointer parallax
      camPath.getPointAt(smoothScroll, camTargetPos);
      lookPath.getPointAt(smoothScroll, lookTargetPos);

      camera.position.set(
        camTargetPos.x + currentPointer.x * 2.1,
        camTargetPos.y + currentPointer.y * 0.95,
        camTargetPos.z
      );
      camera.lookAt(
        lookTargetPos.x + currentPointer.x * 0.45,
        lookTargetPos.y + currentPointer.y * 0.25,
        lookTargetPos.z
      );

      // Centerpiece & Gyroscopic Gimbal Rings
      centerpiece.rotation.y = elapsed * 0.28 * motionScale + currentPointer.x * 0.3 + pulseBoost * 0.45;
      orbMesh.rotation.y = -elapsed * 0.9 * motionScale;
      orbMesh.position.y = 1.65 + Math.sin(elapsed * 2.2) * 0.09 * motionScale;

      gimbal1.rotation.set(Math.PI * 0.35 + elapsed * 0.45 * motionScale, elapsed * 0.3 * motionScale, 0);
      gimbal2.rotation.set(-Math.PI * 0.25, elapsed * 0.38 * motionScale, elapsed * 0.22 * motionScale);
      gimbal3.rotation.set(elapsed * 0.2 * motionScale, -elapsed * 0.26 * motionScale, Math.PI * 0.4);

      // Orbiting Cards
      cardGroup.rotation.y = currentPointer.x * 0.14;
      cardGroup.rotation.x = currentPointer.y * 0.08;
      cardMeshes.forEach((card) => {
        const { baseAngle, radius, bobOffset } = card.userData;
        const a = baseAngle + elapsed * 0.16 * motionScale;
        card.position.x = Math.cos(a) * radius;
        card.position.z = Math.sin(a) * radius;
        card.position.y = 0.5 + Math.sin(elapsed * 1.5 + bobOffset) * 0.3 * motionScale;
        card.lookAt(camera.position.x * 0.45, card.position.y, camera.position.z);
      });

      // Plaza Rings & Shockwave
      plazaRings.forEach((r) => {
        r.rotation.z = elapsed * r.userData.speed * motionScale;
      });
      if (shockProgress < 1) {
        shockProgress = Math.min(1, shockProgress + dt * 1.35);
        const s = 1 + shockProgress * 18;
        shockwave.scale.set(s, s, 1);
        shockMat.opacity = (1 - shockProgress) * 0.65;
      }

      // Sweeping Searchlights
      searchlights.forEach((pivot) => {
        const p = pivot.userData.phase;
        pivot.rotation.z = Math.sin(elapsed * 0.45 * motionScale + p) * 0.35;
        pivot.rotation.x = Math.cos(elapsed * 0.35 * motionScale + p) * 0.2;
      });

      // Flickering City Windows
      windowStrips.forEach((strip) => {
        strip.material.opacity =
          strip.userData.baseOpacity + Math.sin(elapsed * 1.8 + strip.userData.seed) * 0.12;
      });

      // Embers & Rain
      const eAttr = emberGeo.getAttribute("position");
      for (let i = 0; i < emberCount; i++) {
        let ey = eAttr.getY(i) + 0.65 * dt * motionScale;
        if (ey > 10.5) ey = -1.5;
        eAttr.setY(i, ey);
      }
      eAttr.needsUpdate = true;

      const rAttr = rainGeo.getAttribute("position");
      for (let i = 0; i < rainCount; i++) {
        let ry = rAttr.getY(i) - 5.5 * dt * motionScale;
        if (ry < -1.8) ry = 12.0;
        rAttr.setY(i, ry);
      }
      rAttr.needsUpdate = true;

      goldRim.intensity = 26 + pulseBoost * 20;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("deviceorientation", onDeviceOrientation);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      disposables.forEach((item) => item.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="landing-3d-canvas" aria-hidden="true" />;
}

export default Landing3DScene;
