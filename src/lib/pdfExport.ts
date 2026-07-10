// =============================================================================
// PDF export using html2canvas for proper Devanagari/Nepali text shaping.
//
// jsPDF's native text engine renders codepoints left-to-right without running
// OpenType shaping (GSUB/GPOS), so Devanagari vowel signs like ि get misplaced
// and conjuncts like र्च / न्य don't form. html2canvas delegates to the
// browser's CanvasRenderingContext2D.fillText(), which runs the full shaping
// pipeline, producing correct glyphs for all complex scripts.
// =============================================================================
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Converts an OKLCH color to sRGB.
 * Tailwind v4 defines theme colors using oklch(). Since html2canvas does not support oklch(),
 * this function parses and translates them to standard rgb()/rgba() colors.
 */
function oklchToRgb(l: number, c: number, h: number, alpha: number = 1): string {
  // 1. OKLCH to OKLAB
  const hRad = (h * Math.PI) / 180;
  const oklabA = c * Math.cos(hRad);
  const oklabB = c * Math.sin(hRad);

  // 2. OKLAB to LMS
  const l_ = l + 0.3963377774 * oklabA + 0.2158037573 * oklabB;
  const m_ = l - 0.1055613458 * oklabA - 0.0638541728 * oklabB;
  const s_ = l - 0.0894841775 * oklabA - 1.2914855414 * oklabB;

  const lLinear = l_ * l_ * l_;
  const mLinear = m_ * m_ * m_;
  const sLinear = s_ * s_ * s_;

  // 3. LMS to linear RGB
  const rL = +4.0767416621 * lLinear - 3.3077115913 * mLinear + 0.2309699292 * sLinear;
  const gL = -1.2684380046 * lLinear + 2.6097574011 * mLinear - 0.3413193965 * sLinear;
  const bL = -0.0041960863 * lLinear - 0.7034186147 * mLinear + 1.7076147010 * sLinear;

  // 4. Linear RGB to sRGB
  const f = (x: number) => {
    const clamped = Math.max(0, Math.min(1, x));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  };

  const r = Math.round(f(rL) * 255);
  const g = Math.round(f(gL) * 255);
  const b = Math.round(f(bL) * 255);

  return alpha === 1 || alpha === undefined
    ? `rgb(${r},${g},${b})`
    : `rgba(${r},${g},${b},${alpha})`;
}

function parseComponent(val: string, max: number): number {
  val = val.trim();
  if (val.endsWith('%')) {
    return (parseFloat(val) / 100) * max;
  }
  return parseFloat(val);
}

function parseOklchMatch(inner: string): string {
  try {
    const parts = inner.split(/[\s,/\\]+/).filter(Boolean);
    if (parts.length >= 3) {
      const l = parseComponent(parts[0], 1);
      const c = parseComponent(parts[1], 1);
      const h = parseComponent(parts[2], 360);
      let a = 1;
      if (parts.length >= 4) {
        a = parseComponent(parts[3], 1);
      }
      return oklchToRgb(l, c, h, a);
    }
  } catch (e) {
    console.warn('Failed to parse OKLCH color:', inner, e);
  }
  return 'transparent';
}

/**
 * Parses and sanitizes CSS color functions, taking into account balanced nested parentheses.
 */
function sanitizeCssText(css: string): string {
  const functions = ['oklch', 'lab', 'oklab', 'lch', 'color-mix'];

  for (const fn of functions) {
    let index = 0;
    const searchStr = fn + '(';
    
    while (true) {
      const startIdx = css.indexOf(searchStr, index);
      if (startIdx === -1) break;

      let parenCount = 1;
      let endIdx = startIdx + searchStr.length;

      while (endIdx < css.length && parenCount > 0) {
        const char = css[endIdx];
        if (char === '(') parenCount++;
        else if (char === ')') parenCount--;
        endIdx++;
      }

      if (parenCount === 0) {
        const innerContent = css.substring(startIdx + searchStr.length, endIdx - 1);
        let replacement = 'transparent';
        if (fn === 'oklch') {
          replacement = parseOklchMatch(innerContent);
        }
        css = css.substring(0, startIdx) + replacement + css.substring(endIdx);
        index = startIdx + replacement.length;
      } else {
        index = startIdx + searchStr.length;
      }
    }
  }

  return css;
}

/**
 * Temporarily intercepts window.getComputedStyle to intercept and translate any modern color
 * properties (like oklch) to standard RGB, and any unsupported functions (like lab) to transparent.
 * html2canvas reads element style properties using window.getComputedStyle, which modern browsers
 * resolve natively using modern color spaces.
 */
