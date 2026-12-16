import { useEffect, useRef } from "react";
import * as THREE from "three";

function createMistTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 220, 210, 0.45)");
  grad.addColorStop(0.45, "rgba(220, 60, 70, 0.14)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createCobbleNormalMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#1a1822";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle wet cobblestone grid
  for (let row = 0; row < 16; row++) {
    const offset = (row % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + offset + 2;
      const y = row * 16 + 2;
      const shade = 28 + ((row * 7 + col * 13) % 18);
      ctx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade + 6})`;
      ctx.fillRect(x, y, 28, 12);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 18);
  tex.needsUpdate = true;
  return tex;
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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const onContextLost = (e) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06050b);
    scene.fog = new THREE.FogExp2(0x08060e, 0.038);

    // Wide, un-zoomed perspective looking down the alley toward the distant town
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0.55, 2.05, 11.2);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // =========================================
    // 1. ALLEY GROUND (Wet Cobblestones receiving shadows)
    // =========================================
    const cobbleTex = track(createCobbleNormalMap());
    const groundGeo = track(new THREE.PlaneGeometry(46, 58));
    const groundMat = track(
      new THREE.MeshStandardMaterial({
        map: cobbleTex,
        color: 0x262230,
        roughness: 0.34,
        metalness: 0.42
      })
    );
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -10);
    ground.receiveShadow = true;
    scene.add(ground);

    // =========================================
    // 2. ALLEY WALLS & ARCHITECTURAL SILHOUETTES
    // =========================================
    const wallMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x15131c,
        roughness: 0.88,
        metalness: 0.1
      })
    );
    const trimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0d0c12,
        roughness: 0.75,
        metalness: 0.2
      })
    );

    const buildAlleySide = (sideSign) => {
      const group = new THREE.Group();
      const xBase = sideSign * 4.4;

      // 3 stepped building blocks forming the alley corridor (from z=10 to z=-10)
      const segments = [
        { z: 6.0, len: 8.5, h: 9.5, w: 3.2 },
        { z: -2.2, len: 7.5, h: 11.2, w: 3.4 },
        { z: -9.0, len: 5.8, h: 8.4, w: 3.0 }
      ];

      segments.forEach((seg, idx) => {
        const bMesh = new THREE.Mesh(
          track(new THREE.BoxGeometry(seg.w, seg.h, seg.len)),
          wallMat
        );
        bMesh.position.set(xBase + sideSign * (seg.w / 2), seg.h / 2, seg.z);
        bMesh.castShadow = true;
        bMesh.receiveShadow = true;
        group.add(bMesh);

        // Cornice ledge near roofline
        const ledge = new THREE.Mesh(
          track(new THREE.BoxGeometry(seg.w + 0.3, 0.28, seg.len + 0.15)),
          trimMat
        );
        ledge.position.set(xBase + sideSign * (seg.w / 2), seg.h - 0.3, seg.z);
        group.add(ledge);

        // Balcony / fire-escape overhang
        if (idx < 2) {
          const balcony = new THREE.Mesh(
            track(new THREE.BoxGeometry(0.95, 0.14, 2.8)),
            trimMat
          );
          balcony.position.set(xBase - sideSign * 0.4, 4.4 + idx * 1.4, seg.z);
          balcony.castShadow = true;
          group.add(balcony);
        }
      });

      // Alleyway crates/barrel silhouettes near the wall
      const crate = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.95, 0.9, 0.95)),
        trimMat
      );
      crate.position.set(xBase - sideSign * 0.55, 0.45, sideSign > 0 ? 1.8 : -4.2);
      crate.rotation.y = sideSign * 0.22;
      crate.castShadow = true;
      crate.receiveShadow = true;
      group.add(crate);

      return group;
    };

    scene.add(buildAlleySide(-1));
    scene.add(buildAlleySide(1));

    // =========================================
    // 3. DISTANT TOWN VISIBLE AT THE END OF THE ALLEY
    // =========================================
    const townGroup = new THREE.Group();
    const townBuildingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x10182b,
        roughness: 0.75,
        metalness: 0.25
      })
    );
    const warmWindowMat = track(
      new THREE.MeshBasicMaterial({ color: 0xf4b952, transparent: true, opacity: 0.75 })
    );
    const coolWindowMat = track(
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.4 })
    );

    const townTowers = [
      { x: -4.2, z: -20, w: 3.4, h: 11, d: 3.2, warm: true },
      { x: -0.6, z: -24, w: 3.8, h: 15.5, d: 3.4, warm: true, spire: true },
      { x: 3.5, z: -21, w: 3.6, h: 10.5, d: 3.0, warm: false },
      { x: 1.6, z: -17.5, w: 2.6, h: 7.5, d: 2.6, warm: true }
    ];

    townTowers.forEach((t, idx) => {
      const mesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(t.w, t.h, t.d)),
        townBuildingMat
      );
      mesh.position.set(t.x, t.h / 2, t.z);
      townGroup.add(mesh);

      if (t.spire) {
        const spire = new THREE.Mesh(
          track(new THREE.ConeGeometry(1.1, 3.6, 4)),
          townBuildingMat
        );
        spire.position.set(t.x, t.h + 1.8, t.z);
        spire.rotation.y = Math.PI / 4;
        townGroup.add(spire);
      }

      // Lit town windows visible down the alley
      for (let w = 0; w < 3; w++) {
        const win = new THREE.Mesh(
          track(new THREE.PlaneGeometry(0.45, 0.75)),
          t.warm ? warmWindowMat : coolWindowMat
        );
        win.position.set(
          t.x + (w - 1) * 0.85,
          3.2 + (idx % 2) * 1.4 + (w % 2) * 1.2,
          t.z + t.d / 2 + 0.04
        );
        townGroup.add(win);
      }
    });

    // Warm Town Streetlamp at the alley exit
    const townLampLight = new THREE.PointLight(0xf4b952, 24, 18, 1.5);
    townLampLight.position.set(1.2, 4.2, -14.5);
    scene.add(townLampLight);

    const townLampBulb = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.18, 12, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0xffe29a }))
    );
    townLampBulb.position.copy(townLampLight.position);
    townGroup.add(townLampBulb);

    const townPole = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.05, 0.08, 4.2, 8)),
      trimMat
    );
    townPole.position.set(1.2, 2.1, -14.5);
    townGroup.add(townPole);

    // Moon above the distant town
    const moon = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.4, 28, 28)),
      track(new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.72 }))
    );
    moon.position.set(-2.5, 13.5, -42);
    townGroup.add(moon);

    scene.add(townGroup);

    // =========================================
    // 4. DIM RED ALLEY LIGHTING
    // =========================================
    const ambient = new THREE.AmbientLight(0x281a2e, 0.55);
    scene.add(ambient);

    // Dim red wall sconce inside the alley
    const redAlleyLight = new THREE.PointLight(0xe11d48, 18, 17, 1.5);
    redAlleyLight.position.set(-4.05, 3.6, -1.5);
    scene.add(redAlleyLight);

    const redFixture = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.15, 12, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0xff3b5c }))
    );
    redFixture.position.copy(redAlleyLight.position);
    scene.add(redFixture);

    // Secondary soft red bounce near foreground
    const redForegroundLight = new THREE.PointLight(0xb91c1c, 10, 14, 1.6);
    redForegroundLight.position.set(3.8, 2.8, 4.5);
    scene.add(redForegroundLight);

    // =========================================
    // 5. LOOMING SHADOWY FIGURE (SEEN BY GROUND SHADOW ONLY)
    // =========================================
    // Positioned to the right-foreground, invisible to color buffer (colorWrite: false),
    // while casting a long, unmistakable fedora-and-trenchcoat shadow across the red-lit alley floor!
    const shadowCasterMat = track(
      new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: false
      })
    );

    const figureGroup = new THREE.Group();
    // Place figure on the right side near the foreground
    figureGroup.position.set(3.1, 0, 5.4);
    figureGroup.rotation.y = -0.75;

    const addShadowPart = (geo, x, y, z) => {
      const m = new THREE.Mesh(track(geo), shadowCasterMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      figureGroup.add(m);
      return m;
    };

    // Trenchcoat torso & legs
    addShadowPart(new THREE.CylinderGeometry(0.32, 0.52, 1.35, 14), 0, 0.68, 0);
    // Broad coat shoulders
    addShadowPart(new THREE.BoxGeometry(0.92, 0.34, 0.36), 0, 1.36, 0);
    // Head
    addShadowPart(new THREE.SphereGeometry(0.21, 14, 14), 0, 1.72, 0);
    // Fedora brim & crown
    addShadowPart(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 18), 0, 1.85, 0);
    addShadowPart(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 16), 0, 1.97, 0);

    scene.add(figureGroup);

    // Dedicated SpotLight behind the invisible figure, projecting its long looming shadow
    // diagonally across the red-lit alley floor toward the center-left!
    const shadowSpot = new THREE.SpotLight(0xff4d6d, 38, 22, Math.PI * 0.28, 0.65, 1.3);
    shadowSpot.position.set(5.4, 2.5, 7.6);
    shadowSpot.target.position.set(-0.8, 0, 0.5);
    shadowSpot.castShadow = true;
    shadowSpot.shadow.mapSize.width = 1024;
    shadowSpot.shadow.mapSize.height = 1024;
    shadowSpot.shadow.camera.near = 0.5;
    shadowSpot.shadow.camera.far = 22;
    shadowSpot.shadow.bias = -0.0005;
    scene.add(shadowSpot);
    scene.add(shadowSpot.target);

    // =========================================
    // 6. SUBTLE DRIFTING ALLEY MIST MOTES
    // =========================================
    const mistCount = 90;
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (Math.random() - 0.5) * 8;
      mistPos[i * 3 + 1] = Math.random() * 4.5 + 0.2;
      mistPos[i * 3 + 2] = Math.random() * 20 - 12;
    }
    const mistGeo = track(new THREE.BufferGeometry());
    mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));
    const mistTex = track(createMistTexture());
    const mistMat = track(
      new THREE.PointsMaterial({
        size: 0.35,
        map: mistTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const mist = new THREE.Points(mistGeo, mistMat);
    scene.add(mist);

    // Smooth Pointer & Scroll Damping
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
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const motionScale = prefersReducedMotion ? 0.15 : 1;

      if (pulseRef.current !== lastPulseSeen) {
        lastPulseSeen = pulseRef.current;
        pulseBoost = 1;
      }
      pulseBoost = damp(pulseBoost, 0, 4.0, dt);

      currentPointer.x = damp(currentPointer.x, targetPointer.x, 5.5, dt);
      currentPointer.y = damp(currentPointer.y, targetPointer.y, 5.5, dt);
      smoothScroll = damp(smoothScroll, targetScroll, 4.8, dt);

      // Composed camera: un-zoomed wide alley perspective that slowly creeps deeper on scroll
      camera.position.x = 0.55 + currentPointer.x * 0.55;
      camera.position.y = 2.05 + currentPointer.y * 0.35 - smoothScroll * 0.25;
      camera.position.z = 11.2 - smoothScroll * 3.2;
      camera.lookAt(
        currentPointer.x * 0.35,
        1.15 + currentPointer.y * 0.25,
        -12
      );

      // Subtle looming shadow breath & eerie red light flicker
      figureGroup.rotation.z = Math.sin(elapsed * 0.9 * motionScale) * 0.035;
      figureGroup.position.x = 3.1 + Math.sin(elapsed * 0.55 * motionScale) * 0.06;

      const redFlicker = 1 + Math.sin(elapsed * 5.2) * 0.04 + Math.sin(elapsed * 13.7) * 0.025;
      redAlleyLight.intensity = 18 * redFlicker + pulseBoost * 8;
      shadowSpot.intensity = 38 + pulseBoost * 14;

      // Drift mist motes gently
      const mAttr = mistGeo.getAttribute("position");
      for (let i = 0; i < mistCount; i++) {
        let mz = mAttr.getZ(i) + 0.35 * dt * motionScale;
        if (mz > 8) mz = -12;
        mAttr.setZ(i, mz);
      }
      mAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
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
