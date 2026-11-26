(function () {
  const STAR_BORDER_CONFIG = {
    color: '#ffffff',
    trailColor: '#ffffff',
    duration: 4,            // seconds per full clockwise lap
    direction: 'clockwise', // 'clockwise' | 'counterclockwise'
    stars: 1,
    trailLength: 0.3,       // 30% of perimeter
    thickness: 1,           // px
    radius: 12,             // px
    glow: 0.6,
    hover: 'lap',           // accelerates smoothly on hover
    sparkle: false,
    clickPulse: true,
    theme: 'dark'
  };

  function injectStyles() {
    if (document.getElementById('star-border-styles')) return;
    const cfg = STAR_BORDER_CONFIG;
    const style = document.createElement('style');
    style.id = 'star-border-styles';
    style.textContent = `
      [data-star-border] {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: ${cfg.radius}px !important;
        background: ${cfg.theme === 'dark' ? 'rgba(10, 10, 14, 0.84)' : 'rgba(255, 255, 255, 0.9)'};
        border: none !important;
        color: ${cfg.theme === 'dark' ? '#ffffff' : '#09090b'};
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        overflow: visible;
        cursor: pointer;
        isolation: isolate;
        transition: background-color 0.22s ease, transform 0.2s ease, box-shadow 0.25s ease;
      }

      [data-star-border]:hover {
        background: ${cfg.theme === 'dark' ? 'rgba(18, 18, 24, 0.94)' : '#ffffff'};
        box-shadow: 0 0 ${Math.round(24 * cfg.glow)}px rgba(255, 255, 255, ${0.14 * cfg.glow});
        transform: translateY(-1px);
      }

      [data-star-border]:active {
        transform: translateY(0) scale(0.985);
      }

      .sb-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: visible;
        z-index: 2;
      }

      .sb-base-rect {
        fill: none;
        stroke: rgba(255, 255, 255, 0.14);
        stroke-width: ${cfg.thickness};
      }

      .sb-trail-rect {
        fill: none;
        stroke: ${cfg.trailColor};
        stroke-width: ${cfg.thickness};
        stroke-linecap: round;
        opacity: 0.48;
        filter: drop-shadow(0 0 ${Math.round(5 * cfg.glow)}px ${cfg.trailColor});
      }

      .sb-star-rect {
        fill: none;
        stroke: ${cfg.color};
        stroke-width: ${cfg.thickness + 0.6};
        stroke-linecap: round;
        opacity: 1;
        filter:
          drop-shadow(0 0 ${Math.round(4 * cfg.glow)}px ${cfg.color})
          drop-shadow(0 0 ${Math.round(12 * cfg.glow)}px ${cfg.color});
      }

      .sb-pulse-ring {
        position: absolute;
        inset: 0;
        border-radius: ${cfg.radius}px;
        border: 1px solid ${cfg.color};
        pointer-events: none;
        z-index: 1;
        animation: sbClickPulse 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes sbClickPulse {
        0% {
          transform: scale(1);
          opacity: 0.75;
          box-shadow: 0 0 ${Math.round(14 * cfg.glow)}px rgba(255, 255, 255, 0.55);
        }
        100% {
          transform: scale(1.08, 1.24);
          opacity: 0;
          box-shadow: 0 0 0 rgba(255, 255, 255, 0);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function enhanceElement(el) {
    if (el.dataset.sbReady === 'true') return;
    el.dataset.sbReady = 'true';

    const cfg = STAR_BORDER_CONFIG;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'sb-svg');
    svg.setAttribute('aria-hidden', 'true');

    const baseRect = document.createElementNS(svgNS, 'rect');
    baseRect.setAttribute('class', 'sb-base-rect');
    svg.appendChild(baseRect);

    const trailLen = Math.max(4, Math.min(90, cfg.trailLength * 100));
    const headLen = 2.4;
    const dirSign = cfg.direction === 'counterclockwise' ? 1 : -1;

    const starPairs = [];
    for (let i = 0; i < cfg.stars; i++) {
      const trailRect = document.createElementNS(svgNS, 'rect');
      trailRect.setAttribute('class', 'sb-trail-rect');
      trailRect.setAttribute('pathLength', '100');
      trailRect.setAttribute('stroke-dasharray', `${trailLen} ${100 - trailLen}`);

      const starRect = document.createElementNS(svgNS, 'rect');
      starRect.setAttribute('class', 'sb-star-rect');
      starRect.setAttribute('pathLength', '100');
      starRect.setAttribute('stroke-dasharray', `${headLen} ${100 - headLen}`);

      svg.appendChild(trailRect);
      svg.appendChild(starRect);
      starPairs.push({
        trailRect,
        starRect,
        phase: (i / cfg.stars) * 100
      });
    }

    el.appendChild(svg);

    function syncDimensions() {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const inset = cfg.thickness / 2;
      const rx = Math.min(cfg.radius, h / 2, w / 2);

      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const rects = [baseRect, ...starPairs.flatMap((p) => [p.trailRect, p.starRect])];
      rects.forEach((r) => {
        r.setAttribute('x', inset);
        r.setAttribute('y', inset);
        r.setAttribute('width', Math.max(0, w - cfg.thickness));
        r.setAttribute('height', Math.max(0, h - cfg.thickness));
        r.setAttribute('rx', rx);
        r.setAttribute('ry', rx);
      });
    }

    syncDimensions();
    if ('ResizeObserver' in window) {
      new ResizeObserver(syncDimensions).observe(el);
    } else {
      window.addEventListener('resize', syncDimensions);
    }

    let progress = 0;
    let speedMultiplier = 1;
    let targetSpeed = 1;
    let lastTime = performance.now();

    if (cfg.hover === 'lap') {
      el.addEventListener('mouseenter', () => { targetSpeed = 3.2; });
      el.addEventListener('mouseleave', () => { targetSpeed = 1; });
    }

    if (cfg.clickPulse) {
      el.addEventListener('click', () => {
        const pulse = document.createElement('span');
        pulse.className = 'sb-pulse-ring';
        el.appendChild(pulse);
        pulse.addEventListener('animationend', () => pulse.remove());
      });
    }

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      speedMultiplier += (targetSpeed - speedMultiplier) * 0.1;
      const unitsPerSec = (100 / cfg.duration) * speedMultiplier;
      progress = (progress + unitsPerSec * dt) % 100;

      starPairs.forEach(({ trailRect, starRect, phase }) => {
        const pos = (progress + phase) % 100;
        const trailOffset = dirSign * pos;
        const headOffset = dirSign * ((pos + trailLen - headLen) % 100);
        trailRect.setAttribute('stroke-dashoffset', trailOffset.toFixed(2));
        starRect.setAttribute('stroke-dashoffset', headOffset.toFixed(2));
      });
    }

    requestAnimationFrame(animate);
  }

  function initStarBorders() {
    injectStyles();
    document.querySelectorAll('[data-star-border]').forEach(enhanceElement);
  }

  document.addEventListener('DOMContentLoaded', initStarBorders);
})();