function patchGetComputedStyle(): () => void {
  const originalGetComputedStyle = window.getComputedStyle;

  window.getComputedStyle = function (elt: Element, pseudoElt?: string | null): CSSStyleDeclaration {
    const style = originalGetComputedStyle(elt, pseudoElt);

    return new Proxy(style, {
      get(target, prop) {
        const val = target[prop as any];

        if (
          typeof val === 'string' &&
          (val.includes('oklch(') ||
            val.includes('lab(') ||
            val.includes('oklab(') ||
            val.includes('lch(') ||
            val.includes('color-mix('))
        ) {
          return sanitizeCssText(val);
        }

        if (typeof val === 'function') {
          const fn = val as any;
          return function (...args: any[]) {
            const result = fn.apply(target, args);
            if (
              typeof result === 'string' &&
              (result.includes('oklch(') ||
                result.includes('lab(') ||
                result.includes('oklab(') ||
                result.includes('lch(') ||
                result.includes('color-mix('))
            ) {
              return sanitizeCssText(result);
            }
            return result;
          };
        }

        return val;
      },
    });
  };

  return () => {
    window.getComputedStyle = originalGetComputedStyle;
  };
}

/**
 * Fetches a font file URL and returns a base64 data URI string.
 */
async function fontUrlToDataUri(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Fetches the CSS from Google Fonts for Noto Sans Devanagari, extracts all font
 * src URLs, fetches each font binary, and returns a complete @font-face CSS block
 * with base64-encoded data URIs so html2canvas can render the font offline.
 */
async function buildDevanagariBase64FontFaceCss(): Promise<string> {
  // Use a modern user-agent header so Google Fonts returns woff2 (smaller, widely supported)
  const googleFontsCssUrl =
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap';

  let googleCss: string;
  try {
    const res = await fetch(googleFontsCssUrl, {
      headers: {
        // Identify as Chrome to receive woff2 responses
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });
    googleCss = await res.text();
  } catch {
    // If the fetch fails, return empty string — the fallback font will be used
    console.warn('[pdfExport] Could not fetch Google Fonts CSS. Nepali text may not render correctly.');
    return '';
  }

  // Extract all font src() URLs from the CSS
  const urlRegex = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g;
  const fontUrls: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(googleCss)) !== null) {
    if (!fontUrls.includes(match[1])) {
      fontUrls.push(match[1]);
    }
  }

  // Fetch all fonts in parallel and replace remote URLs with data URIs
  let patchedCss = googleCss;
  await Promise.all(
    fontUrls.map(async (url) => {
      try {
        const dataUri = await fontUrlToDataUri(url);
        // Escape the URL for use in a regex (dots, slashes, etc.)
        const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        patchedCss = patchedCss.replace(new RegExp(escaped, 'g'), dataUri);
      } catch {
        console.warn('[pdfExport] Failed to embed font:', url);
      }
    })
  );

  return patchedCss;
}

/**
 * Render a DOM element to a multi-page A4 PDF via html2canvas and save it.
 *
 * @param element  The DOM element to render (e.g. PrintableReport ref)
 */
