import { useEffect, useRef } from "react";
import * as THREE from "three";
import alleyArtUrl from "../../assets/background/Alley_3D_Noir.jpg";

function createMistTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 225, 215, 0.55)");
  grad.addColorStop(0.45, "rgba(225, 45, 65, 0.16)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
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
    renderer.toneMappingExposure = 1.06;
    const onContextLost = (e) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05040a);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, 10);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Load high-resolution 16:9 noir alley artwork
    const textureLoader = new THREE.TextureLoader();
    const alleyTexture = track(textureLoader.load(alleyArtUrl));
    alleyTexture.colorSpace = THREE.SRGBColorSpace;
    alleyTexture.minFilter = THREE.LinearMipmapLinearFilter;
    alleyTexture.magFilter = THREE.LinearFilter;
    alleyTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // 3D Depth-Curved Alley Mesh + Custom GLSL Volumetric Red Glow & Wet Puddle Shader
    const alleyGeo = track(new THREE.PlaneGeometry(16, 9, 64, 40));
    const alleyMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: alleyTexture },
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uScroll: { value: 0 },
          uPulse: { value: 0 }
        },
        vertexShader: `
          uniform vec2 uPointer;
          uniform float uScroll;
          varying vec2 vUv;

          void main() {
            vUv = uv;
            vec3 pos = position;

            // Recess the center vanishing point (distant town) deeper in Z
            // while bringing left/right walls & foreground floor closer for true 3D tunnel parallax
            vec2 centered = uv - vec2(0.5, 0.54);
            float radial = length(centered);
            float tunnelDepth = exp(-radial * radial * 5.5) * 2.6;
            pos.z -= tunnelDepth;

            // Subtle ground forward slope in the lower foreground
            float fg = smoothstep(0.45, 0.0, uv.y);
            pos.z += fg * 0.75;

            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uScroll;
          uniform float uPulse;
          varying vec2 vUv;

          void main() {
            // Subtle depth-based UV parallax
            vec2 centered = vUv - vec2(0.5, 0.54);
            float depthMask = exp(-dot(centered, centered) * 4.5);
            vec2 parallaxUv = vUv + uPointer * (0.014 * (1.0 - depthMask));

            // Gentle wet-cobblestone ripple shimmer in the lower alley floor
            float floorMask = smoothstep(0.42, 0.05, vUv.y);
            float ripple = sin(vUv.y * 95.0 - uTime * 2.2) * cos(vUv.x * 45.0 + uTime * 1.1);
            parallaxUv.x += ripple * 0.0008 * floorMask;

            vec4 tex = texture2D(uMap, clamp(parallaxUv, 0.002, 0.998));
            vec3 col = tex.rgb;

            // Subtle flickering dim red alley light pulse on the left wall & wet puddles
            float flicker = 0.94 + 0.06 * sin(uTime * 4.7) + 0.03 * sin(uTime * 11.3);
            vec2 redSource = vec2(0.22, 0.48);
            float redAura = exp(-distance(vUv, redSource) * 3.2);
            col += vec3(0.42, 0.03, 0.07) * redAura * (0.22 * flicker + uPulse * 0.25);

            // Soft vignette for crisp UI legibility
            float vig = smoothstep(1.05, 0.35, length(vUv - 0.5) * 1.35);
            col *= mix(0.72, 1.0, vig);

            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    );

    const alleyMesh = new THREE.Mesh(alleyGeo, alleyMat);
    scene.add(alleyMesh);

    // Multi-plane 3D Alley Mist Motes
    const mistCount = 85;
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (Math.random() - 0.5) * 16;
      mistPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      mistPos[i * 3 + 2] = Math.random() * 4.5 + 0.8;
    }
    const mistGeo = track(new THREE.BufferGeometry());
    mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));
    const mistTex = track(createMistTexture());
    const mistMat = track(
      new THREE.PointsMaterial({
        size: 0.32,
        map: mistTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const mist = new THREE.Points(mistGeo, mistMat);
    scene.add(mist);

    // Subtle 3D Falling Noir Rain Streaks
    const rainCount = 140;
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 18;
      rainPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      rainPos[i * 3 + 2] = Math.random() * 5 + 1.2;
    }
    const rainGeo = track(new THREE.BufferGeometry());
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainMat = track(
      new THREE.PointsMaterial({
        color: 0xdbeafe,
        size: 0.045,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      })
    );
    const rain = new THREE.Points(rainGeo, rainMat);
    scene.add(rain);

    // Fit alley plane to cover viewport cleanly without over-zooming
    const updateCoverScale = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const dist = camera.position.z;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const visibleHeight = 2 * Math.tan(vFov / 2) * dist;
      const visibleWidth = visibleHeight * camera.aspect;

      const planeW = 16;
      const planeH = 9;
      const scale = Math.max(visibleWidth / planeW, visibleHeight / planeH) * 1.09;
      alleyMesh.scale.set(scale, scale, 1);
    };

    updateCoverScale();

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

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateCoverScale);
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

      alleyMat.uniforms.uTime.value = elapsed * motionScale;
      alleyMat.uniforms.uPointer.value.set(currentPointer.x, currentPointer.y);
      alleyMat.uniforms.uScroll.value = smoothScroll;
      alleyMat.uniforms.uPulse.value = pulseBoost;

      // Subtle 3D camera parallax + gentle scroll creep down the alley
      camera.position.x = currentPointer.x * 0.28;
      camera.position.y = currentPointer.y * 0.18;
      camera.position.z = 10.0 - smoothScroll * 0.75;
      camera.lookAt(currentPointer.x * 0.12, currentPointer.y * 0.08, 0);

      // Drift mist & rain in 3D foreground space
      const mAttr = mistGeo.getAttribute("position");
      for (let i = 0; i < mistCount; i++) {
        let mx = mAttr.getX(i) + 0.18 * dt * motionScale;
        if (mx > 8) mx = -8;
        mAttr.setX(i, mx);
      }
      mAttr.needsUpdate = true;

      const rAttr = rainGeo.getAttribute("position");
      for (let i = 0; i < rainCount; i++) {
        let ry = rAttr.getY(i) - 4.2 * dt * motionScale;
        let rx = rAttr.getX(i) - 0.55 * dt * motionScale;
        if (ry < -5) ry = 5;
        if (rx < -9) rx = 9;
        rAttr.setY(i, ry);
        rAttr.setX(i, rx);
      }
      rAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateCoverScale);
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
