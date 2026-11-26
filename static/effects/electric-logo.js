(function () {
  const ELECTRIC_LOGO_CONFIG = {
    color: '#ecc7ff',
    glowColor: '#ad6dff',
    scale: 0.7,
    strands: 4,
    bend: 0.6,
    crackle: 1.5,
    arcs: 1,
    speed: 2.5,
    interactive: true,
    intensity: 1,
    glow: 1,
    thickness: 1.5,
    flicker: 0.6,
    fill: 0,
    cursorIntensity: 0.75,
    cursorRadius: 100
  };

  const TOPOFEST_LOGO_PATHS = [
    'M 155 24 A 56 56 0 1 0 164 88',
    'M 152 77 L 166 88 L 154 99',
    'M 66 48 L 106 48',
    'M 86 48 L 86 95',
    'M 118 96 L 118 48 L 148 48',
    'M 118 72 L 141 72',
    'M 161 24 A 6 6 0 1 0 149 24 A 6 6 0 1 0 161 24',
    'M 91 96 A 5 5 0 1 0 81 96 A 5 5 0 1 0 91 96',
    'M 153 48 A 5 5 0 1 0 143 48 A 5 5 0 1 0 153 48'
  ];

  function injectStyles() {
    if (document.getElementById('electric-logo-styles')) return;
    const style = document.createElement('style');
    style.id = 'electric-logo-styles';
    style.textContent = `
      .nav-logo-glow {
        filter: drop-shadow(0 0 6px rgba(173, 109, 255, 0.85)) drop-shadow(0 0 12px rgba(236, 199, 255, 0.35));
      }
      .electric-logo-stage {
        position: relative;
        width: 270px;
        height: 155px;
        cursor: crosshair;
      }
    `;
    document.head.appendChild(style);
  }

  function initElectricLogo() {
    injectStyles();
    const canvas = document.getElementById('electricLogoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cfg = ELECTRIC_LOGO_CONFIG;

    const svgNS = 'http://www.w3.org/2000/svg';
    const rawPaths = [];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    TOPOFEST_LOGO_PATHS.forEach((d) => {
      const pathEl = document.createElementNS(svgNS, 'path');
      pathEl.setAttribute('d', d);
      const len = pathEl.getTotalLength();
      const steps = Math.max(10, Math.ceil(len / 4.2));
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const p = pathEl.getPointAtLength((i / steps) * len);
        pts.push({ x: p.x, y: p.y });
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      rawPaths.push(pts);
    });

    const bboxW = maxX - minX || 1;
    const bboxH = maxY - minY || 1;
    const bboxCx = (minX + maxX) / 2;
    const bboxCy = (minY + maxY) / 2;

    let width = 270;
    let height = 155;
    let scaledPaths = [];
    let allPoints = [];

    function buildScaledGeometry() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 270;
      height = rect.height || 155;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const fitScale = Math.min((width * cfg.scale) / bboxW, (height * cfg.scale) / bboxH);
      const cx = width * 0.48;
      const cy = height * 0.50;

      scaledPaths = [];
      allPoints = [];

      rawPaths.forEach((pts) => {
        const transformed = pts.map((p) => ({
          x: cx + (p.x - bboxCx) * fitScale,
          y: cy + (p.y - bboxCy) * fitScale,
          nx: 0,
          ny: 0
        }));

        for (let i = 0; i < transformed.length; i++) {
          const prev = transformed[Math.max(0, i - 1)];
          const next = transformed[Math.min(transformed.length - 1, i + 1)];
          const dx = next.x - prev.x;
          const dy = next.y - prev.y;
          const mag = Math.hypot(dx, dy) || 1;
          transformed[i].nx = -dy / mag;
          transformed[i].ny = dx / mag;
          allPoints.push(transformed[i]);
        }
        scaledPaths.push(transformed);
      });
    }

    buildScaledGeometry();
    window.addEventListener('resize', buildScaledGeometry);

    const pointer = { x: -9999, y: -9999, active: false };
    if (cfg.interactive) {
      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });
      canvas.addEventListener('mouseleave', () => { pointer.active = false; });
    }

    function hash(n) {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    }

    function noise1D(x) {
      const i = Math.floor(x);
      const f = x - i;
      const u = f * f * (3 - 2 * f);
      return hash(i) * (1 - u) + hash(i + 1) * u;
    }

    function drawLightningBolt(x1, y1, x2, y2, jitter, alpha, lineWidth) {
      const segments = 9;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;

      const pts = [{ x: x1, y: y1 }];
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const env = Math.sin(t * Math.PI);
        const offset = (Math.random() - 0.5) * 2 * jitter * env;
        pts.push({ x: x1 + dx * t + nx * offset, y: y1 + dy * t + ny * offset });
      }
      pts.push({ x: x2, y: y2 });

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = cfg.glowColor;
      ctx.lineWidth = lineWidth * 2.2;
      ctx.shadowColor = cfg.glowColor;
      ctx.shadowBlur = 14 * cfg.glow;
      ctx.globalAlpha = alpha * 0.55;
      ctx.stroke();

      ctx.strokeStyle = cfg.color;
      ctx.lineWidth = lineWidth * 0.7;
      ctx.shadowBlur = 3;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    }

    let activeArcs = [];
    let lastArcRefresh = 0;

    function refreshArcs(now) {
      if (now - lastArcRefresh < 115 || allPoints.length < 4) return;
      lastArcRefresh = now;
      activeArcs = [];
      for (let a = 0; a < cfg.arcs; a++) {
        const pA = allPoints[Math.floor(Math.random() * allPoints.length)];
        let pB = null;
        for (let tries = 0; tries < 18; tries++) {
          const cand = allPoints[Math.floor(Math.random() * allPoints.length)];
          const d = Math.hypot(cand.x - pA.x, cand.y - pA.y);
          if (d > 24 && d < 78) { pB = cand; break; }
        }
        if (pB) activeArcs.push({ pA, pB });
      }
    }

    const startTime = performance.now();

    function renderElectricFrame(now) {
      requestAnimationFrame(renderElectricFrame);
      const t = ((now - startTime) / 1000) * cfg.speed;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const baseFlicker = 1 - cfg.flicker * 0.28 * (0.5 + 0.5 * Math.sin(t * 17.3) * hash(Math.floor(t * 24)));

      for (let s = 0; s < cfg.strands; s++) {
        const strandSeed = s * 37.7;
        const strandFlicker = baseFlicker * (0.78 + 0.22 * noise1D(t * 9.5 + strandSeed));
        const isPrimary = s === 0;

        scaledPaths.forEach((pts, pIdx) => {
          const displaced = new Array(pts.length);

          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            const u = i * 0.24 + pIdx * 11.3;

            const bendWave = (noise1D(u * 0.55 + t * 1.15 + strandSeed) - 0.5) * 2 * cfg.bend * 3.8;
            const crackleJolt = (noise1D(u * 2.9 - t * 4.8 + strandSeed * 2.1) - 0.5) * 2 * cfg.crackle * 2.1;
            let disp = (bendWave + crackleJolt) * (isPrimary ? 0.55 : 1.0);

            let pullX = 0;
            let pullY = 0;

            if (cfg.interactive && pointer.active) {
              const cdx = pointer.x - p.x;
              const cdy = pointer.y - p.y;
              const dist = Math.hypot(cdx, cdy);
              if (dist < cfg.cursorRadius) {
                const falloff = Math.pow(1 - dist / cfg.cursorRadius, 2);
                const boost = falloff * cfg.cursorIntensity;
                disp += (Math.random() - 0.5) * 14 * boost * cfg.crackle;
                pullX = (cdx / (dist || 1)) * 7.5 * boost;
                pullY = (cdy / (dist || 1)) * 7.5 * boost;
              }
            }

            displaced[i] = { x: p.x + p.nx * disp + pullX, y: p.y + p.ny * disp + pullY };
          }

          ctx.beginPath();
          ctx.moveTo(displaced[0].x, displaced[0].y);
          for (let i = 1; i < displaced.length; i++) ctx.lineTo(displaced[i].x, displaced[i].y);

          if (isPrimary) {
            ctx.strokeStyle = cfg.glowColor;
            ctx.lineWidth = cfg.thickness * 3.0;
            ctx.shadowColor = cfg.glowColor;
            ctx.shadowBlur = 18 * cfg.glow;
            ctx.globalAlpha = 0.24 * cfg.intensity * strandFlicker;
            ctx.stroke();
          }

          ctx.strokeStyle = cfg.glowColor;
          ctx.lineWidth = cfg.thickness * (isPrimary ? 1.2 : 0.85);
          ctx.shadowColor = cfg.glowColor;
          ctx.shadowBlur = 8 * cfg.glow;
          ctx.globalAlpha = (isPrimary ? 0.65 : 0.36) * cfg.intensity * strandFlicker;
          ctx.stroke();

          ctx.strokeStyle = cfg.color;
          ctx.lineWidth = cfg.thickness * (isPrimary ? 0.68 : 0.42);
          ctx.shadowBlur = 2;
          ctx.globalAlpha = (isPrimary ? 0.94 : 0.58) * cfg.intensity * strandFlicker;
          ctx.stroke();
        });
      }

      refreshArcs(now);
      activeArcs.forEach((arc) => {
        drawLightningBolt(
          arc.pA.x, arc.pA.y,
          arc.pB.x, arc.pB.y,
          7 * cfg.crackle,
          0.72 * cfg.intensity * baseFlicker,
          cfg.thickness * 0.72
        );
      });

      if (cfg.interactive && pointer.active && allPoints.length > 0) {
        let nearest = null;
        let minD = cfg.cursorRadius;
        for (let i = 0; i < allPoints.length; i++) {
          const d = Math.hypot(allPoints[i].x - pointer.x, allPoints[i].y - pointer.y);
          if (d < minD) { minD = d; nearest = allPoints[i]; }
        }
        if (nearest && minD > 8) {
          const strength = (1 - minD / cfg.cursorRadius) * cfg.cursorIntensity;
          drawLightningBolt(
            nearest.x, nearest.y,
            pointer.x, pointer.y,
            8 * cfg.crackle,
            Math.min(1, strength * 1.25) * baseFlicker,
            cfg.thickness * 0.8
          );
        }
      }

      ctx.restore();
    }

    requestAnimationFrame(renderElectricFrame);
  }

  document.addEventListener('DOMContentLoaded', initElectricLogo);
})();