/* ==========================================================================
   LALAN — Interactive 3D Hero Sculpture (Three.js PBR + Transparent Canvas)
   Recreates a Blender Cycles X brushed-titanium & obsidian crystal sculpture
   ========================================================================== */

(function () {
  "use strict";

  const canvas = document.getElementById("hero-3d-canvas");
  const stage = document.getElementById("hero-3d-stage");
  if (!canvas || !stage) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initCanvas2DFallback() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ];
    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];

    let angleY = 0.4;
    let angleX = 0.28;
    let width = 400;
    let height = 400;

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(200, rect.width);
      height = Math.max(200, rect.height);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(v, scale) {
      const cosY = Math.cos(angleY), sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
      const x1 = v[0] * cosY - v[2] * sinY;
      const z1 = v[0] * sinY + v[2] * cosY;
      const y2 = v[1] * cosX - z1 * sinX;
      const z2 = v[1] * sinX + z1 * cosX;
      const perspective = 5 / (5 - z2 * 0.55);
      return {
        x: width / 2 + x1 * scale * perspective,
        y: height / 2 + y2 * scale * perspective,
        z: z2
      };
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      const scale = Math.min(width, height) * 0.16;
      const floatY = prefersReducedMotion ? 0 : Math.sin(time * 0.0014) * 8;
      const projected = rawVerts.map((v) => {
        const p = project(v, scale);
        p.y += floatY;
        return p;
      });

      const sorted = faces
        .map((f) => {
          const a = projected[f[0]], b = projected[f[1]], c = projected[f[2]];
          const avgZ = (a.z + b.z + c.z) / 3;
          return { a, b, c, avgZ };
        })
        .sort((f1, f2) => f1.avgZ - f2.avgZ);

      sorted.forEach(({ a, b, c, avgZ }) => {
        const shade = Math.max(12, Math.min(68, Math.round(28 + avgZ * 18)));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.closePath();
        ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
        ctx.fill();
        ctx.strokeStyle = avgZ > 0.35 ? "rgba(153, 234, 72, 0.45)" : "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      if (!prefersReducedMotion) {
        angleY += 0.008;
        requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  function createBrushedMetalTexture() {
    const texCanvas = document.createElement("canvas");
    texCanvas.width = 256;
    texCanvas.height = 256;
    const ctx = texCanvas.getContext("2d");

    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y++) {
      const v = 110 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
      ctx.fillRect(0, y, 256, 1);
    }

    const texture = new THREE.CanvasTexture(texCanvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 2);
    return texture;
  }

  function createStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x13161b);

    const panelGeo = new THREE.PlaneGeometry(10, 10);

    // Top overhead softbox
    const topLight = new THREE.Mesh(
      panelGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    topLight.position.set(0, 7, 1);
    topLight.rotation.x = Math.PI / 2;
    topLight.scale.set(1.4, 1.0, 1);
    envScene.add(topLight);

    // Front-left key softbox
    const keyPanel = new THREE.Mesh(
      panelGeo,
      new THREE.MeshBasicMaterial({ color: 0xf4f7ff, side: THREE.DoubleSide })
    );
    keyPanel.position.set(-7, 2.5, 5);
    keyPanel.lookAt(0, 0, 0);
    keyPanel.scale.set(0.9, 1.2, 1);
    envScene.add(keyPanel);

    // Right lime Cycles-style accent strip
    const limeStrip = new THREE.Mesh(
      panelGeo,
      new THREE.MeshBasicMaterial({ color: 0x99ea48, side: THREE.DoubleSide })
    );
    limeStrip.position.set(7.5, 0.5, -1.5);
    limeStrip.lookAt(0, 0, 0);
    limeStrip.scale.set(0.32, 1.5, 1);
    envScene.add(limeStrip);

    // Cool rear rim strip
    const coolStrip = new THREE.Mesh(
      panelGeo,
      new THREE.MeshBasicMaterial({ color: 0xd0e2ff, side: THREE.DoubleSide })
    );
    coolStrip.position.set(-4, -3, -7);
    coolStrip.lookAt(0, 0, 0);
    coolStrip.scale.set(1.1, 0.5, 1);
    envScene.add(coolStrip);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  function initThreeScene() {
    if (typeof THREE === "undefined") {
      initCanvas2DFallback();
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (_err) {
      initCanvas2DFallback();
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.1, 7.6);

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    keyLight.position.set(-4.5, 5.5, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9e8ff, 0.85);
    fillLight.position.set(5, -2.5, 4);
    scene.add(fillLight);

    const limeRim = new THREE.PointLight(0x99ea48, 2.4, 14);
    limeRim.position.set(3.2, 1.2, -2.2);
    scene.add(limeRim);

    // Materials
    const brushedTex = createBrushedMetalTexture();

    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x4b5159,
      metalness: 0.92,
      roughness: 0.28,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.012,
      envMapIntensity: 1.85
    });

    const hexFrameMat = new THREE.MeshStandardMaterial({
      color: 0x353a41,
      metalness: 0.88,
      roughness: 0.34,
      flatShading: true,
      envMapIntensity: 1.6
    });

    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x090b0f,
      metalness: 0.72,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
      flatShading: true,
      envMapIntensity: 2.35
    });

    const limeOrbitMat = new THREE.MeshStandardMaterial({
      color: 0x99ea48,
      emissive: 0x99ea48,
      emissiveIntensity: 0.75,
      metalness: 0.3,
      roughness: 0.25
    });

    // Root & Interactive Pivot
    const sculptureRoot = new THREE.Group();
    scene.add(sculptureRoot);

    const coreGroup = new THREE.Group();
    sculptureRoot.add(coreGroup);

    // 1. Main Brushed Titanium Torus
    const mainTorus = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.26, 48, 140),
      brushedTitaniumMat
    );
    mainTorus.rotation.set(0.32, -0.42, 0.18);
    coreGroup.add(mainTorus);

    // 2. Interlocking Hexagonal Mechanical Frame
    const hexFrame = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.145, 6, 6),
      hexFrameMat
    );
    hexFrame.rotation.set(1.18, 0.45, -0.32);
    coreGroup.add(hexFrame);

    // 3. Central Faceted Obsidian Polyhedron Cluster (matches Blender Cycles composition)
    const crystalCluster = new THREE.Group();
    coreGroup.add(crystalCluster);

    const mainCrystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 0), obsidianMat);
    mainCrystal.position.set(-0.34, 0.22, 0.18);
    mainCrystal.rotation.set(0.5, 0.8, 0.2);
    crystalCluster.add(mainCrystal);

    const rightCrystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 0), obsidianMat);
    rightCrystal.position.set(0.68, 0.24, -0.18);
    rightCrystal.rotation.set(-0.4, 0.6, 0.9);
    crystalCluster.add(rightCrystal);

    const bottomCrystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 0), obsidianMat);
    bottomCrystal.position.set(0.18, -0.78, -0.14);
    bottomCrystal.rotation.set(0.9, -0.3, 0.4);
    crystalCluster.add(bottomCrystal);

    // 4. Precision Lime Orbital Ring + Steel Counter-Ring
    const limeOrbitGroup = new THREE.Group();
    limeOrbitGroup.rotation.set(0.95, 0.35, -0.4);
    sculptureRoot.add(limeOrbitGroup);

    const limeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.78, 0.013, 14, 140),
      limeOrbitMat
    );
    limeOrbitGroup.add(limeRing);

    const steelOrbitGroup = new THREE.Group();
    steelOrbitGroup.rotation.set(-0.78, -0.45, 0.55);
    sculptureRoot.add(steelOrbitGroup);

    const steelRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.94, 0.01, 12, 120),
      new THREE.MeshStandardMaterial({
        color: 0x6b727c,
        metalness: 0.9,
        roughness: 0.25,
        transparent: true,
        opacity: 0.55
      })
    );
    steelOrbitGroup.add(steelRing);

    // 5. Orbiting Mini Crystals & Hex Rings
    const satellites = [];
    const satelliteSpecs = [
      { type: "crystal", size: 0.14, radius: 1.72, speed: 0.65, phase: 0.2, tiltX: 0.45, tiltZ: 0.25 },
      { type: "crystal", size: 0.11, radius: 1.88, speed: -0.52, phase: 2.3, tiltX: -0.55, tiltZ: 0.4 },
      { type: "crystal", size: 0.08, radius: 1.62, speed: 0.8, phase: 4.1, tiltX: 0.8, tiltZ: -0.35 },
      { type: "hex", size: 0.14, radius: 1.82, speed: 0.48, phase: 1.3, tiltX: 0.3, tiltZ: -0.5 },
      { type: "hex", size: 0.11, radius: 1.66, speed: -0.7, phase: 3.7, tiltX: -0.35, tiltZ: 0.6 },
      { type: "limeDot", size: 0.055, radius: 1.78, speed: 0.9, phase: 0.0, tiltX: 0.95, tiltZ: -0.4 }
    ];

    satelliteSpecs.forEach((spec) => {
      let mesh;
      if (spec.type === "crystal") {
        mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(spec.size, 0), obsidianMat);
      } else if (spec.type === "hex") {
        mesh = new THREE.Mesh(
          new THREE.TorusGeometry(spec.size, spec.size * 0.22, 6, 6),
          brushedTitaniumMat
        );
      } else {
        mesh = new THREE.Mesh(new THREE.OctahedronGeometry(spec.size, 0), limeOrbitMat);
      }
      sculptureRoot.add(mesh);
      satellites.push({ mesh, ...spec });
    });

    // Resize handling
    function syncSize() {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    syncSize();
    if ("ResizeObserver" in window) {
      new ResizeObserver(syncSize).observe(stage);
    } else {
      window.addEventListener("resize", syncSize);
    }

    // Pointer hover parallax + drag-to-orbit interaction
    let targetTiltX = 0;
    let targetTiltY = 0;
    let dragRotX = 0;
    let dragRotY = 0;
    let velX = 0;
    let velY = 0;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    stage.addEventListener("pointermove", (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetTiltY = nx * 0.32;
      targetTiltX = ny * 0.24;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        velY = dx * 0.008;
        velX = dy * 0.008;
        dragRotY += velY;
        dragRotX += velX;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    });

    stage.addEventListener("pointerdown", (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      stage.classList.add("is-dragging");
      if (stage.setPointerCapture) {
        try {
          stage.setPointerCapture(e.pointerId);
        } catch (_err) {}
      }
    });

    function endDrag() {
      isDragging = false;
      stage.classList.remove("is-dragging");
    }

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("pointerleave", () => {
      targetTiltX = 0;
      targetTiltY = 0;
      endDrag();
    });

    // Visibility pause optimization
    let isVisible = true;
    let rafId = null;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
          if (isVisible && !rafId && !prefersReducedMotion) {
            rafId = requestAnimationFrame(renderLoop);
          }
        },
        { threshold: 0.05 }
      ).observe(stage);
    }

    const clock = new THREE.Clock();
    let smoothTiltX = 0;
    let smoothTiltY = 0;

    function updateScene(elapsed) {
      // Gentle hover float
      sculptureRoot.position.y = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.11;

      if (!isDragging) {
        dragRotY += velY;
        dragRotX += velX;
        velX *= 0.94;
        velY *= 0.94;
      }

      smoothTiltX += (targetTiltX - smoothTiltX) * 0.06;
      smoothTiltY += (targetTiltY - smoothTiltY) * 0.06;

      sculptureRoot.rotation.x = smoothTiltX + dragRotX;
      sculptureRoot.rotation.y = smoothTiltY + dragRotY + (prefersReducedMotion ? 0.35 : elapsed * 0.24);

      if (!prefersReducedMotion) {
        mainTorus.rotation.z = 0.18 + Math.sin(elapsed * 0.65) * 0.18;
        mainTorus.rotation.x = 0.32 + elapsed * 0.14;

        hexFrame.rotation.z = -0.32 - elapsed * 0.22;
        hexFrame.rotation.y = 0.45 + Math.cos(elapsed * 0.5) * 0.2;

        crystalCluster.rotation.y = -elapsed * 0.16;
        crystalCluster.rotation.z = Math.sin(elapsed * 0.5) * 0.08;

        limeOrbitGroup.rotation.z = -0.4 + elapsed * 0.35;
        steelOrbitGroup.rotation.z = 0.55 - elapsed * 0.22;
      }

      satellites.forEach((sat, idx) => {
        const angle = sat.phase + (prefersReducedMotion ? 0 : elapsed * sat.speed);
        const x = Math.cos(angle) * sat.radius;
        const y = Math.sin(angle) * sat.radius * Math.sin(sat.tiltX);
        const z = Math.sin(angle) * sat.radius * Math.cos(sat.tiltZ);
        sat.mesh.position.set(x, y, z);
        if (!prefersReducedMotion) {
          sat.mesh.rotation.x = elapsed * (0.7 + idx * 0.12);
          sat.mesh.rotation.y = elapsed * (0.55 + idx * 0.1);
        }
      });
    }

    function renderLoop() {
      if (!isVisible) {
        rafId = null;
        return;
      }
      const elapsed = clock.getElapsedTime();
      updateScene(elapsed);
      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderLoop);
      }
    }

    updateScene(0.8);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initThreeScene);
  } else {
    initThreeScene();
  }
})();