export async function generateTaxPdf(element: HTMLElement): Promise<void> {
  // --- Step 1: Embed Devanagari font as base64 so html2canvas can render Nepali text ---
  // html2canvas cannot load external web fonts (Google Fonts CDN) during rendering.
  // We must inject an @font-face block with base64 data URIs before rendering.
  let injectedStyleEl: HTMLStyleElement | null = null;
  try {
    const base64FontCss = await buildDevanagariBase64FontFaceCss();
    if (base64FontCss) {
      injectedStyleEl = document.createElement('style');
      injectedStyleEl.id = '__pdf-devanagari-font-face';
      injectedStyleEl.textContent = base64FontCss;
      document.head.appendChild(injectedStyleEl);
      // Wait for the browser to parse and apply the new @font-face rules
      await document.fonts.ready;
    }
  } catch (e) {
    console.warn('[pdfExport] Font embedding failed, Nepali text may appear blank:', e);
  }

  // --- Step 2: Clone the element and render it visibly for html2canvas ---
  //
  // PrintableReport uses only inline React styles with plain hex colours — no Tailwind
  // oklch() values — so html2canvas can render every element correctly.
  //
  // We deep-clone the element and append the clone directly to <body> with
  // position:fixed so it is fully in the rendering pipeline.  No clip-path,
  // no visibility:hidden, no z-index tricks — any of those would cause a blank canvas.
  const SCALE = 2; // html2canvas scale factor (2× for crisp text)

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.position = 'fixed';
  clone.style.top = '0';
  clone.style.left = '0';
  clone.style.margin = '0';
  clone.style.clipPath = 'none';
  clone.style.clip = 'auto';
  clone.style.visibility = 'visible';
  clone.style.opacity = '1';
  clone.style.pointerEvents = 'none';
  document.body.appendChild(clone);

  // Give the browser one frame to lay out the clone and ensure fonts are ready
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await document.fonts.ready;

  // --- Step 3: Measure row/section boundaries WHILE THE CLONE IS IN THE DOM ---
  //
  // We record the canvas-pixel Y coordinate of every table-row bottom edge.
  // These become candidate page-break points so that pages are never sliced
  // through the middle of a row.
  const containerRect = clone.getBoundingClientRect();

  const rowBottomsPx: number[] = [];
  clone.querySelectorAll('tr').forEach((row) => {
    const rect = row.getBoundingClientRect();
    // canvas pixels = DOM pixels × SCALE
    const bottomPx = Math.round((rect.bottom - containerRect.top) * SCALE);
    if (bottomPx > 0) rowBottomsPx.push(bottomPx);
  });
  rowBottomsPx.sort((a, b) => a - b);

  let canvas: HTMLCanvasElement;

  try {
    canvas = await html2canvas(clone, {
      scale: SCALE,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      // onclone: ensure the internal copy also has no hidden/clip styles
      onclone: (_doc: Document, clonedEl: HTMLElement) => {
        clonedEl.style.clipPath = 'none';
        clonedEl.style.visibility = 'visible';
        clonedEl.style.opacity = '1';
        clonedEl.style.position = 'fixed';
        clonedEl.style.top = '0';
        clonedEl.style.left = '0';
      },
    });
  } finally {
    // Always remove the clone and the injected font style
    if (clone.parentNode) clone.parentNode.removeChild(clone);
    if (injectedStyleEl && injectedStyleEl.parentNode) {
      injectedStyleEl.parentNode.removeChild(injectedStyleEl);
    }
  }

  // --- Step 4: Build multi-page A4 PDF with smart page breaks ---
  //
  // Instead of slicing the canvas at fixed intervals (which cuts through rows),
  // we find the last row-bottom that fits inside each page and break there.
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pdfPageWidth  = pdf.internal.pageSize.getWidth();
  const pdfPageHeight = pdf.internal.pageSize.getHeight();

  // Page margins (mm) — content is inset from every edge
  const MARGIN_TOP    = 12; // mm
  const MARGIN_BOTTOM = 12; // mm
  const MARGIN_X      = 10; // mm (left & right)

  const canvasWidth  = canvas.width;
  const canvasHeight = canvas.height;

  // Content area width inside the side margins
  const contentWidth = pdfPageWidth - MARGIN_X * 2;

  // Scale factor: how many mm per canvas pixel (based on content width)
  const scaleFactor      = contentWidth / canvasWidth;
  // How many canvas pixels fit in the vertical content area of one page?
  const contentHeightMM  = pdfPageHeight - MARGIN_TOP - MARGIN_BOTTOM;
  const pageCanvasHeight = contentHeightMM / scaleFactor;

  /**
   * Given that the current page can show content up to `pageEnd` (canvas px),
   * return the largest row-bottom <= pageEnd as the actual cut point.
   * Falls back to pageEnd if no row boundary exists in range.
   */
  function smartBreak(pageEnd: number): number {
    let best = -1;
    for (const rb of rowBottomsPx) {
      if (rb <= pageEnd) best = rb;
      else break;
    }
    return best > 0 ? best : Math.round(pageEnd);
  }

  // Build ordered list of [sliceStartY, sliceEndY] pairs
  const pageRanges: Array<[number, number]> = [];
  let curY = 0;

  while (curY < canvasHeight) {
    const nominatedEnd = curY + pageCanvasHeight;
    const cutAt = nominatedEnd >= canvasHeight
      ? canvasHeight                // last page — take the rest
      : smartBreak(nominatedEnd);   // break at nearest row boundary

    pageRanges.push([curY, cutAt]);
    curY = cutAt;
  }

  // Render each page slice into the PDF
  for (let i = 0; i < pageRanges.length; i++) {
    if (i > 0) pdf.addPage();

    const [startY, endY] = pageRanges[i];
    const sliceHeight = endY - startY;

    const pageCanvas  = document.createElement('canvas');
    pageCanvas.width  = canvasWidth;
    pageCanvas.height = sliceHeight;

    const ctx = pageCanvas.getContext('2d')!;
    // Fill white so any anti-aliased edge pixels look clean
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, sliceHeight);
    ctx.drawImage(
      canvas,
      0, startY, canvasWidth, sliceHeight,  // source rect (canvas coords)
      0, 0,      canvasWidth, sliceHeight,  // dest rect   (pageCanvas coords)
    );

    const pageDataUrl = pageCanvas.toDataURL('image/png');
    const imgHeight   = sliceHeight * scaleFactor; // convert canvas px → mm
    // Place image inside the margin offsets (not at the raw page edge)
    pdf.addImage(pageDataUrl, 'PNG', MARGIN_X, MARGIN_TOP, contentWidth, imgHeight);
  }

  pdf.save('Tax_Calculation_Report.pdf');
}
