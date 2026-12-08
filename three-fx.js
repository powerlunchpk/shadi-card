(() => {
  'use strict';

  const THEME_PALETTES = {
    mehndi: {
      embers: [0xfff5c2, 0xf7c954, 0xf2a93b, 0x56d89e],
      petals: [0xf5aa36, 0xeb8420, 0xfff5dc, 0xffd269],
      ring: 0xf7d374,
      starTint: 0xfff6dd
    },
    baraat: {
      embers: [0xfff7dc, 0xf5d682, 0xe8b24d, 0xf08c98],
      petals: [0xd9485b, 0xf4a8b0, 0xfff3db, 0xf2c972],
      ring: 0xfce5a2,
      starTint: 0xfff8e6
    },
    walima: {
      embers: [0xffffff, 0xf7e7be, 0xc9e1ff, 0xdfc17c],
      petals: [0xfff7e6, 0xe8d5ad, 0xd8e8ff, 0xf3dfba],
      ring: 0xf6e6c2,
      starTint: 0xeaf3ff
    },
    royal: {
      embers: [0xfff7dc, 0xf5dfa2, 0xe4ce9e, 0xd5a956],
      petals: [0xf4a938, 0xe88a24, 0xfff4dc, 0xf3c777],
      ring: 0xf8e2a4,
      starTint: 0xfff8e2
    }
  };

  function getPalette(themeKey) {
    return THEME_PALETTES[themeKey] || THEME_PALETTES.royal;
  }

  function createGlowTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.24, 'rgba(255,248,224,0.85)');
    g.addColorStop(0.55, 'rgba(244,210,130,0.28)');
    g.addColorStop(1, 'rgba(244,210,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new window.THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createCurvedPetalGeometry() {
    const THREE = window.THREE;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.5);
    shape.bezierCurveTo(0.45, -0.35, 0.48, 0.28, 0, 0.55);
    shape.bezierCurveTo(-0.48, 0.28, -0.45, -0.35, 0, -0.5);
    const geom = new THREE.ShapeGeometry(shape, 6);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = (x * x + y * y) * 0.28;
      pos.setZ(i, z);
    }
    geom.computeVertexNormals();
    return geom;
  }

  function createHeroScene(canvas, containerEl, viewportEl, initialTheme) {
    const THREE = window.THREE;
    if (!THREE || !canvas) return null;

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance'
      });
    } catch {
      return null;
    }

    let palette = getPalette(initialTheme);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 12);

    const glowTex = createGlowTexture();
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    let width = containerEl.clientWidth || 360;
    let height = containerEl.clientHeight || 720;

    const resize = () => {
      width = containerEl.clientWidth || 360;
      height = containerEl.clientHeight || 720;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    resize();

    // 1. 3D Upper Night-Sky Starfield
    const starCount = 52;
    const starPos = new Float32Array(starCount * 3);
    const starPhases = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 10;
      starPos[i * 3 + 1] = 3.5 + Math.random() * 2.2;
      starPos[i * 3 + 2] = -4 - Math.random() * 6;
      starPhases[i] = Math.random() * Math.PI * 2;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      color: palette.starTint,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const starPoints = new THREE.Points(starGeom, starMat);
    scene.add(starPoints);

    // 2. 3D Volumetric Floating Embers / Fireflies (depth-layered!)
    const emberCount = 86;
    const emberPos = new Float32Array(emberCount * 3);
    const emberCol = new Float32Array(emberCount * 3);
    const emberVel = [];
    const tmpColor = new THREE.Color();

    const applyEmberColors = () => {
      for (let i = 0; i < emberCount; i++) {
        const hex = palette.embers[i % palette.embers.length];
        tmpColor.setHex(hex);
        emberCol[i * 3] = tmpColor.r;
        emberCol[i * 3 + 1] = tmpColor.g;
        emberCol[i * 3 + 2] = tmpColor.b;
      }
      emberGeom.attributes.color.needsUpdate = true;
    };

    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 9.5;
      emberPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
      emberVel.push({
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.25 + Math.random() * 0.52,
        vz: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
        burstLife: 0
      });
    }

    const emberGeom = new THREE.BufferGeometry();
    emberGeom.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    emberGeom.setAttribute('color', new THREE.BufferAttribute(emberCol, 3));
    applyEmberColors();

    const emberMat = new THREE.PointsMaterial({
      size: 0.42,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const emberPoints = new THREE.Points(emberGeom, emberMat);
    scene.add(emberPoints);

    // 3. 3D Curved Tumbling Petals (real 3D meshes!)
    const petalGeom = createCurvedPetalGeometry();
    const petalGroup = new THREE.Group();
    const petals = [];
    const petalCount = 22;

    for (let i = 0; i < petalCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette.petals[i % palette.petals.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.68,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(petalGeom, mat);
      const scale = 0.14 + Math.random() * 0.14;
      mesh.scale.set(scale, scale * 1.15, scale);
      mesh.position.set(
        (Math.random() - 0.5) * 8.5,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 5
      );
      mesh.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
      petalGroup.add(mesh);
      petals.push({
        mesh,
        mat,
        vy: -(0.35 + Math.random() * 0.48),
        vx: (Math.random() - 0.5) * 0.25,
        rx: (Math.random() - 0.5) * 1.6,
        ry: (Math.random() - 0.5) * 1.9,
        rz: (Math.random() - 0.5) * 1.2,
        sway: Math.random() * Math.PI * 2,
        amp: 0.28 + Math.random() * 0.32
      });
    }
    scene.add(petalGroup);

    // 4. 3D Expanding Golden Shockwave Rings (on tap / climax!)
    const ringGeom = new THREE.RingGeometry(0.86, 1.0, 48);
    const activeRings = [];

    const spawnRing = (nx = 0, ny = 0, maxScale = 4.6, duration = 1.05) => {
      const mat = new THREE.MeshBasicMaterial({
        color: palette.ring,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(ringGeom, mat);
      mesh.position.set(nx * 3.4, ny * 5.2, 2.2);
      mesh.scale.set(0.12, 0.12, 1);
      scene.add(mesh);
      activeRings.push({ mesh, mat, life: 0, ttl: duration, maxScale });
    };

    // Convert normalized screen coords (-1..1) to world burst
    const triggerBurst = (nx = 0, ny = 0, intensity = 1, rushForward = false) => {
      spawnRing(nx, ny, 3.8 * intensity, 1.0);
      if (rushForward) spawnRing(0, 0, 5.4, 1.25);

      const posAttr = emberGeom.attributes.position;
      const startIdx = Math.floor(Math.random() * (emberCount - 28));
      for (let i = startIdx; i < Math.min(emberCount, startIdx + 28); i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.2 + Math.random() * 2.4) * intensity;
        posAttr.setXYZ(
          i,
          nx * 3.2 + (Math.random() - 0.5) * 0.7,
          ny * 5.0 + (Math.random() - 0.5) * 0.7,
          rushForward ? -1.5 + Math.random() * 2 : 1.5 + Math.random() * 1.5
        );
        emberVel[i].vx = Math.cos(angle) * speed;
        emberVel[i].vy = Math.sin(angle) * speed + 0.65;
        emberVel[i].vz = rushForward ? 3.8 + Math.random() * 3.5 : (Math.random() - 0.5) * 1.8;
        emberVel[i].burstLife = 1.4;
      }
      posAttr.needsUpdate = true;
    };

    let revealed = false;
    let inView = true;
    let destroyed = false;
    let rafId = null;
    let tPrev = performance.now();
    let tAbs = 0;
    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;
    let portalBoost = 0;

    const minFrameMs = isMobile ? 33 : 22;
    let lastRenderNow = 0;

    const startLoop = () => {
      if (destroyed || rafId || document.hidden) return;
      tPrev = performance.now();
      lastRenderNow = tPrev;
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now) => {
      rafId = null;
      if (destroyed || !inView || document.hidden) return;

      if (now - lastRenderNow < minFrameMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastRenderNow = now;

      const dt = Math.min((now - tPrev) / 1000, 0.05) || 0.016;
      tPrev = now;
      tAbs += dt;

      // Smooth 3D camera parallax orbit
      curPx += (targetPx - curPx) * Math.min(1, dt * 4.0);
      curPy += (targetPy - curPy) * Math.min(1, dt * 4.0);
      portalBoost = Math.max(0, portalBoost - dt * 0.85);

      camera.position.x = curPx * 0.75;
      camera.position.y = -curPy * 0.45;
      camera.position.z = 12 - portalBoost * 2.2;
      camera.lookAt(0, 0, 0);

      // Stars fade in & twinkle softly when courtyard revealed
      const targetStarOpacity = revealed ? 0.75 + 0.2 * Math.sin(tAbs * 2.2) : 0;
      starMat.opacity += (targetStarOpacity - starMat.opacity) * Math.min(1, dt * 2.5);
      starPoints.rotation.z = Math.sin(tAbs * 0.12) * 0.02;

      // Update 3D volumetric embers
      const posAttr = emberGeom.attributes.position;
      const posArr = posAttr.array;
      for (let i = 0; i < emberCount; i++) {
        const i3 = i * 3;
        const v = emberVel[i];
        let x = posArr[i3];
        let y = posArr[i3 + 1];
        let z = posArr[i3 + 2];

        if (v.burstLife > 0) {
          v.burstLife -= dt;
          v.vx *= 0.96;
          v.vy = v.vy * 0.96 + 0.12 * dt;
          v.vz *= 0.95;
          x += v.vx * dt;
          y += v.vy * dt;
          z += v.vz * dt;
        } else {
          x += (v.vx + Math.sin(tAbs * 1.4 + v.phase) * 0.25) * dt;
          y += v.vy * dt;
          z += (v.vz + portalBoost * 4.5) * dt;
        }

        if (y > 6.8 || z > 9.5) {
          x = (Math.random() - 0.5) * 9.5;
          y = -6.6;
          z = (Math.random() - 0.5) * 6.5;
          v.vx = (Math.random() - 0.5) * 0.22;
          v.vy = 0.25 + Math.random() * 0.52;
          v.vz = (Math.random() - 0.5) * 0.18;
          v.burstLife = 0;
        }
        posArr[i3] = x;
        posArr[i3 + 1] = y;
        posArr[i3 + 2] = z;
      }
      posAttr.needsUpdate = true;

      // Update 3D tumbling petals
      const visiblePetals = revealed ? petalCount : 9;
      for (let i = 0; i < petalCount; i++) {
        const p = petals[i];
        p.mesh.visible = i < visiblePetals;
        if (!p.mesh.visible) continue;
        p.mesh.position.x += (p.vx + Math.sin(tAbs * 1.15 + p.sway) * p.amp) * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += portalBoost * 2.2 * dt;
        p.mesh.rotation.x += p.rx * dt;
        p.mesh.rotation.y += p.ry * dt;
        p.mesh.rotation.z += p.rz * dt;
        if (p.mesh.position.y < -6.8 || p.mesh.position.z > 9.2) {
          p.mesh.position.set((Math.random() - 0.5) * 8.5, 6.8, (Math.random() - 0.5) * 5.2);
        }
      }

      // Update 3D shockwave rings
      for (let i = activeRings.length - 1; i >= 0; i--) {
        const r = activeRings[i];
        r.life += dt;
        if (r.life >= r.ttl) {
          scene.remove(r.mesh);
          r.mat.dispose();
          activeRings.splice(i, 1);
          continue;
        }
        const p = r.life / r.ttl;
        const eased = 1 - Math.pow(1 - p, 3);
        const s = 0.15 + (r.maxScale - 0.15) * eased;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = (1 - p) * 0.78;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    let visObs = null;
    if (viewportEl && 'IntersectionObserver' in window) {
      visObs = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting);
          inView = visible;
          if (visible) startLoop();
          else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        },
        { root: viewportEl, threshold: 0.02 }
      );
      visObs.observe(containerEl);
    }

    const onVisChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (inView) {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('resize', resize);
    startLoop();

    return {
      setPointer(nx, ny) {
        targetPx = nx;
        targetPy = ny;
      },
      setRevealed(val) {
        revealed = !!val;
      },
      setTheme(themeKey) {
        palette = getPalette(themeKey);
        starMat.color.setHex(palette.starTint);
        applyEmberColors();
        for (let i = 0; i < petals.length; i++) {
          petals[i].mat.color.setHex(palette.petals[i % palette.petals.length]);
        }
      },
      triggerOpenPortal(nx, ny) {
        portalBoost = 1.0;
        triggerBurst(nx, ny, 1.15, true);
      },
      triggerClimax() {
        portalBoost = 1.35;
        triggerBurst(0, 0, 1.35, true);
      },
      triggerRevealBurst() {
        revealed = true;
        portalBoost = 0.6;
        triggerBurst(0, 0.06, 1.0, false);
      },
      triggerTapSparkle(nx, ny) {
        triggerBurst(nx, ny, 0.55, false);
      },
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (visObs) visObs.disconnect();
        document.removeEventListener('visibilitychange', onVisChange);
        window.removeEventListener('resize', resize);
        activeRings.forEach((r) => {
          scene.remove(r.mesh);
          r.mat.dispose();
        });
        starGeom.dispose();
        starMat.dispose();
        emberGeom.dispose();
        emberMat.dispose();
        petalGeom.dispose();
        petals.forEach((p) => p.mat.dispose());
        ringGeom.dispose();
        glowTex.dispose();
        renderer.dispose();
      }
    };
  }

  function createCalendarScene(canvas, containerEl, initialTheme) {
    const THREE = window.THREE;
    if (!THREE || !canvas) return null;

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance'
      });
    } catch {
      return null;
    }

    let palette = getPalette(initialTheme);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
    camera.position.set(0, 0, 10);

    const glowTex = createGlowTexture();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.setClearColor(0x000000, 0);

    const resize = () => {
      const w = containerEl.clientWidth || 340;
      const h = containerEl.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };
    resize();

    const count = 64;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = [];
    const cTmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = -20;
      vel.push({ vx: 0, vy: 0, vz: 0, life: 99, ttl: 1 });
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const applyColors = () => {
      for (let i = 0; i < count; i++) {
        cTmp.setHex(palette.embers[i % palette.embers.length]);
        col[i * 3] = cTmp.r;
        col[i * 3 + 1] = cTmp.g;
        col[i * 3 + 2] = cTmp.b;
      }
      geom.attributes.color.needsUpdate = true;
    };
    applyColors();

    const mat = new THREE.PointsMaterial({
      size: 0.44,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geom, mat);
    scene.add(points);

    const ringGeom = new THREE.RingGeometry(1.2, 1.32, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: palette.ring,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const ringMesh = new THREE.Mesh(ringGeom, ringMat);
    scene.add(ringMesh);

    let rafId = null;
    let destroyed = false;
    let ringLife = 99;
    let tPrev = performance.now();

    const tick = (now) => {
      rafId = null;
      if (destroyed) return;
      const dt = Math.min((now - tPrev) / 1000, 0.05) || 0.016;
      tPrev = now;

      let alive = 0;
      const pAttr = geom.attributes.position;
      for (let i = 0; i < count; i++) {
        const v = vel[i];
        v.life += dt;
        if (v.life >= v.ttl) {
          pAttr.setZ(i, -50);
          continue;
        }
        alive++;
        v.vx *= 0.97;
        v.vy = v.vy * 0.97 + 0.14 * dt;
        v.vz *= 0.96;
        pAttr.setXYZ(i, pAttr.getX(i) + v.vx * dt, pAttr.getY(i) + v.vy * dt, pAttr.getZ(i) + v.vz * dt);
      }
      pAttr.needsUpdate = true;

      if (ringLife < 1.2) {
        ringLife += dt;
        alive++;
        const pr = Math.min(1, ringLife / 1.2);
        const eased = 1 - Math.pow(1 - pr, 3);
        const s = 0.4 + eased * 3.4;
        ringMesh.scale.set(s, s, 1);
        ringMat.opacity = (1 - pr) * 0.62;
      } else {
        ringMat.opacity = 0;
      }

      renderer.render(scene, camera);
      if (alive > 0) rafId = requestAnimationFrame(tick);
      else renderer.clear();
    };

    window.addEventListener('resize', resize);

    return {
      setTheme(themeKey) {
        palette = getPalette(themeKey);
        ringMat.color.setHex(palette.ring);
        applyColors();
      },
      burst() {
        resize();
        ringLife = 0;
        const pAttr = geom.attributes.position;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
          const sp = 0.9 + Math.random() * 2.5;
          pAttr.setXYZ(i, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.2);
          vel[i].vx = Math.cos(a) * sp;
          vel[i].vy = Math.sin(a) * sp + 0.35;
          vel[i].vz = (Math.random() - 0.5) * 1.6;
          vel[i].life = 0;
          vel[i].ttl = 1.9 + Math.random() * 1.6;
        }
        pAttr.needsUpdate = true;
        tPrev = performance.now();
        if (!rafId) rafId = requestAnimationFrame(tick);
      },
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        geom.dispose();
        mat.dispose();
        ringGeom.dispose();
        ringMat.dispose();
        glowTex.dispose();
        renderer.dispose();
      }
    };
  }

  window.RoyalThreeFX = {
    createHeroScene,
    createCalendarScene
  };
})();
