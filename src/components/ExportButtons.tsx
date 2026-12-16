'use client';

import { useState } from 'react';
import { Download, FileImage, Printer } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import { exportSceneToPng } from '@/lib/grid/png';
import { printPdfBytes } from '@/lib/grid/print';
import { renderSceneToSvgDocument } from '@/lib/grid/svg';
import type { GridConfig, GridScene } from '@/lib/grid/types';

interface ExportButtonsProps {
  scene: GridScene;
  evenScene?: GridScene;
  posterScenes?: GridScene[];
  config: GridConfig;
  fileStem: string;
  title: string;
  pageCount?: number;
  stacked?: boolean;
}

export function ExportButtons({
  scene,
  evenScene,
  posterScenes,
  config,
  fileStem,
  title,
  pageCount = 1,
  stacked = false,
}: ExportButtonsProps) {
  const [busy, setBusy] = useState<'pdf' | 'png' | 'svg' | 'print' | null>(null);

  const isPoster = Boolean(posterScenes && posterScenes.length > 1);
  const safeStem = `${fileStem}-${config.paper}-${config.orient}`.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  const pdfFilename = isPoster
    ? `${safeStem}-${posterScenes!.length}tile-poster.pdf`
    : pageCount > 1
      ? `${safeStem}-${pageCount}pages.pdf`
      : `${safeStem}.pdf`;

  const buildPdfBytes = async (): Promise<Uint8Array> => {
    if (isPoster) {
      const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
      return generateMultiPagePdfBytes(posterScenes!, `${title} (${posterScenes!.length}-Tile Poster)`);
    }
    const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
    return generateVectorPdfBytes(scene, title, pageCount, evenScene);
  };

  const handlePdf = async () => {
    setBusy('pdf');
    try {
      const bytes = await buildPdfBytes();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(new Blob([copy.buffer], { type: 'application/pdf' }), pdfFilename);
      trackEvent('download_pdf', { style_id: config.styleId, paper: config.paper, size_mm: config.sizeMm, source: 'generator' });
    } finally {
      setBusy(null);
    }
  };

  const handlePng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(scene, `${safeStem}.png`, 300);
      trackEvent('download_png', { style_id: config.styleId, paper: config.paper, size_mm: config.sizeMm });
    } finally {
      setBusy(null);
    }
  };

  const handleSvg = () => {
    setBusy('svg');
    try {
      const svg = renderSceneToSvgDocument(scene);
      triggerBlobDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${safeStem}.svg`);
      trackEvent('download_svg', { style_id: config.styleId, paper: config.paper, size_mm: config.sizeMm });
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    setBusy('print');
    try {
      trackEvent('print_click', { style_id: config.styleId, paper: config.paper, size_mm: config.sizeMm });
      const bytes = await buildPdfBytes();
      printPdfBytes(bytes);
    } finally {
      setBusy(null);
    }
  };

  if (stacked) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={handlePdf}
          disabled={busy !== null}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-[15.5px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(37,99,235,0.65)] transition hover:bg-blue-700 disabled:opacity-70"
        >
          <Download className="h-4 w-4" />
          {busy === 'pdf'
            ? 'Building PDF…'
            : isPoster
              ? `Download ${posterScenes!.length}-Tile Poster PDF`
              : pageCount > 1
                ? `Download ${pageCount}-Page Vector PDF`
                : 'Download Vector PDF'}
        </button>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handlePng}
            disabled={busy !== null}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <FileImage className="h-3.5 w-3.5 text-slate-500" />
            {busy === 'png' ? '…' : 'PNG'}
          </button>
          <button
            type="button"
            onClick={handleSvg}
            disabled={busy !== null}
            className="flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            SVG
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={busy !== null}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-70"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            {busy === 'print' ? '…' : 'Print'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <button
        type="button"
        onClick={handlePdf}
        disabled={busy !== null}
        className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-blue-600 px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-70"
      >
        <Download className="h-4 w-4" />
        {busy === 'pdf'
          ? 'Building PDF…'
          : isPoster
            ? `Download ${posterScenes!.length}-Tile Poster PDF`
            : pageCount > 1
              ? `Download PDF (${pageCount}p)`
              : 'Download PDF'}
      </button>
      <button
        type="button"
        onClick={handlePng}
        disabled={busy !== null}
        title="300 DPI PNG with physical pHYs metadata — pastes at exact 1:1 width in Word & Google Docs"
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
      >
        {busy === 'png' ? 'Exporting…' : 'PNG (Word/Docs)'}
      </button>
      <button
        type="button"
        onClick={handleSvg}
        disabled={busy !== null}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
      >
        SVG
      </button>
      <button
        type="button"
        onClick={handlePrint}
        disabled={busy !== null}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-70"
      >
        <Printer className="h-4 w-4 text-slate-500" />
        {busy === 'print' ? 'Preparing…' : 'Print'}
      </button>
    </div>
  );
}

export function MobileStickyExportBar({
  scene,
  evenScene,
  posterScenes,
  config,
  fileStem,
  title,
  pageCount = 1,
}: Omit<ExportButtonsProps, 'stacked'>) {
  const [busy, setBusy] = useState(false);

  const isPoster = Boolean(posterScenes && posterScenes.length > 1);
  const safeStem = `${fileStem}-${config.paper}-${config.orient}`.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  const pdfFilename = isPoster
    ? `${safeStem}-${posterScenes!.length}tile-poster.pdf`
    : pageCount > 1
      ? `${safeStem}-${pageCount}pages.pdf`
      : `${safeStem}.pdf`;

  const handlePdf = async () => {
    setBusy(true);
    try {
      let bytes: Uint8Array;
      if (isPoster) {
        const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateMultiPagePdfBytes(posterScenes!, `${title} (${posterScenes!.length}-Tile Poster)`);
      } else {
        const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateVectorPdfBytes(scene, title, pageCount, evenScene);
      }
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(new Blob([copy.buffer], { type: 'application/pdf' }), pdfFilename);
      trackEvent('download_pdf', {
        style_id: config.styleId,
        paper: config.paper,
        size_mm: config.sizeMm,
        source: 'mobile_sticky',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePrint = async () => {
    setBusy(true);
    try {
      trackEvent('print_click', { style_id: config.styleId, paper: config.paper, size_mm: config.sizeMm });
      let bytes: Uint8Array;
      if (isPoster) {
        const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateMultiPagePdfBytes(posterScenes!, `${title} (${posterScenes!.length}-Tile Poster)`);
      } else {
        const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateVectorPdfBytes(scene, title, pageCount, evenScene);
      }
      printPdfBytes(bytes);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-6px_20px_-10px_rgba(15,23,42,0.18)] backdrop-blur md:hidden print:hidden">
      <button
        type="button"
        onClick={handlePdf}
        disabled={busy}
        className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[14.5px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-70"
      >
        <Download className="h-4 w-4" />
        {busy
          ? 'Building PDF…'
          : isPoster
            ? `Download ${posterScenes!.length}-Tile Poster`
            : pageCount > 1
              ? `Download PDF (${pageCount}p)`
              : 'Download Free PDF'}
      </button>
      <button
        type="button"
        onClick={handlePrint}
        aria-label="Print sheet"
        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <Printer className="h-4 w-4 text-slate-500" />
        Print
      </button>
    </div>
  );
}
