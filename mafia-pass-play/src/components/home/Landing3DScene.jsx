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

  // Obsidian card background
  const bg = ctx.createLinearGradient(0, 0, 256, 360);
  bg.addColorStop(0, "#111b33");
  bg.addColorStop(0.55, "#0a1122");
  bg.addColorStop(1, "#060b16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 360);

  // Subtle radial accent glow
  const glow = ctx.createRadialGradient(128, 150, 10, 128, 150, 130);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 360);

  // Outer gold/accent border
  ctx.strokeStyle = "rgba(244, 185, 82, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 336);

  ctx.strokeStyle = `${accent}99`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 216, 320);

  // Top & bottom corner diamonds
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

  // Emblem ring
  ctx.beginPath();
  ctx.arc(128, 148, 56, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(9, 17, 33, 0.85)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Glyph
  ctx.fillStyle = "#f5efe6";
  ctx.font = "bold 54px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(glyph, 128, 152);

  // Title
  ctx.fillStyle = "#f5efe6";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(title, 128, 248);

  // Subtitle
  ctx.fillStyle = accent;
  ctx.font = "600 13px sans-serif";
  ctx.fillText(subtitle, 128, 276);

  // Divider
  ctx.fillStyle = "rgba(244, 185, 82, 0.45)";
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
    renderer.toneMappingExposure = 1.1;
    const onContextLost = (e) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070d1a, 0.036);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 140);
    camera.position.set(0, 3.6, 13.5);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Lighting
    const ambient = new THREE.AmbientLight(0x88aadd, 0.55);
    scene.add(ambient);

    const moonLight = new THREE.DirectionalLight(0xcce2ff, 1.35);
    moonLight.position.set(10, 18, -12);
    scene.add(moonLight);

    const goldRim = new THREE.PointLight(0xf4b952, 24, 24, 1.6);
    goldRim.position.set(0, 3.2, 2.5);
    scene.add(goldRim);

    const crimsonRim = new THREE.PointLight(0xe63946, 14, 18, 1.7);
    crimsonRim.position.set(-5.5, 2.2, 3.5);
    scene.add(crimsonRim);

    const cyanRim = new THREE.PointLight(0x38bdf8, 12, 18, 1.7);
    cyanRim.position.set(5.5, 2.4, 3.5);
    scene.add(cyanRim);

    // Moon orb in background sky
    const moonGeo = track(new THREE.SphereGeometry(3.4, 32, 32));
    const moonMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.9
      })
    );
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(11, 11.5, -36);
    scene.add(moon);

    // Plaza Floor
    const floorGeo = track(new THREE.CircleGeometry(36, 64));
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0a1326,
        roughness: 0.35,
        metalness: 0.65
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.8;
    scene.add(floor);

    // Gold concentric rings on the plaza
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf4b952,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide
      })
    );
    [3.4, 5.2, 7.8].forEach((radius) => {
      const rGeo = track(new THREE.RingGeometry(radius - 0.04, radius, 64));
      const rMesh = new THREE.Mesh(rGeo, ringMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = -1.78;
      scene.add(rMesh);
    });

    // Stylized Noir City Skyline
    const cityGroup = new THREE.Group();
    const buildingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0d172c,
        roughness: 0.7,
        metalness: 0.3
      })
    );
    const windowGoldMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf4b952,
        transparent: true,
        opacity: 0.55
      })
    );
    const windowCoolMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.35
      })
    );

    const buildingCount = 30;
    for (let i = 0; i < buildingCount; i++) {
      const angle = (i / buildingCount) * Math.PI * 2;
      // Leave front corridor slightly more open
      const radius = 16 + (i % 3) * 3.5;
      const bWidth = 1.6 + ((i * 7) % 5) * 0.45;
      const bDepth = 1.6 + ((i * 5) % 4) * 0.45;
      const bHeight = 5 + ((i * 11) % 9) * 1.4;

      const bGeo = track(new THREE.BoxGeometry(bWidth, bHeight, bDepth));
      const bMesh = new THREE.Mesh(bGeo, buildingMat);
      bMesh.position.set(
        Math.cos(angle) * radius,
        -1.8 + bHeight / 2,
        Math.sin(angle) * radius - 3
      );
      bMesh.lookAt(0, bMesh.position.y, 0);
      cityGroup.add(bMesh);

      // Add glowing window strip on front face
      if (i % 2 === 0) {
        const stripGeo = track(
          new THREE.PlaneGeometry(bWidth * 0.55, bHeight * 0.65)
        );
        const strip = new THREE.Mesh(
          stripGeo,
          i % 4 === 0 ? windowGoldMat : windowCoolMat
        );
        strip.position.set(0, 0.2, bDepth / 2 + 0.02);
        bMesh.add(strip);
      }
    }
    scene.add(cityGroup);

    // 4 Vintage Streetlamps around the square
    const lampPoleMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1b273d,
        metalness: 0.8,
        roughness: 0.3
      })
    );
    const lampBulbMat = track(
      new THREE.MeshBasicMaterial({ color: 0xffd57a })
    );
    const lampPositions = [
      [-6.5, -1.8, -2.5],
      [6.5, -1.8, -2.5],
      [-7.5, -1.8, 4.5],
      [7.5, -1.8, 4.5]
    ];
    lampPositions.forEach(([lx, ly, lz]) => {
      const poleGeo = track(new THREE.CylinderGeometry(0.06, 0.1, 4.4, 10));
      const pole = new THREE.Mesh(poleGeo, lampPoleMat);
      pole.position.set(lx, ly + 2.2, lz);
      scene.add(pole);

      const bulbGeo = track(new THREE.SphereGeometry(0.22, 14, 14));
      const bulb = new THREE.Mesh(bulbGeo, lampBulbMat);
      bulb.position.set(lx, ly + 4.5, lz);
      scene.add(bulb);
    });

    // Centerpiece: Obsidian & Gold Chess King / Mafia Crest
    const centerpiece = new THREE.Group();
    centerpiece.position.set(0, 0.3, 0);

    const obsidianMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x11192e,
        metalness: 0.85,
        roughness: 0.2
      })
    );
    const goldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4b952,
        metalness: 0.9,
        roughness: 0.18,
        emissive: 0x4a2e05,
        emissiveIntensity: 0.4
      })
    );

    const baseGeo = track(new THREE.CylinderGeometry(0.95, 1.25, 0.45, 32));
    const baseMesh = new THREE.Mesh(baseGeo, obsidianMat);
    baseMesh.position.y = -1.25;
    centerpiece.add(baseMesh);

    const collarGeo = track(new THREE.TorusGeometry(0.75, 0.06, 16, 48));
    const collarMesh = new THREE.Mesh(collarGeo, goldMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = -0.98;
    centerpiece.add(collarMesh);

    const bodyGeo = track(new THREE.CylinderGeometry(0.42, 0.72, 1.9, 32));
    const bodyMesh = new THREE.Mesh(bodyGeo, obsidianMat);
    bodyMesh.position.y = -0.05;
    centerpiece.add(bodyMesh);

    const crownGeo = track(new THREE.CylinderGeometry(0.65, 0.42, 0.48, 8));
    const crownMesh = new THREE.Mesh(crownGeo, goldMat);
    crownMesh.position.y = 1.08;
    centerpiece.add(crownMesh);

    const orbGeo = track(new THREE.OctahedronGeometry(0.32, 0));
    const orbMesh = new THREE.Mesh(orbGeo, goldMat);
    orbMesh.position.y = 1.62;
    centerpiece.add(orbMesh);

    // Floating orbital halo around centerpiece
    const haloGeo = track(new THREE.TorusGeometry(2.15, 0.025, 12, 80));
    const haloMesh = new THREE.Mesh(haloGeo, goldMat);
    haloMesh.rotation.x = Math.PI * 0.42;
    haloMesh.rotation.y = 0.25;
    centerpiece.add(haloMesh);

    scene.add(centerpiece);

    // Orbiting 3D Role Tarot Cards
    const cardGroup = new THREE.Group();
    const cardMeshes = [];
    const cardGeo = track(new THREE.BoxGeometry(1.55, 2.2, 0.06));
    const cardBackMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0f182d,
        metalness: 0.7,
        roughness: 0.3
      })
    );
    const cardEdgeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4b952,
        metalness: 0.85,
        roughness: 0.25
      })
    );

    CARD_DEFS.forEach((def, idx) => {
      const frontTex = track(createCardTexture(def));
      const frontMat = track(
        new THREE.MeshStandardMaterial({
          map: frontTex,
          roughness: 0.32,
          metalness: 0.25
        })
      );

      const materials = [
        cardEdgeMat,
        cardEdgeMat,
        cardEdgeMat,
        cardEdgeMat,
        frontMat,
        cardBackMat
      ];

      const card = new THREE.Mesh(cardGeo, materials);
      const angle = (idx / CARD_DEFS.length) * Math.PI * 2;
      const radius = 4.6;
      card.userData = {
        baseAngle: angle,
        radius,
        bobOffset: idx * 1.1
      };
      card.position.set(
        Math.cos(angle) * radius,
        0.5 + Math.sin(idx) * 0.4,
        Math.sin(angle) * radius
      );
      cardGroup.add(card);
      cardMeshes.push(card);
    });
    scene.add(cardGroup);

    // Floating Golden Embers / Moonlight Dust
    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = Math.random() * 11 - 1.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    const glowTex = track(createGlowTexture());
    const particleMat = track(
      new THREE.PointsMaterial({
        size: 0.28,
        map: glowTex,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Interactive state with delta-time exponential damping
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let targetScroll = 0;
    let smoothScroll = 0;
    let lastPulseSeen = pulseRef.current;
    let pulseBoost = 0;

    const damp = (curr, target, lambda, dt) =>
      curr + (target - curr) * (1 - Math.exp(-lambda * dt));

    const updatePointer = (clientX, clientY) => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      targetPointer.x = Math.max(-1, Math.min(1, nx));
      targetPointer.y = Math.max(-1, Math.min(1, ny));
    };

    const onPointerMove = (e) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onTouchMove = (e) => {
      if (e.touches?.[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onDeviceOrientation = (e) => {
      if (e.gamma === null || e.beta === null) return;
      targetPointer.x = Math.max(-1, Math.min(1, e.gamma / 30));
      targetPointer.y = Math.max(-1, Math.min(1, (e.beta - 35) / 30));
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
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
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("deviceorientation", onDeviceOrientation, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (pulseRef.current !== lastPulseSeen) {
        lastPulseSeen = pulseRef.current;
        pulseBoost = 1;
      }
      pulseBoost = damp(pulseBoost, 0, 5, dt);

      const motionScale = prefersReducedMotion ? 0.15 : 1;

      currentPointer.x = damp(currentPointer.x, targetPointer.x, 7.5, dt);
      currentPointer.y = damp(currentPointer.y, targetPointer.y, 7.5, dt);
      smoothScroll = damp(smoothScroll, targetScroll, 6.0, dt);

      // Camera parallax + scroll dolly
      camera.position.x = currentPointer.x * 2.4;
      camera.position.y =
        3.4 + currentPointer.y * 1.1 - smoothScroll * 1.4;
      camera.position.z = 13.2 - smoothScroll * 3.4;
      camera.lookAt(
        currentPointer.x * 0.45,
        0.35 + currentPointer.y * 0.25 - smoothScroll * 0.55,
        0
      );

      // Responsive centerpiece & card ring tilt
      centerpiece.rotation.y = elapsed * 0.28 * motionScale + currentPointer.x * 0.35 + pulseBoost * 0.4;
      centerpiece.rotation.z = -currentPointer.x * 0.06;
      centerpiece.rotation.x = currentPointer.y * 0.05;
      orbMesh.rotation.y = -elapsed * 0.8 * motionScale;
      orbMesh.position.y = 1.62 + Math.sin(elapsed * 2.1) * 0.08 * motionScale;
      haloMesh.rotation.z = elapsed * 0.4 * motionScale;

      cardGroup.rotation.y = currentPointer.x * 0.14;
      cardGroup.rotation.x = currentPointer.y * 0.07;

      // Orbiting cards
      cardMeshes.forEach((card) => {
        const { baseAngle, radius, bobOffset } = card.userData;
        const a = baseAngle + elapsed * 0.14 * motionScale;
        card.position.x = Math.cos(a) * radius;
        card.position.z = Math.sin(a) * radius;
        card.position.y =
          0.55 + Math.sin(elapsed * 1.4 + bobOffset) * 0.26 * motionScale;
        card.lookAt(camera.position.x * 0.4, card.position.y, camera.position.z);
      });

      // Drift particles upward
      const posAttr = particleGeo.getAttribute("position");
      for (let i = 0; i < particleCount; i++) {
        let py = posAttr.getY(i) + 0.55 * dt * motionScale;
        if (py > 9.5) py = -1.5;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = elapsed * 0.02 * motionScale + currentPointer.x * 0.06;

      goldRim.intensity = 24 + pulseBoost * 18;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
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
