(function () {
  function injectStylesAndBackdrop() {
    if (!document.getElementById('ring-bg-styles')) {
      const style = document.createElement('style');
      style.id = 'ring-bg-styles';
      style.textContent = `
        .arc-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          background:
            radial-gradient(ellipse 52% 46% at 94% 4%, rgba(255, 255, 255, 0.16) 0%, rgba(210, 210, 220, 0.05) 36%, rgba(6, 6, 8, 0) 70%),
            linear-gradient(135deg, #060608 0%, #09090c 55%, #111115 100%);
          pointer-events: none;
        }
        .top-right-corner-light {
          position: absolute;
          top: -95px;
          right: -95px;
          width: 460px;
          height: 460px;
          border-radius: 50%;
          background: radial-gradient(
            circle at 72% 28%,
            rgba(255, 255, 255, 0.44) 0%,
            rgba(248, 248, 255, 0.22) 24%,
            rgba(220, 220, 232, 0.07) 52%,
            rgba(0, 0, 0, 0) 76%
          );
          filter: blur(36px);
          animation: cornerLightBreath 12s ease-in-out infinite alternate;
        }
        @keyframes cornerLightBreath {
          0%   { transform: scale(0.98); opacity: 0.82; }
          100% { transform: scale(1.03); opacity: 0.98; }
        }
        .volumetric-beams {
          position: absolute;
          top: -32%;
          right: -14%;
          width: 92vw;
          height: 155vh;
          transform: rotate(36deg);
          transform-origin: top right;
          pointer-events: none;
        }
        .beam {
          position: absolute;
          top: 0;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.30) 0%,
            rgba(240, 240, 245, 0.14) 36%,
            rgba(180, 180, 190, 0.03) 68%,
            rgba(0, 0, 0, 0) 100%
          );
          animation: beamDrift 16s ease-in-out infinite alternate;
        }
        .beam-1 { right: 5%;  width: 190px; filter: blur(58px); opacity: 0.52; animation-duration: 18s; }
        .beam-2 { right: 19%; width: 42px;  filter: blur(22px); opacity: 0.46; animation-duration: 14s; animation-delay: -2s; }
        .beam-3 { right: 26%; width: 120px; filter: blur(46px); opacity: 0.38; animation-duration: 19s; animation-delay: -4s; }
        .beam-4 { right: 39%; width: 16px;  filter: blur(14px); opacity: 0.42; animation-duration: 13s; animation-delay: -1s; }
        .beam-5 { right: 47%; width: 150px; filter: blur(65px); opacity: 0.26; animation-duration: 20s; animation-delay: -5s; }
        .beam-shadow {
          position: absolute;
          top: 0;
          height: 100%;
          background: linear-gradient(180deg, rgba(5, 5, 7, 0.85) 0%, rgba(5, 5, 7, 0.35) 60%, rgba(5, 5, 7, 0) 100%);
          filter: blur(34px);
        }
        .shadow-1 { right: 15%; width: 64px; }
        .shadow-2 { right: 34%; width: 78px; }
        @keyframes beamDrift {
          0%   { transform: translateX(-8px) scaleX(0.98); opacity: 0.34; }
          100% { transform: translateX(10px) scaleX(1.03); opacity: 0.50; }
        }
        .right-white-bloom {
          position: absolute;
          top: -130px;
          right: -90px;
          width: 680px;
          height: 620px;
          border-radius: 50%;
          background: radial-gradient(
            circle at 68% 28%,
            rgba(255, 255, 255, 0.28) 0%,
            rgba(235, 235, 242, 0.13) 34%,
            rgba(255, 255, 255, 0.03) 58%,
            rgba(0, 0, 0, 0) 76%
          );
          filter: blur(56px);
          animation: bloomBreathe 13s ease-in-out infinite alternate;
        }
        @keyframes bloomBreathe {
          0%   { transform: scale(0.98) translate(0, 0);      opacity: 0.78; }
          100% { transform: scale(1.04) translate(-10px, 8px); opacity: 0.96; }
        }
        #cursorFollow {
          position: fixed;
          width: 520px;
          height: 520px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.10) 0%, rgba(160, 160, 175, 0.04) 36%, rgba(0, 0, 0, 0) 70%);
          filter: blur(50px);
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 1;
          will-change: left, top;
        }
        .css-torus-fallback {
          width: 400px;
          height: 400px;
          border-radius: 50%;
          border: 18px solid rgba(210, 210, 220, 0.14);
          box-shadow:
            inset 12px -12px 34px rgba(255, 255, 255, 0.45),
            0 0 70px rgba(255, 255, 255, 0.16);
          transform: translateX(70px) rotateX(64deg) rotateY(-28deg) rotateZ(-22deg);
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.querySelector('.arc-bg')) {
      const bg = document.createElement('div');
      bg.className = 'arc-bg';
      bg.setAttribute('aria-hidden', 'true');
      bg.innerHTML = `
        <div class="top-right-corner-light"></div>
        <div class="right-white-bloom"></div>
        <div class="volumetric-beams">
          <div class="beam beam-1"></div>
          <div class="beam-shadow shadow-1"></div>
          <div class="beam beam-2"></div>
          <div class="beam beam-3"></div>
          <div class="beam-shadow shadow-2"></div>
          <div class="beam beam-4"></div>
          <div class="beam beam-5"></div>
        </div>
      `;
      document.body.prepend(bg);
    }

    if (!document.getElementById('cursorFollow')) {
      const glow = document.createElement('div');
      glow.id = 'cursorFollow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.prepend(glow);
    }
  }

  let torusRimLight = null;
  let mouseX = window.innerWidth * 0.72;
  let mouseY = window.innerHeight * 0.25;
  let glowX = mouseX;
  let glowY = mouseY;
  let normMouseX = 0;
  let normMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    normMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    normMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  function initCursorGlow() {
    const cursorEl = document.getElementById('cursorFollow');
    if (!cursorEl) return;

    function animateGlow() {
      glowX += (mouseX - glowX) * 0.05;
      glowY += (mouseY - glowY) * 0.05;
      cursorEl.style.left = `${glowX}px`;
      cursorEl.style.top = `${glowY}px`;
      requestAnimationFrame(animateGlow);
    }
    animateGlow();
  }

  function createStudioEnvMap(renderer) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const g1 = ctx.createRadialGradient(840, 100, 10, 840, 100, 300);
    g1.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g1.addColorStop(0.35, 'rgba(248, 248, 255, 0.76)');
    g1.addColorStop(0.7, 'rgba(130, 130, 145, 0.18)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(560, 175);
    ctx.rotate(-0.30);
    const stripGrad = ctx.createLinearGradient(-460, 0, 460, 0);
    stripGrad.addColorStop(0, 'rgba(255,255,255,0)');
    stripGrad.addColorStop(0.45, 'rgba(255,255,255,0.92)');
    stripGrad.addColorStop(0.68, 'rgba(255,255,255,0.96)');
    stripGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = stripGrad;
    ctx.fillRect(-460, -24, 920, 48);
    ctx.restore();

    const g2 = ctx.createRadialGradient(220, 390, 10, 220, 390, 240);
    g2.addColorStop(0, 'rgba(210, 210, 225, 0.50)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const equirectTex = new THREE.CanvasTexture(canvas);
    equirectTex.mapping = THREE.EquirectangularReflectionMapping;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(equirectTex);
    equirectTex.dispose();
    pmrem.dispose();
    return envRT.texture;
  }

  function initTorusHero() {
    const mount = document.getElementById('torusMount');
    if (!mount) return;

    if (typeof THREE === 'undefined') {
      mount.classList.add('flex', 'items-center', 'justify-end', 'pr-6');
      mount.innerHTML = '<div class="css-torus-fallback"></div>';
      return;
    }

    try {
      const scene = new THREE.Scene();
      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight * 0.82;

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 0, 9.8);

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.24;
      mount.appendChild(renderer.domElement);

      const envMap = createStudioEnvMap(renderer);
      scene.environment = envMap;

      const ringGroup = new THREE.Group();
      const geometry = new THREE.TorusGeometry(2.85, 0.18, 96, 256);
      const material = new THREE.MeshPhysicalMaterial({
        color: 0x151518,
        metalness: 0.96,
        roughness: 0.11,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 1.0,
        envMap: envMap,
        envMapIntensity: 2.4
      });

      const torus = new THREE.Mesh(geometry, material);
      ringGroup.add(torus);

      const basePosX = width < 768 ? 0.55 : 1.85;
      ringGroup.position.set(basePosX, -0.30, 0);
      ringGroup.rotation.set(1.14, -0.44, -0.34);
      scene.add(ringGroup);

      const topRightKey = new THREE.DirectionalLight(0xffffff, 4.1);
      topRightKey.position.set(8.5, 9.5, 5.5);
      scene.add(topRightKey);

      const cursorLight = new THREE.PointLight(0xffffff, 3.4, 24);
      cursorLight.position.set(5.4, 4.2, 4.5);
      scene.add(cursorLight);

      torusRimLight = new THREE.PointLight(0xe4e4ec, 2.6, 22);
      torusRimLight.position.set(-5.0, -4.5, 4);
      scene.add(torusRimLight);

      const ambient = new THREE.AmbientLight(0x1a1a20, 0.9);
      scene.add(ambient);

      const clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        const targetRotX = 1.14 + normMouseY * 0.045 + Math.sin(t * 0.22) * 0.008;
        const targetRotY = -0.44 + normMouseX * 0.055 + Math.cos(t * 0.18) * 0.008;
        const targetRotZ = -0.34 + normMouseX * 0.015;

        ringGroup.rotation.x += (targetRotX - ringGroup.rotation.x) * 0.02;
        ringGroup.rotation.y += (targetRotY - ringGroup.rotation.y) * 0.02;
        ringGroup.rotation.z += (targetRotZ - ringGroup.rotation.z) * 0.02;

        torus.rotation.z = t * 0.025;

        cursorLight.position.x += (5.4 + normMouseX * 1.1 - cursorLight.position.x) * 0.025;
        cursorLight.position.y += (4.2 + normMouseY * 0.9 - cursorLight.position.y) * 0.025;

        renderer.render(scene, camera);
      }
      animate();

      window.addEventListener('resize', () => {
        const w = mount.clientWidth || window.innerWidth;
        const h = mount.clientHeight || window.innerHeight * 0.82;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        ringGroup.position.x = w < 768 ? 0.55 : 1.85;
      });
    } catch (err) {
      mount.classList.add('flex', 'items-center', 'justify-end', 'pr-6');
      mount.innerHTML = '<div class="css-torus-fallback"></div>';
    }
  }

  window.setTorusMood = function (isImpossible) {
    if (torusRimLight && typeof THREE !== 'undefined') {
      torusRimLight.color.setHex(isImpossible ? 0xff2e54 : 0xe4e4ec);
      torusRimLight.intensity = isImpossible ? 4.6 : 2.6;
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    injectStylesAndBackdrop();
    initCursorGlow();
    initTorusHero();
  });
})();