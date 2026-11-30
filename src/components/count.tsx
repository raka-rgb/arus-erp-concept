import { useEffect, useRef, useState } from 'react';

// The first number inside a formatted figure, English style (Arus is an English UI): "Rp 2.10 B", "Rp 860 M", "67.1%".
const NUM = /(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?/;
const parse = (m: RegExpMatchArray) => parseFloat(m[1].replace(/,/g, '') + (m[2] ? '.' + m[2] : ''));

/**
 * Rolls a formatted figure up to its value: from zero when it first appears, from the old value when it changes.
 * Keeps the text around the number ("Rp", "jt", "%") and its decimals, so the format never jumps.
 * Screen readers get the final text at once; under reduced motion the figure simply appears.
 */
export function CountUp({ text, ms = 900 }: { text: string; ms?: number }) {
  const [shown, setShown] = useState(text);
  const from = useRef<number | null>(null);
  useEffect(() => {
    const m = text.match(NUM);
    if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(text); from.current = m ? parse(m) : null; return; }
    const target = parse(m), start = from.current ?? 0, dec = m[2]?.length ?? 0, grouped = m[1].includes(',');
    if (start === target) { setShown(text); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      const v = (start + (target - start) * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: grouped });
      setShown(k < 1 ? text.replace(NUM, v) : text);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); };
  }, [text, ms]);
  return <span className="count"><span aria-hidden="true">{shown}</span><span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{text}</span></span>;
}
