'use client';

import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { buildGridScene, type PaperId } from '@/lib/grid';
import { triggerBlobDownload } from '@/lib/grid/download';
import { SheetPreview } from './SheetPreview';

const EMBED_STYLES = [
  { label: '1/4" Square', styleId: 'square', sizeMm: 6.35 },
  { label: '5 mm Grid', styleId: 'square', sizeMm: 5 },
  { label: '1 cm Grid', styleId: 'square', sizeMm: 10 },
  { label: 'Coordinate Plane', styleId: 'coord10', sizeMm: 6.35 },
  { label: '5 mm Dot Grid', styleId: 'dot', sizeMm: 5 },
  { label: 'Isometric 3D', styleId: 'iso', sizeMm: 6.35 },
] as const;

export function EmbedWidgetClient() {
  const [idx, setIdx] = useState(0);
  const [paper, setPaper] = useState<PaperId>('letter');
  const [busy, setBusy] = useState(false);

  const active = EMBED_STYLES[idx] ?? EMBED_STYLES[0];
  const scene = useMemo(
    () =>
      buildGridScene({
        styleId: active.styleId,
        sizeMm: active.sizeMm,
        paper,
        orient: 'p',
        color: '#93C5FD',
        weight: 0.85,
        major: active.styleId !== 'dot',
        header: false,
      }),
    [active, paper],
  );

  const handleDownload = async () => {
    setBusy(true);
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(scene, `MMGrid ${active.label}`);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-${active.styleId}-${paper}.pdf`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[540px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-extrabold text-slate-900">Free Printable Graph Paper</span>
        <div className="flex gap-1">
          {(['letter', 'a4'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPaper(p)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11.5px] font-semibold ${
                paper === p ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {p === 'letter' ? 'Letter' : 'A4'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {EMBED_STYLES.map((st, i) => (
          <button
            key={st.label}
            type="button"
            onClick={() => setIdx(i)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[12px] font-semibold ${
              idx === i ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
        <SheetPreview scene={scene} widthPx={96} heightPx={124} clipId="embed-prev" className="rounded shadow-xs" />
        <div className="flex-1 space-y-2">
          <p className="text-[12.5px] leading-snug text-slate-600">
            Exact 100% vector scale PDF (<code>/PrintScaling /None</code>). Zero watermark, CC0 free.
          </p>
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-[13px] font-bold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {busy ? 'Generating…' : `Download ${active.label} PDF`}
          </button>
        </div>
      </div>

      <div className="mt-2.5 text-right text-[11px] text-slate-400">
        Powered by{' '}
        <a
          href="https://mmgrid.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-blue-600 hover:underline"
        >
          MMGrid.com
        </a>
      </div>
    </div>
  );
}
