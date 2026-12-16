import { useEffect, useRef } from "react";
import * as THREE from "three";

const HERO_CARDS = [
  { title: "MAFIA", role: "Syndicate", accent: "#e63946", glyph: "♛", x: 2.35, y: 0.35, z: 0.6, rz: -0.14, ry: -0.32 },
  { title: "DETECTIVE", role: "Law & Order", accent: "#38bdf8", glyph: "⌖", x: 3.45, y: 0.1, z: -0.35, rz: -0.02, ry: -0.45 },
  { title: "DOCTOR", role: "Protector", accent: "#2dd4bf", glyph: "✚", x: 4.35, y: -0.25, z: -1.3, rz: 0.11, ry: -0.55 },
  { title: "HACKER", role: "Saboteur", accent: "#22c55e", glyph: "⌘", x: 1.45, y: -0.35, z: -0.6, rz: -0.24, ry: -0.18 }
];

function createBokehTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 238, 196, 0.95)");
  grad.addColorStop(0.3, "rgba(244, 185, 82, 0.35)");
  grad.addColorStop(1, "rgba(244, 185, 82, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createLuxuryCardTexture({ title, role, accent, glyph }) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");

  // Deep satin obsidian gradient
  const bg = ctx.createLinearGradient(0, 0, 512, 720);
  bg.addColorStop(0, "#141d33");
  bg.addColorStop(0.5, "#0b1120");
  bg.addColorStop(1, "#060a14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 720);

  // Soft radial accent aura
  const aura = ctx.createRadialGradient(256, 290, 20, 256, 290, 250);
  aura.addColorStop(0, `${accent}42`);
  aura.addColorStop(0.6, `${accent}12`);
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 512, 720);

  // Fine hairline gold & accent borders
  ctx.strokeStyle = "rgba(244, 185, 82, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 672);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, 436, 644);

  // Medallion ring
  ctx.beginPath();
  ctx.arc(256, 290, 108, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(8, 13, 26, 0.9)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(256, 290, 122, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(244, 185, 82, 0.38)";
  ctx.stroke();

  // Glyph
  ctx.fillStyle = "#f8f3eb";
  ctx.font = "bold 104px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(glyph, 256, 296);

  // Title & Role
  ctx.fillStyle = "#f8f3eb";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(title, 256, 488);

  ctx.fillStyle = accent;
  ctx.font = "600 22px sans-serif";
  ctx.fillText(role.toUpperCase(), 256, 536);

  // Subtle gold rule
  ctx.fillStyle = "rgba(244, 185, 82, 0.5)";
  ctx.fillRect(176, 578, 160, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    const onContextLost = (e) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(0, 0.2, 9.6);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Custom GLSL Atmospheric Shader Backdrop (smooth, organic noir gradient + subtle aurora wave)
    const backdropGeo = track(new THREE.PlaneGeometry(42, 26));
    const backdropMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uScroll: { value: 0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uScroll;
          varying vec2 vUv;

          void main() {
            vec2 uv = vUv;
            vec3 deepNight = vec3(0.024, 0.043, 0.09);
            vec3 midnightBlue = vec3(0.06, 0.11, 0.22);
            vec3 warmGold = vec3(0.75, 0.52, 0.18);
            vec3 crimson = vec3(0.55, 0.11, 0.17);

            float wave = sin(uv.x * 3.2 + uTime * 0.25) * cos(uv.y * 2.4 - uTime * 0.18);
            vec3 col = mix(deepNight, midnightBlue, smoothstep(0.0, 1.0, uv.y + wave * 0.08));

            vec2 goldCenter = vec2(0.72 + uPointer.x * 0.05, 0.56 - uScroll * 0.22 + uPointer.y * 0.04);
            float goldGlow = exp(-distance(uv, goldCenter) * 3.4);
            col += warmGold * goldGlow * 0.28;

            vec2 crimCenter = vec2(0.24 - uPointer.x * 0.04, 0.25 + uScroll * 0.15);
            float crimGlow = exp(-distance(uv, crimCenter) * 3.8);
            col += crimson * crimGlow * 0.16;

            gl_FragColor = vec4(col, 1.0);
          }
        `,
        depthWrite: false
      })
    );
    const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
    backdrop.position.set(0, 0, -12);
    scene.add(backdrop);

    // Studio Three-Point Lighting
    const ambient = new THREE.AmbientLight(0x9bb8e8, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const rimGold = new THREE.PointLight(0xf4b952, 18, 22, 1.6);
    rimGold.position.set(3.2, 2.2, 3.5);
    scene.add(rimGold);

    const rimCyan = new THREE.PointLight(0x38bdf8, 10, 20, 1.6);
    rimCyan.position.set(-4.5, -1.5, 4.0);
    scene.add(rimCyan);

    // Sculpted 3D Floating Card Fan (Right-side hero focal cluster)
    const deckGroup = new THREE.Group();
    const cardGeo = track(new THREE.BoxGeometry(2.05, 2.9, 0.055));
    const cardEdgeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4b952,
        metalness: 0.9,
        roughness: 0.2
      })
    );
    const cardBackMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b1224,
        metalness: 0.6,
        roughness: 0.35
      })
    );

    const cardMeshes = HERO_CARDS.map((def, idx) => {
      const frontTex = track(createLuxuryCardTexture(def));
      const frontMat = track(
        new THREE.MeshPhysicalMaterial({
          map: frontTex,
          roughness: 0.22,
          metalness: 0.18,
          clearcoat: 0.85,
          clearcoatRoughness: 0.18
        })
      );
      const mesh = new THREE.Mesh(cardGeo, [
        cardEdgeMat,
        cardEdgeMat,
        cardEdgeMat,
        cardEdgeMat,
        frontMat,
        cardBackMat
      ]);
      mesh.position.set(def.x, def.y, def.z);
      mesh.rotation.set(0.06, def.ry, def.rz);
      mesh.userData = {
        baseX: def.x,
        baseY: def.y,
        baseZ: def.z,
        baseRy: def.ry,
        baseRz: def.rz,
        phase: idx * 1.35
      };
      deckGroup.add(mesh);
      return mesh;
    });

    // Subtle thin orbital gold ring framing the card fan
    const frameRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.6, 0.015, 16, 120)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xf4b952,
          transparent: true,
          opacity: 0.28
        })
      )
    );
    frameRing.position.set(2.9, -0.05, -0.7);
    frameRing.rotation.set(0.35, -0.45, 0);
    deckGroup.add(frameRing);
    scene.add(deckGroup);

    // Subtle Soft Bokeh Dust Motes (sparse & atmospheric)
    const moteCount = 65;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 16;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const bokehTex = track(createBokehTexture());
    const moteMat = track(
      new THREE.PointsMaterial({
        size: 0.22,
        map: bokehTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Smooth Damping State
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
      pulseBoost = damp(pulseBoost, 0, 4.5, dt);

      currentPointer.x = damp(currentPointer.x, targetPointer.x, 6.5, dt);
      currentPointer.y = damp(currentPointer.y, targetPointer.y, 6.5, dt);
      smoothScroll = damp(smoothScroll, targetScroll, 5.5, dt);

      // Update GLSL shader uniforms
      backdropMat.uniforms.uTime.value = elapsed * motionScale;
      backdropMat.uniforms.uPointer.value.set(currentPointer.x, currentPointer.y);
      backdropMat.uniforms.uScroll.value = smoothScroll;

      // Composed studio camera parallax + gentle scroll drift
      const isNarrow = window.innerWidth < 860;
      const deckOffsetX = isNarrow ? -2.7 : 0;
      deckGroup.position.x = damp(deckGroup.position.x, deckOffsetX, 5, dt);
      deckGroup.position.y = smoothScroll * 1.4;
      deckGroup.rotation.y = currentPointer.x * 0.14 + smoothScroll * 0.25;
      deckGroup.rotation.x = currentPointer.y * 0.08;

      camera.position.x = currentPointer.x * 0.45;
      camera.position.y = 0.2 + currentPointer.y * 0.3 - smoothScroll * 0.6;
      camera.position.z = 9.6 - smoothScroll * 1.1;
      camera.lookAt(0, -smoothScroll * 0.3, 0);

      // Gentle breathing float on each card
      cardMeshes.forEach((card) => {
        const { baseY, baseRy, baseRz, phase } = card.userData;
        card.position.y = baseY + Math.sin(elapsed * 1.15 * motionScale + phase) * 0.11;
        card.rotation.y = baseRy + Math.sin(elapsed * 0.7 * motionScale + phase) * 0.04 + pulseBoost * 0.08;
        card.rotation.z = baseRz + Math.cos(elapsed * 0.6 * motionScale + phase) * 0.025;
      });

      frameRing.rotation.z = elapsed * 0.12 * motionScale;

      // Drift bokeh motes slowly
      const posAttr = moteGeo.getAttribute("position");
      for (let i = 0; i < moteCount; i++) {
        let my = posAttr.getY(i) + 0.18 * dt * motionScale;
        if (my > 5.2) my = -5.2;
        posAttr.setY(i, my);
      }
      posAttr.needsUpdate = true;

      rimGold.intensity = 18 + pulseBoost * 10;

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
