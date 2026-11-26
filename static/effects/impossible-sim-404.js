(function () {
  function injectStyles() {
    if (document.getElementById('impossible-sim-404-styles')) return;
    const style = document.createElement('style');
    style.id = 'impossible-sim-404-styles';
    style.textContent = `
      .sim404-overlay {
        position: relative;
        width: 100%;
        min-height: 250px;
        border-radius: 18px;
        overflow: hidden;
        padding: 28px;
        background:
          radial-gradient(circle at 82% 18%, rgba(236, 199, 255, 0.16) 0%, transparent 45%),
          radial-gradient(circle at 18% 82%, rgba(173, 109, 255, 0.14) 0%, transparent 52%),
          linear-gradient(135deg, rgba(10, 10, 14, 0.94) 0%, rgba(18, 18, 24, 0.92) 100%);
        border: 1px solid rgba(236, 199, 255, 0.28);
        box-shadow: 0 0 36px rgba(173, 109, 255, 0.12);
        animation: sim404Reveal 0.48s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes sim404Reveal {
        0% {
          opacity: 0;
          transform: translateY(12px) scale(0.98);
        }
        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      .sim404-radial-bg {
        position: absolute;
        inset: -20%;
        pointer-events: none;
        background: radial-gradient(circle at center, rgba(160, 169, 185, 0.14) 0%, rgba(255, 255, 255, 0) 68%);
        animation: sim404GlowFloat 6s ease-in-out infinite alternate;
      }

      @keyframes sim404GlowFloat {
        0%   { transform: translate(-12px, -8px) scale(0.98); }
        100% { transform: translate(14px, 10px) scale(1.04); }
      }

      .sim404-grid {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
          linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
        background-size: 42px 42px;
      }

      .sim404-headline {
        font-size: clamp(2rem, 4.5vw, 3.25rem);
        font-weight: 700;
        letter-spacing: -0.03em;
        line-height: 1.04;
        background: linear-gradient(90deg, #a0a9b9 0%, #ffffff 55%, #ecc7ff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .sim404-cross-a {
        animation: sim404RotateA 6.5s linear infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      .sim404-cross-b {
        animation: sim404RotateB 5s linear infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      .sim404-arrow-drift {
        animation: sim404ArrowMove 3s ease-in-out infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      .sim404-sphere-pulse {
        animation: sim404Pulse 3.6s ease-in-out infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      @keyframes sim404RotateA {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }

      @keyframes sim404RotateB {
        from { transform: rotate(360deg); }
        to   { transform: rotate(0deg); }
      }

      @keyframes sim404ArrowMove {
        0%, 100% { transform: translate(0, 0) rotate(-14deg); }
        50%      { transform: translate(5px, -4px) rotate(-10deg); }
      }

      @keyframes sim404Pulse {
        0%, 100% { transform: scale(0.96); opacity: 0.55; }
        50%      { transform: scale(1.05); opacity: 0.95; }
      }

      .sim404-exit-btn {
        background: rgba(255, 255, 255, 0.06);
        border: 1px dashed rgba(236, 199, 255, 0.45);
        color: #ffffff;
        transition: all 0.2s ease;
      }

      .sim404-exit-btn:hover {
        background: rgba(236, 199, 255, 0.14);
        border-color: #ecc7ff;
      }
    `;
    document.head.appendChild(style);
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.openImpossibleSimulation404 = function (container, reason, onExit) {
    injectStyles();
    if (!container) return;

    const safeReason = reason
      ? `<p class="text-xs font-mono text-[#ecc7ff]/85 mt-1.5">${escapeHtml(reason)}</p>`
      : '';

    container.innerHTML = `
      <div class="sim404-overlay" data-sim404-active="true">
        <div class="sim404-radial-bg" aria-hidden="true"></div>
        <div class="sim404-grid" aria-hidden="true"></div>

        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center gap-3 text-[11px] font-mono tracking-[0.18em] text-zinc-400">
              <span>[ 404 ]</span>
              <span>[ SIMULATION INTERRUPTED ]</span>
              <span class="text-[#ecc7ff]">+</span>
            </div>

            <div class="sim404-headline font-mono">SCHEDULE IMPOSSIBLE</div>

            <p class="text-xs sm:text-sm font-light text-zinc-300 max-w-2xl leading-relaxed">
              Simulation cannot execute: task prerequisites and uninterrupted department blocks are not satisfied.
            </p>
            ${safeReason}

            <div class="pt-2">
              <button type="button" id="sim404ExitBtn" class="sim404-exit-btn px-3.5 py-1.5 rounded-lg text-[11px] font-mono uppercase tracking-wider cursor-pointer">
                ← Exit Simulation
              </button>
            </div>
          </div>

          <div class="flex items-center justify-end shrink-0" aria-hidden="true">
            <svg viewBox="0 0 180 130" class="w-36 h-28 overflow-visible" fill="none">
              <circle cx="96" cy="65" r="44" stroke="rgba(236, 199, 255, 0.24)" stroke-width="1.4" stroke-dasharray="5 5" class="sim404-sphere-pulse"/>
              <g class="sim404-arrow-drift">
                <path d="M56 65 H118 M98 45 L120 65 L98 85" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              </g>
              <g class="sim404-cross-a">
                <path d="M26 20 V34 M19 27 H33" stroke="#7e879a" stroke-width="2.2" stroke-linecap="round"/>
              </g>
              <g class="sim404-cross-b">
                <path d="M150 92 V106 M143 99 H157" stroke="#ecc7ff" stroke-width="2.2" stroke-linecap="round"/>
              </g>
            </svg>
          </div>
        </div>
      </div>
    `;

    const exitBtn = container.querySelector('#sim404ExitBtn');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        if (typeof onExit === 'function') onExit();
      });
    }
  };

  document.addEventListener('DOMContentLoaded', injectStyles);
})();
