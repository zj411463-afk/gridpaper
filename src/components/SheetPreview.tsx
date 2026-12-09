'use client';

import { useMemo } from 'react';
import { renderSceneToSvgInner, type GridScene } from '@/lib/grid';

interface SheetPreviewProps {
  scene: GridScene;
  widthPx: number;
  heightPx: number;
  clipId: string;
  className?: string;
}

export function SheetPreview({ scene, widthPx, heightPx, clipId, className = '' }: SheetPreviewProps) {
  const innerSvg = useMemo(() => renderSceneToSvgInner(scene, clipId), [scene, clipId]);

  return (
    <svg
      viewBox={`0 0 ${scene.widthMm} ${scene.heightMm}`}
      width={widthPx}
      height={heightPx}
      className={`bg-white ${className}`}
      dangerouslySetInnerHTML={{ __html: innerSvg }}
    />
  );
}

export function PrintableSheet({ scene }: { scene: GridScene }) {
  const innerSvg = useMemo(() => renderSceneToSvgInner(scene, 'print-sheet-clip'), [scene]);
  const printPageCss = useMemo(
    () =>
      `@media print {
        @page { size: ${scene.widthMm}mm ${scene.heightMm}mm; margin: 0; }
        html, body {
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          background: #ffffff !important;
        }
      }`,
    [scene.widthMm, scene.heightMm],
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: printPageCss }} />
      <div className="hidden print:fixed print:inset-0 print:flex print:items-center print:justify-center print:overflow-hidden print:bg-white">
        <svg
          viewBox={`0 0 ${scene.widthMm} ${scene.heightMm}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ width: '100%', height: '100%', maxWidth: '100vw', maxHeight: '100vh', display: 'block' }}
          dangerouslySetInnerHTML={{ __html: innerSvg }}
        />
      </div>
    </>
  );
}
