(function () {
  function injectStyles() {
    if (document.getElementById('impossible-404-styles')) return;
    const style = document.createElement('style');
    style.id = 'impossible-404-styles';
    style.textContent = `
      .imp404-stage {
        position: relative;
        width: 100%;
        border-radius: 18px;
        overflow: hidden;
        padding: 26px 28px;
        background:
          radial-gradient(circle at 86% 18%, rgba(173, 109, 255, 0.16) 0%, transparent 46%),
          radial-gradient(circle at 16% 84%, rgba(255, 46, 84, 0.14) 0%, transparent 52%),
          rgba(8, 8, 11, 0.90);
        border: 1px solid rgba(255, 255, 255, 0.14);
        animation: imp404CardEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards, imp404AuraPulse 4.5s ease-in-out infinite;
      }

      @keyframes imp404CardEnter {
        0% {
          opacity: 0;
          transform: translateY(10px) scale(0.985);
        }
        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes imp404AuraPulse {
        0%, 100% {
          border-color: rgba(255, 46, 84, 0.28);
          box-shadow: 0 0 24px rgba(173, 109, 255, 0.06);
        }
        50% {
          border-color: rgba(236, 199, 255, 0.36);
          box-shadow: 0 0 36px rgba(255, 46, 84, 0.14);
        }
      }

      .imp404-grid {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
          linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
        background-size: 44px 44px;
        animation: imp404GridShift 14s linear infinite;
      }

      @keyframes imp404GridShift {
        0%   { background-position: 0 0; }
        100% { background-position: 44px 44px; }
      }

      .imp404-title {
        font-size: clamp(2.1rem, 4.6vw, 3.35rem);
        font-weight: 700;
        letter-spacing: -0.03em;
        line-height: 1.02;
        background: linear-gradient(90deg, #a0a9b9 0%, #ffffff 55%, #ecc7ff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .imp404-cross-1 {
        animation: imp404SpinCW 7s linear infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      .imp404-cross-2 {
        animation: imp404SpinCCW 5.5s linear infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      .imp404-arrow-float {
        animation: imp404ArrowBob 2.8s ease-in-out infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      .imp404-ring-pulse {
        animation: imp404RingScale 3.2s ease-in-out infinite;
        transform-origin: center;
        transform-box: fill-box;
      }

      @keyframes imp404SpinCW {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }

      @keyframes imp404SpinCCW {
        from { transform: rotate(360deg); }
        to   { transform: rotate(0deg); }
      }

      @keyframes imp404ArrowBob {
        0%, 100% { transform: translate(0, 0) rotate(-18deg); }
        50%      { transform: translate(4px, -4px) rotate(-14deg); }
      }

      @keyframes imp404RingScale {
        0%, 100% { transform: scale(0.96); opacity: 0.45; }
        50%      { transform: scale(1.05); opacity: 0.9; }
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

  function buildImpossibleMarkup(reason) {
    const safeReason = reason
      ? `<p class="text-xs font-mono text-rose-300/90 mt-1.5">${escapeHtml(reason)}</p>`
      : '';

    return `
      <div class="imp404-stage">
        <div class="imp404-grid" aria-hidden="true"></div>
        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center gap-3 text-[11px] font-mono tracking-[0.18em] text-zinc-400">
              <span>[ 404 ]</span>
              <span class="text-rose-400">[ SCHEDULE IMPOSSIBLE ]</span>
              <span class="text-[#ecc7ff]">+</span>
            </div>
            <div class="imp404-title font-mono">IMPOSSIBLE</div>
            <p class="text-xs sm:text-sm font-light text-zinc-300 max-w-2xl leading-relaxed">
              All task prerequisites and uninterrupted department blocks are not satisfied.
            </p>
            ${safeReason}
          </div>

          <!-- Animated Geometric Arrow, Ring & Cross Markers (from 404 concept) -->
          <div class="flex items-center justify-end shrink-0" aria-hidden="true">
            <svg viewBox="0 0 160 120" class="w-32 h-24 overflow-visible" fill="none">
              <circle cx="84" cy="60" r="38" stroke="rgba(236, 199, 255, 0.25)" stroke-width="1.2" stroke-dasharray="4 4" class="imp404-ring-pulse"/>
              <g class="imp404-arrow-float">
                <path d="M52 60 H102 M86 44 L104 60 L86 76" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              </g>
              <g class="imp404-cross-1">
                <path d="M24 22 V34 M18 28 H30" stroke="#7e879a" stroke-width="2" stroke-linecap="round"/>
              </g>
              <g class="imp404-cross-2">
                <path d="M134 86 V98 M128 92 H140" stroke="#ecc7ff" stroke-width="2" stroke-linecap="round"/>
              </g>
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  window.renderImpossibleEffect = function (container, reason) {
    injectStyles();
    if (!container) return;
    container.innerHTML = buildImpossibleMarkup(reason);
  };

  document.addEventListener('DOMContentLoaded', injectStyles);
})();