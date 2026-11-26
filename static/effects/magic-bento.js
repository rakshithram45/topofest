(function () {
  const MAGIC_BENTO_CONFIG = {
    columns: 4,
    rowHeight: 200,
    gap: 12,
    radius: 20,
    enableBorderGlow: true,
    enableSpotlight: true,
    spotlightRadius: 300,
    clickEffect: true,
    enableStars: false,
    particleCount: 24,
    enableTilt: false,
    enableMagnetism: false,
    textAutoHide: true,
    intro: true
  };

  function injectStyles() {
    if (document.getElementById('magic-bento-styles')) return;
    const style = document.createElement('style');
    style.id = 'magic-bento-styles';
    style.textContent = `
      .magic-bento-section { position: relative; }

      .magic-bento-grid {
        position: relative;
        display: grid;
        grid-template-columns: repeat(${MAGIC_BENTO_CONFIG.columns}, minmax(0, 1fr));
        grid-auto-rows: ${MAGIC_BENTO_CONFIG.rowHeight}px;
        gap: ${MAGIC_BENTO_CONFIG.gap}px;
      }

      .bento-span-2 { grid-column: span 2 / span 2; }
      .bento-row-2  { grid-row: span 2 / span 2; }

      @media (max-width: 1024px) {
        .magic-bento-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .bento-span-2 { grid-column: span 2 / span 2; }
        .bento-row-2  { grid-row: span 1 / span 1; }
      }

      @media (max-width: 640px) {
        .magic-bento-grid {
          grid-template-columns: 1fr;
          grid-auto-rows: 185px;
        }
        .bento-span-2, .bento-row-2 {
          grid-column: span 1 / span 1;
          grid-row: span 1 / span 1;
        }
      }

      .magic-bento-card {
        --glow-x: 50%;
        --glow-y: 50%;
        --glow-intensity: 0;
        --glow-radius: ${MAGIC_BENTO_CONFIG.spotlightRadius}px;
        --bento-accent: 173, 109, 255;

        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 22px 24px;
        border-radius: ${MAGIC_BENTO_CONFIG.radius}px;
        background: rgba(11, 11, 15, 0.82);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255, 255, 255, 0.09);
        overflow: hidden;
        text-align: left;
        cursor: pointer;
        user-select: none;
        transition: background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
      }

      .magic-bento-card:hover { background: rgba(16, 16, 22, 0.90); }

      .magic-bento-card.bento-active {
        border-color: rgba(236, 199, 255, 0.55);
        box-shadow: 0 0 34px rgba(173, 109, 255, 0.16);
      }

      .magic-bento-card::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(
          var(--glow-radius) circle at var(--glow-x) var(--glow-y),
          rgba(var(--bento-accent), calc(var(--glow-intensity) * 0.14)) 0%,
          rgba(236, 199, 255, calc(var(--glow-intensity) * 0.04)) 40%,
          transparent 70%
        );
        pointer-events: none;
        z-index: 1;
      }

      .magic-bento-card::after {
        content: '';
        position: absolute;
        inset: 0;
        padding: 1.5px;
        border-radius: inherit;
        background: radial-gradient(
          var(--glow-radius) circle at var(--glow-x) var(--glow-y),
          rgba(236, 199, 255, calc(var(--glow-intensity) * 0.95)) 0%,
          rgba(var(--bento-accent), calc(var(--glow-intensity) * 0.65)) 28%,
          transparent 62%
        );
        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        -webkit-mask-composite: xor;
        mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        mask-composite: exclude;
        pointer-events: none;
        z-index: 2;
      }

      .bento-content {
        position: relative;
        z-index: 3;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .bento-auto-hide-title {
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .bento-auto-hide-desc {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .magic-bento-card.bento-intro-hidden {
        opacity: 0;
        transform: translateY(22px) scale(0.985);
      }

      .magic-bento-card.bento-intro-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
        transition:
          opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
          transform 0.55s cubic-bezier(0.22, 1, 0.36, 1),
          background-color 0.25s ease,
          border-color 0.25s ease,
          box-shadow 0.25s ease;
      }

      .magic-bento-spotlight {
        position: fixed;
        width: ${MAGIC_BENTO_CONFIG.spotlightRadius * 2}px;
        height: ${MAGIC_BENTO_CONFIG.spotlightRadius * 2}px;
        border-radius: 50%;
        pointer-events: none;
        transform: translate(-50%, -50%);
        background: radial-gradient(
          circle,
          rgba(173, 109, 255, 0.14) 0%,
          rgba(173, 109, 255, 0.06) 28%,
          rgba(236, 199, 255, 0.02) 50%,
          transparent 70%
        );
        z-index: 5;
        opacity: 0;
        transition: opacity 0.25s ease;
        mix-blend-mode: screen;
      }

      .bento-ripple {
        position: absolute;
        border-radius: 50%;
        background: radial-gradient(
          circle,
          rgba(236, 199, 255, 0.42) 0%,
          rgba(173, 109, 255, 0.22) 38%,
          transparent 72%
        );
        transform: translate(-50%, -50%) scale(0);
        pointer-events: none;
        z-index: 4;
        animation: bentoRippleExpand 0.68s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes bentoRippleExpand {
        0%   { transform: translate(-50%, -50%) scale(0); opacity: 0.9; }
        100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  function initMagicBento() {
    injectStyles();
    const grid = document.getElementById('magicBentoGrid');
    if (!grid) return;

    const cfg = MAGIC_BENTO_CONFIG;
    const cards = Array.from(grid.querySelectorAll('.magic-bento-card'));
    if (!cards.length) return;

    if (cfg.intro) {
      cards.forEach((card) => card.classList.add('bento-intro-hidden'));

      const revealCards = () => {
        cards.forEach((card, idx) => {
          setTimeout(() => {
            card.classList.remove('bento-intro-hidden');
            card.classList.add('bento-intro-visible');
          }, idx * 75);
        });
      };

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              revealCards();
              observer.disconnect();
            }
          },
          { threshold: 0.12 }
        );
        observer.observe(grid);
      } else {
        revealCards();
      }
    }

    let spotlightEl = null;
    if (cfg.enableSpotlight) {
      spotlightEl = document.createElement('div');
      spotlightEl.className = 'magic-bento-spotlight';
      document.body.appendChild(spotlightEl);
    }

    const proximity = cfg.spotlightRadius * 0.5;
    const fadeDistance = cfg.spotlightRadius * 0.85;

    function handleMouseMove(e) {
      const gridRect = grid.getBoundingClientRect();
      const insideGrid =
        e.clientX >= gridRect.left - 40 &&
        e.clientX <= gridRect.right + 40 &&
        e.clientY >= gridRect.top - 40 &&
        e.clientY <= gridRect.bottom + 40;

      if (!insideGrid) {
        if (spotlightEl) spotlightEl.style.opacity = '0';
        cards.forEach((card) => card.style.setProperty('--glow-intensity', '0'));
        return;
      }

      let minDistance = Infinity;

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const relX = ((e.clientX - rect.left) / rect.width) * 100;
        const relY = ((e.clientY - rect.top) / rect.height) * 100;

        const clampedX = Math.max(rect.left, Math.min(e.clientX, rect.right));
        const clampedY = Math.max(rect.top, Math.min(e.clientY, rect.bottom));
        const dist = Math.hypot(e.clientX - clampedX, e.clientY - clampedY);
        if (dist < minDistance) minDistance = dist;

        let intensity = 0;
        if (cfg.enableBorderGlow) {
          if (dist <= proximity) intensity = 1;
          else if (dist <= fadeDistance) intensity = (fadeDistance - dist) / (fadeDistance - proximity);
        }

        card.style.setProperty('--glow-x', `${relX}%`);
        card.style.setProperty('--glow-y', `${relY}%`);
        card.style.setProperty('--glow-intensity', intensity.toFixed(3));
      });

      if (spotlightEl) {
        spotlightEl.style.left = `${e.clientX}px`;
        spotlightEl.style.top = `${e.clientY}px`;
        const targetOpacity =
          minDistance <= proximity
            ? 0.85
            : minDistance <= fadeDistance
              ? ((fadeDistance - minDistance) / (fadeDistance - proximity)) * 0.85
              : 0;
        spotlightEl.style.opacity = targetOpacity.toFixed(3);
      }
    }

    function handleMouseLeave() {
      if (spotlightEl) spotlightEl.style.opacity = '0';
      cards.forEach((card) => card.style.setProperty('--glow-intensity', '0'));
    }

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    if (cfg.clickEffect) {
      cards.forEach((card) => {
        card.addEventListener('click', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const maxDist = Math.max(
            Math.hypot(x, y),
            Math.hypot(rect.width - x, y),
            Math.hypot(x, rect.height - y),
            Math.hypot(rect.width - x, rect.height - y)
          );

          const ripple = document.createElement('span');
          ripple.className = 'bento-ripple';
          ripple.style.width = `${maxDist * 2}px`;
          ripple.style.height = `${maxDist * 2}px`;
          ripple.style.left = `${x}px`;
          ripple.style.top = `${y}px`;
          card.appendChild(ripple);
          ripple.addEventListener('animationend', () => ripple.remove());
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initMagicBento);
})();