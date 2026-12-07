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

  return (
    <div className="hidden print:block print:fixed print:inset-0 print:bg-white">
      <svg
        viewBox={`0 0 ${scene.widthMm} ${scene.heightMm}`}
        style={{ width: `${scene.widthMm}mm`, height: `${scene.heightMm}mm` }}
        dangerouslySetInnerHTML={{ __html: innerSvg }}
      />
    </div>
  );
}
