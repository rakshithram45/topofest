(function () {
  const SPLINE_404_URL = 'https://my.spline.design/outbound404page-hI2REPUAAY6r3UsYpbnV5qu7-Shr/';

  function injectStyles() {
    if (document.getElementById('impossible-spline-404-styles')) return;
    const style = document.createElement('style');
    style.id = 'impossible-spline-404-styles';
    style.textContent = `
      .sp404-wrap {
        position: relative;
        width: 100%;
        border-radius: 18px;
        overflow: hidden;
        background: rgba(8, 8, 12, 0.92);
        border: 1px solid rgba(236, 199, 255, 0.28);
        box-shadow: 0 0 36px rgba(173, 109, 255, 0.14);
        animation: sp404Enter 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes sp404Enter {
        0%   { opacity: 0; transform: translateY(10px) scale(0.985); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }

      .sp404-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 20px;
        background: rgba(12, 12, 18, 0.92);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }

      .sp404-stage {
        position: relative;
        width: 100%;
        height: 400px;
        background: #060608;
      }

      .sp404-iframe {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
      }

      /* Conceals lower-right Spline badge when present */
      .sp404-watermark-mask {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 168px;
        height: 52px;
        background: #060608;
        pointer-events: none;
        z-index: 3;
      }

      .sp404-close-btn {
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 11px;
        font-family: 'JetBrains Mono', monospace;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: #ffffff;
        background: rgba(255, 255, 255, 0.06);
        border: 1px dashed rgba(236, 199, 255, 0.45);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .sp404-close-btn:hover {
        background: rgba(236, 199, 255, 0.16);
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

  window.renderImpossibleSpline404 = function (container, reason, onClose) {
    injectStyles();
    if (!container) return;

    const detail = reason ? escapeHtml(reason) : 'All task prerequisites and uninterrupted department blocks are not satisfied.';

    container.innerHTML = `
      <div class="sp404-wrap" data-spline404-active="true">
        <div class="sp404-header">
          <div class="space-y-0.5">
            <div class="flex items-center gap-2.5 text-[11px] font-mono tracking-[0.16em] text-[#ecc7ff]">
              <span>[ 404 ]</span>
              <span>IMPOSSIBLE SCHEDULE</span>
            </div>
            <p class="text-xs text-zinc-300">${detail}</p>
          </div>
          ${typeof onClose === 'function' ? '<button type="button" id="sp404CloseBtn" class="sp404-close-btn">← Close</button>' : ''}
        </div>
        <div class="sp404-stage">
          <iframe
            src="${SPLINE_404_URL}"
            title="TopoFest Outbound 404 Spline Scene"
            class="sp404-iframe"
            allow="autoplay; fullscreen"
            loading="lazy"
          ></iframe>
          <div class="sp404-watermark-mask" aria-hidden="true"></div>
        </div>
      </div>
    `;

    const closeBtn = container.querySelector('#sp404CloseBtn');
    if (closeBtn && typeof onClose === 'function') {
      closeBtn.addEventListener('click', onClose);
    }
  };

  document.addEventListener('DOMContentLoaded', injectStyles);
})();