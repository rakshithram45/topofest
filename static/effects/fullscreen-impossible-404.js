(function () {
  const SPLINE_404_URL = 'https://my.spline.design/outbound404page-hI2REPUAAY6r3UsYpbnV5qu7-Shr/';
  const OVERLAY_ID = 'topofestFullScreen404';

  function injectStyles() {
    if (document.getElementById('fullscreen-impossible-404-styles')) return;
    const style = document.createElement('style');
    style.id = 'fullscreen-impossible-404-styles';
    style.textContent = `
      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        background:
          radial-gradient(circle at 88% 12%, rgba(173, 109, 255, 0.18) 0%, transparent 45%),
          radial-gradient(circle at 14% 88%, rgba(255, 46, 84, 0.14) 0%, transparent 50%),
          #060608;
        animation: fs404FadeIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes fs404FadeIn {
        from { opacity: 0; transform: scale(1.015); }
        to   { opacity: 1; transform: scale(1); }
      }

      .fs404-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 16px 24px;
        background: rgba(10, 10, 15, 0.92);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        z-index: 2;
      }

      .fs404-viewport {
        position: relative;
        flex: 1;
        width: 100%;
        height: 100%;
        min-height: 0;
        background: #060608;
      }

      .fs404-frame {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
      }

      .fs404-mask {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 176px;
        height: 56px;
        background: #060608;
        pointer-events: none;
        z-index: 3;
      }

      .fs404-exit {
        padding: 8px 14px;
        border-radius: 10px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: #ffffff;
        background: rgba(255, 255, 255, 0.06);
        border: 1px dashed rgba(236, 199, 255, 0.55);
        cursor: pointer;
        transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.15s ease;
      }

      .fs404-exit:hover {
        background: rgba(236, 199, 255, 0.16);
        border-color: #ecc7ff;
        transform: translateY(-1px);
      }
    `;
    document.head.appendChild(style);
  }

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      window.closeFullScreenImpossible404();
    }
  }

  window.closeFullScreenImpossible404 = function () {
    const existing = document.getElementById(OVERLAY_ID);
    if (existing) existing.remove();
    document.removeEventListener('keydown', handleKeyDown);
    if (typeof window.__onImpossible404Closed === 'function') {
      const cb = window.__onImpossible404Closed;
      window.__onImpossible404Closed = null;
      cb();
    }
  };

  window.openFullScreenImpossible404 = function (reason, onClose) {
    injectStyles();
    window.closeFullScreenImpossible404();
    window.__onImpossible404Closed = typeof onClose === 'function' ? onClose : null;

    const detail = escapeText(
      reason || 'All task prerequisites and uninterrupted department blocks are not satisfied.'
    );

    const overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Schedule Impossible 404 Animation');

    overlay.innerHTML = `
      <div class="fs404-topbar">
        <div class="space-y-0.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2.5 text-xs font-mono tracking-[0.18em] text-[#ecc7ff]">
            <span>[ 404 ]</span>
            <span>SCHEDULE IMPOSSIBLE</span>
          </div>
          <p class="text-xs sm:text-sm font-mono text-zinc-300 truncate">${detail}</p>
        </div>
        <button type="button" id="fs404CloseBtn" class="fs404-exit shrink-0">✕ Exit Full Screen</button>
      </div>
      <div class="fs404-viewport">
        <iframe
          src="${SPLINE_404_URL}"
          title="TopoFest Impossible Schedule 404 Spline Scene"
          class="fs404-frame"
          allow="autoplay; fullscreen"
          loading="eager"
        ></iframe>
        <div class="fs404-mask" aria-hidden="true"></div>
      </div>
    `;

    document.body.appendChild(overlay);
    document.addEventListener('keydown', handleKeyDown);

    const btn = overlay.querySelector('#fs404CloseBtn');
    if (btn) {
      btn.addEventListener('click', () => window.closeFullScreenImpossible404());
    }
  };

  document.addEventListener('DOMContentLoaded', injectStyles);
})();