/**
 * Prints a generated vector PDF cleanly using a hidden iframe (Chrome/Edge/Firefox/Desktop Safari)
 * so the browser's native PDF print preview opens with exact pages, exact scale, and ZERO webpage UI chrome.
 * Falls back to opening the PDF in a new tab on mobile iOS/iPadOS where iframe PDF printing is restricted.
 */
export function printPdfBytes(bytes: Uint8Array): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIosOrSafari =
    /iPad|iPhone|iPod/.test(ua) ||
    (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
    /^((?!chrome|crios|android|edg).)*safari/i.test(ua);

  if (isIosOrSafari) {
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(blobUrl), 120_000);
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '1px';
  iframe.style.height = '1px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.setAttribute('aria-hidden', 'true');
  iframe.src = blobUrl;

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      URL.revokeObjectURL(blobUrl);
    }, 1500);
  };

  iframe.onload = () => {
    setTimeout(() => {
      try {
        const win = iframe.contentWindow;
        if (!win) {
          window.open(blobUrl, '_blank', 'noopener,noreferrer');
          cleanup();
          return;
        }
        win.addEventListener('afterprint', cleanup, { once: true });
        win.focus();
        win.print();
        // Safety cleanup in case afterprint doesn't fire (e.g. user cancels in some browsers)
        setTimeout(cleanup, 120_000);
      } catch {
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
        cleanup();
      }
    }, 150);
  };

  document.body.appendChild(iframe);
}
