'use client';

import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { triggerBlobDownload } from '@/lib/grid/download';
import { MYSTERY_PICTURES, buildMysteryPictureScenes } from '@/lib/grid/mysteryPictures';
import type { PaperId } from '@/lib/grid/types';
import { SheetPreview } from './SheetPreview';

export function MysteryPictureSection() {
  const [picId, setPicId] = useState<string>(MYSTERY_PICTURES[0].id);
  const [paper, setPaper] = useState<PaperId>('letter');
  const [view, setView] = useState<'student' | 'answer'>('student');
  const [busy, setBusy] = useState<boolean>(false);

  const { student, answer, spec } = useMemo(() => buildMysteryPictureScenes(picId, paper), [picId, paper]);
  const activeScene = view === 'student' ? student : answer;

  const handleDownload2PagePdf = async () => {
    setBusy(true);
    try {
      const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateMultiPagePdfBytes(
        [student, answer],
        `MMGrid Mystery Picture Worksheet + Answer Key (${spec.name})`,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mystery-picture-${spec.id}-with-answer-key-${paper}.pdf`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="mystery-pictures" className="mx-auto max-w-[1100px] scroll-mt-24 px-5 pb-10 sm:px-7 print:hidden">
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/50 via-white to-white p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-indigo-700 uppercase">
              New · Worksheet + Auto Answer Key (Page 2)
            </span>
            <h2 className="mt-2 text-[22px] font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
              Coordinate Plane Mystery Picture Worksheets (With Answer Key)
            </h2>
            <p className="mt-1.5 max-w-[680px] text-[14.5px] leading-relaxed text-slate-600">
              Ready-to-print <strong>4-Quadrant (-10 to 10)</strong> and{' '}
              <strong>Quadrant 1 Positive-Only (0 to 15)</strong> plotting activities: <strong>Page 1</strong> gives
              students the numbered coordinate plane and ordered pairs list; <strong>Page 2</strong> is the plotted
              Teacher Answer Key.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownload2PagePdf}
            disabled={busy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-[14px] font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>{busy ? 'Building 2-Page PDF…' : 'Download 2-Page PDF (Sheet + Key)'}</span>
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">
                Choose Mystery Picture ({MYSTERY_PICTURES.length})
              </div>
              <div className="flex flex-col gap-1.5">
                {MYSTERY_PICTURES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPicId(m.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      picId === m.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-[13.5px] font-bold">
                      <span>{m.name}</span>
                    </span>
                    <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-600">
                      {m.quadrantMode === 'q1' ? 'Q1 · ' : '4Q · '}
                      {m.difficulty}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">Paper Size</div>
              <div className="flex gap-2">
                {(['letter', 'a4'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPaper(p)}
                    className={`flex-1 cursor-pointer rounded-lg border py-2 text-[13px] font-semibold ${
                      paper === p
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {p === 'letter' ? 'US Letter' : 'A4'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">Preview Page</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setView('student')}
                  className={`flex-1 cursor-pointer rounded-lg border py-2 text-[12.5px] font-semibold ${
                    view === 'student'
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Page 1: Student
                </button>
                <button
                  type="button"
                  onClick={() => setView('answer')}
                  className={`flex-1 cursor-pointer rounded-lg border py-2 text-[12.5px] font-semibold ${
                    view === 'answer'
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Page 2: Answer Key
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/80 p-5">
            <SheetPreview
              scene={activeScene}
              widthPx={330}
              heightPx={Math.round((330 * activeScene.heightMm) / activeScene.widthMm)}
              clipId={`mystery-${picId}-${view}`}
              className="rounded shadow-[0_12px_30px_-10px_rgba(15,23,42,0.28)]"
            />
            <span className="mt-3 text-[12px] font-medium text-slate-500">{activeScene.info}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
