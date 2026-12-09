'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  FileImage,
  Grid3X3,
  Minus,
  PaintBucket,
  Printer,
  Redo2,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import { printPdfBytes } from '@/lib/grid/print';

type ToolId = 'fill' | 'line' | 'label' | 'erase';

interface SnapLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

interface CellLabel {
  key: string; // "col,row"
  col: number;
  row: number;
  text: string;
  color: string;
}

interface BoardSnapshot {
  cells: Record<string, string>;
  lines: SnapLine[];
  labels: Record<string, CellLabel>;
}

const GRID_PRESETS = [
  { id: '24x18', label: '24 × 18 (Standard)', cols: 24, rows: 18 },
  { id: '32x24', label: '32 × 24 (Detailed)', cols: 32, rows: 24 },
  { id: '16x12', label: '16 × 12 (Large RPG)', cols: 16, rows: 12 },
] as const;

const PALETTE = [
  { name: 'Slate Wall', hex: '#1E293B' },
  { name: 'Blueprint Blue', hex: '#2563EB' },
  { name: 'Sky Fill', hex: '#93C5FD' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Sage Fill', hex: '#A7F3D0' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Warm Sand', hex: '#FDE68A' },
  { name: 'Coral Red', hex: '#EF4444' },
  { name: 'Violet', hex: '#8B5CF6' },
  { name: 'Stone Gray', hex: '#CBD5E1' },
] as const;

const EMPTY_SNAPSHOT: BoardSnapshot = { cells: {}, lines: [], labels: {} };

function cloneSnapshot(s: BoardSnapshot): BoardSnapshot {
  return {
    cells: { ...s.cells },
    lines: s.lines.map((l) => ({ ...l })),
    labels: Object.fromEntries(Object.entries(s.labels).map(([k, v]) => [k, { ...v }])),
  };
}

export function OnlineGraphBoard() {
  const [presetId, setPresetId] = useState<(typeof GRID_PRESETS)[number]['id']>('24x18');
  const [tool, setTool] = useState<ToolId>('fill');
  const [color, setColor] = useState<string>('#2563EB');
  const [showAxes, setShowAxes] = useState<boolean>(false);
  const [labelText, setLabelText] = useState<string>('Room A');
  const [board, setBoard] = useState<BoardSnapshot>(EMPTY_SNAPSHOT);
  const [history, setHistory] = useState<BoardSnapshot[]>([]);
  const [future, setFuture] = useState<BoardSnapshot[]>([]);
  const [draftLine, setDraftLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'print' | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const snapshotBeforeDragRef = useRef<BoardSnapshot | null>(null);

  const preset = useMemo(
    () => GRID_PRESETS.find((p) => p.id === presetId) ?? GRID_PRESETS[0],
    [presetId],
  );
  const { cols, rows } = preset;
  const cellPx = 32;
  const pad = 24;
  const svgW = cols * cellPx + pad * 2;
  const svgH = rows * cellPx + pad * 2;

  const pushHistory = useCallback((prev: BoardSnapshot) => {
    setHistory((h) => [...h.slice(-39), cloneSnapshot(prev)]);
    setFuture([]);
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [cloneSnapshot(board), ...f]);
    setHistory((h) => h.slice(0, -1));
    setBoard(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, cloneSnapshot(board)]);
    setFuture((f) => f.slice(1));
    setBoard(next);
  };

  const handleClear = () => {
    if (
      Object.keys(board.cells).length === 0 &&
      board.lines.length === 0 &&
      Object.keys(board.labels).length === 0
    ) {
      return;
    }
    pushHistory(board);
    setBoard(EMPTY_SNAPSHOT);
  };

  const getGridCoords = (clientX: number, clientY: number) => {
    const el = svgRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * svgW;
    const sy = ((clientY - rect.top) / rect.height) * svgH;
    const col = Math.floor((sx - pad) / cellPx);
    const row = Math.floor((sy - pad) / cellPx);
    const vx = Math.max(0, Math.min(cols, Math.round((sx - pad) / cellPx)));
    const vy = Math.max(0, Math.min(rows, Math.round((sy - pad) / cellPx)));
    return { col, row, vx, vy };
  };

  const applyCellAction = (col: number, row: number, activeTool: ToolId) => {
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;
    const key = `${col},${row}`;
    if (activeTool === 'fill') {
      setBoard((prev) => {
        if (prev.cells[key] === color) return prev;
        return { ...prev, cells: { ...prev.cells, [key]: color } };
      });
    } else if (activeTool === 'erase') {
      setBoard((prev) => {
        const nextCells = { ...prev.cells };
        const nextLabels = { ...prev.labels };
        delete nextCells[key];
        delete nextLabels[key];
        const nextLines = prev.lines.filter((ln) => {
          const midX = (ln.x1 + ln.x2) / 2;
          const midY = (ln.y1 + ln.y2) / 2;
          return Math.hypot(midX - (col + 0.5), midY - (row + 0.5)) > 0.75;
        });
        return { cells: nextCells, labels: nextLabels, lines: nextLines };
      });
    } else if (activeTool === 'label') {
      const txt = labelText.trim();
      if (!txt) return;
      setBoard((prev) => ({
        ...prev,
        labels: {
          ...prev.labels,
          [key]: { key, col, row, text: txt.slice(0, 18), color: '#0F172A' },
        },
      }));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getGridCoords(e.clientX, e.clientY);
    if (!pos) return;
    snapshotBeforeDragRef.current = cloneSnapshot(board);
    draggingRef.current = true;

    if (tool === 'line') {
      setDraftLine({ x1: pos.vx, y1: pos.vy, x2: pos.vx, y2: pos.vy });
    } else {
      applyCellAction(pos.col, pos.row, tool);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    const pos = getGridCoords(e.clientX, e.clientY);
    if (!pos) return;
    if (tool === 'line') {
      setDraftLine((prev) => (prev ? { ...prev, x2: pos.vx, y2: pos.vy } : null));
    } else if (tool === 'fill' || tool === 'erase') {
      applyCellAction(pos.col, pos.row, tool);
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (tool === 'line' && draftLine) {
      if (draftLine.x1 !== draftLine.x2 || draftLine.y1 !== draftLine.y2) {
        if (snapshotBeforeDragRef.current) pushHistory(snapshotBeforeDragRef.current);
        const newLine: SnapLine = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...draftLine,
          color,
        };
        setBoard((prev) => ({ ...prev, lines: [...prev.lines, newLine] }));
      }
      setDraftLine(null);
    } else if (snapshotBeforeDragRef.current) {
      pushHistory(snapshotBeforeDragRef.current);
    }
    snapshotBeforeDragRef.current = null;
  };

  const handleExportPng = async () => {
    setBusy('png');
    try {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = svgW * scale;
      canvas.height = svgH * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(scale, scale);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, svgW, svgH);

      // Filled cells
      for (const [key, fillHex] of Object.entries(board.cells)) {
        const [c, r] = key.split(',').map(Number);
        if (c < cols && r < rows) {
          ctx.fillStyle = fillHex;
          ctx.fillRect(pad + c * cellPx, pad + r * cellPx, cellPx, cellPx);
        }
      }

      // Grid lines
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.strokeStyle = c % 4 === 0 ? '#94A3B8' : '#CBD5E1';
        ctx.lineWidth = c % 4 === 0 ? 1.2 : 0.7;
        ctx.moveTo(pad + c * cellPx, pad);
        ctx.lineTo(pad + c * cellPx, pad + rows * cellPx);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.strokeStyle = r % 4 === 0 ? '#94A3B8' : '#CBD5E1';
        ctx.lineWidth = r % 4 === 0 ? 1.2 : 0.7;
        ctx.moveTo(pad, pad + r * cellPx);
        ctx.lineTo(pad + cols * cellPx, pad + r * cellPx);
        ctx.stroke();
      }

      // Optional X/Y axes
      if (showAxes) {
        const cx = pad + (cols / 2) * cellPx;
        const cy = pad + (rows / 2) * cellPx;
        ctx.beginPath();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.moveTo(pad, cy);
        ctx.lineTo(pad + cols * cellPx, cy);
        ctx.moveTo(cx, pad);
        ctx.lineTo(cx, pad + rows * cellPx);
        ctx.stroke();
      }

      // Snap lines
      ctx.lineCap = 'round';
      for (const ln of board.lines) {
        ctx.beginPath();
        ctx.strokeStyle = ln.color;
        ctx.lineWidth = 3;
        ctx.moveTo(pad + ln.x1 * cellPx, pad + ln.y1 * cellPx);
        ctx.lineTo(pad + ln.x2 * cellPx, pad + ln.y2 * cellPx);
        ctx.stroke();
      }

      // Labels
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const lbl of Object.values(board.labels)) {
        if (lbl.col < cols && lbl.row < rows) {
          ctx.fillStyle = lbl.color;
          ctx.fillText(lbl.text, pad + (lbl.col + 0.5) * cellPx, pad + (lbl.row + 0.5) * cellPx);
        }
      }

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) {
        triggerBlobDownload(blob, `mmgrid-online-board-${presetId}.png`);
        trackEvent('download_png', { style_id: 'online_board', paper: presetId });
      }
    } finally {
      setBusy(null);
    }
  };

  const buildBoardPdfBytes = async (): Promise<Uint8Array> => {
    const { PDFDocument, PDFName, StandardFonts, rgb } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    doc.setTitle('MMGrid Online Graph Paper Board');
    doc.setCreator('MMGrid (Online Graph Paper)');
    doc.catalog.set(PDFName.of('ViewerPreferences'), doc.context.obj({ PrintScaling: PDFName.of('None') }));

    // US Letter Landscape (792 x 612 pt)
    const pageW = 792;
    const pageH = 612;
    const page = doc.addPage([pageW, pageH]);
    page.setCropBox(0, 0, pageW, pageH);
    page.setTrimBox(0, 0, pageW, pageH);
    const font = await doc.embedFont(StandardFonts.HelveticaBold);

    const marginPt = 36;
    const cellPt = Math.min((pageW - marginPt * 2) / cols, (pageH - marginPt * 2) / rows);
    const gridW = cols * cellPt;
    const gridH = rows * cellPt;
    const ox = (pageW - gridW) / 2;
    const oyTop = pageH - (pageH - gridH) / 2;

    const parseHex = (hex: string) => {
      const clean = hex.replace('#', '');
      const n = parseInt(clean, 16);
      return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    };

    for (const [key, fillHex] of Object.entries(board.cells)) {
      const [c, r] = key.split(',').map(Number);
      if (c < cols && r < rows) {
        page.drawRectangle({
          x: ox + c * cellPt,
          y: oyTop - (r + 1) * cellPt,
          width: cellPt,
          height: cellPt,
          color: parseHex(fillHex),
        });
      }
    }

    for (let c = 0; c <= cols; c++) {
      page.drawLine({
        start: { x: ox + c * cellPt, y: oyTop },
        end: { x: ox + c * cellPt, y: oyTop - gridH },
        thickness: c % 4 === 0 ? 0.85 : 0.45,
        color: c % 4 === 0 ? rgb(0.58, 0.64, 0.72) : rgb(0.8, 0.84, 0.88),
      });
    }
    for (let r = 0; r <= rows; r++) {
      page.drawLine({
        start: { x: ox, y: oyTop - r * cellPt },
        end: { x: ox + gridW, y: oyTop - r * cellPt },
        thickness: r % 4 === 0 ? 0.85 : 0.45,
        color: r % 4 === 0 ? rgb(0.58, 0.64, 0.72) : rgb(0.8, 0.84, 0.88),
      });
    }

    if (showAxes) {
      const cx = ox + (cols / 2) * cellPt;
      const cy = oyTop - (rows / 2) * cellPt;
      page.drawLine({ start: { x: ox, y: cy }, end: { x: ox + gridW, y: cy }, thickness: 1.4, color: rgb(0.06, 0.09, 0.16) });
      page.drawLine({ start: { x: cx, y: oyTop }, end: { x: cx, y: oyTop - gridH }, thickness: 1.4, color: rgb(0.06, 0.09, 0.16) });
    }

    for (const ln of board.lines) {
      page.drawLine({
        start: { x: ox + ln.x1 * cellPt, y: oyTop - ln.y1 * cellPt },
        end: { x: ox + ln.x2 * cellPt, y: oyTop - ln.y2 * cellPt },
        thickness: 2.2,
        color: parseHex(ln.color),
      });
    }

    for (const lbl of Object.values(board.labels)) {
      if (lbl.col < cols && lbl.row < rows) {
        const safe = lbl.text.replace(/[^\x20-\x7E]/g, '');
        if (!safe) continue;
        const sizePt = Math.min(10, cellPt * 0.42);
        const tw = font.widthOfTextAtSize(safe, sizePt);
        page.drawText(safe, {
          x: ox + (lbl.col + 0.5) * cellPt - tw / 2,
          y: oyTop - (lbl.row + 0.5) * cellPt - sizePt * 0.35,
          size: sizePt,
          font,
          color: rgb(0.06, 0.09, 0.16),
        });
      }
    }

    return doc.save();
  };

  const handleExportPdf = async () => {
    setBusy('pdf');
    try {
      const bytes = await buildBoardPdfBytes();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(new Blob([copy.buffer], { type: 'application/pdf' }), `mmgrid-online-board-${presetId}.pdf`);
      trackEvent('download_pdf', { style_id: 'online_board', paper: presetId, source: 'online_board' });
    } finally {
      setBusy(null);
    }
  };

  const handlePrintBoard = async () => {
    setBusy('print');
    try {
      trackEvent('print_click', { style_id: 'online_board', paper: presetId });
      const bytes = await buildBoardPdfBytes();
      printPdfBytes(bytes);
    } finally {
      setBusy(null);
    }
  };

  const filledCount = Object.keys(board.cells).length;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'fill', label: 'Fill Cell', icon: PaintBucket },
              { id: 'line', label: 'Snap Line', icon: Minus },
              { id: 'label', label: 'Text Label', icon: Type },
              { id: 'erase', label: 'Eraser', icon: Eraser },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[13px] font-semibold transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {tool === 'label' ? (
          <div className="flex items-center gap-2">
            <label htmlFor="board-label-input" className="text-[12px] font-semibold text-slate-600">
              Label:
            </label>
            <input
              id="board-label-input"
              type="text"
              maxLength={18}
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              placeholder="e.g. Room A"
              className="w-36 rounded-lg border border-slate-200 px-2.5 py-1 text-[13px] font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-1.5">
          {PALETTE.map((swatch) => (
            <button
              key={swatch.hex}
              type="button"
              title={swatch.name}
              aria-label={swatch.name}
              onClick={() => setColor(swatch.hex)}
              style={{ backgroundColor: swatch.hex }}
              className={`h-6 w-6 cursor-pointer rounded-full border-2 border-white transition ${
                color === swatch.hex ? 'scale-110 ring-2 ring-blue-600' : 'ring-1 ring-slate-200 hover:scale-105'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Grid resolution"
            value={presetId}
            onChange={(e) => setPresetId(e.target.value as (typeof GRID_PRESETS)[number]['id'])}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {GRID_PRESETS.map((gp) => (
              <option key={gp.id} value={gp.id}>
                {gp.label}
              </option>
            ))}
          </select>

          <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-slate-700">
            <input
              type="checkbox"
              checked={showAxes}
              onChange={(e) => setShowAxes(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-blue-600"
            />
            X/Y Axes
          </label>

          <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo"
              aria-label="Undo"
              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo"
              aria-label="Redo"
              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Redo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              title="Clear board"
              aria-label="Clear board"
              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500 print:hidden">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Grid3X3 className="h-3.5 w-3.5 text-blue-600" />
            {cols} × {rows} Interactive Grid · {filledCount} filled cells · {board.lines.length} snap lines
          </span>
          <span>Click or drag to draw — snaps automatically to grid cells &amp; intersections</span>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="mx-auto block w-full max-w-[960px] touch-none select-none rounded-xl border border-slate-200 bg-white shadow-sm cursor-crosshair"
        >
          <rect x={0} y={0} width={svgW} height={svgH} fill="#FFFFFF" />

          {/* Filled Cells */}
          {Object.entries(board.cells).map(([key, fillHex]) => {
            const [c, r] = key.split(',').map(Number);
            if (c >= cols || r >= rows) return null;
            return (
              <rect
                key={key}
                x={pad + c * cellPx}
                y={pad + r * cellPx}
                width={cellPx}
                height={cellPx}
                fill={fillHex}
              />
            );
          })}

          {/* Grid Lines */}
          {Array.from({ length: cols + 1 }, (_, c) => (
            <line
              key={`v-${c}`}
              x1={pad + c * cellPx}
              y1={pad}
              x2={pad + c * cellPx}
              y2={pad + rows * cellPx}
              stroke={c % 4 === 0 ? '#94A3B8' : '#E2E8F0'}
              strokeWidth={c % 4 === 0 ? 1.15 : 0.75}
            />
          ))}
          {Array.from({ length: rows + 1 }, (_, r) => (
            <line
              key={`h-${r}`}
              x1={pad}
              y1={pad + r * cellPx}
              x2={pad + cols * cellPx}
              y2={pad + r * cellPx}
              stroke={r % 4 === 0 ? '#94A3B8' : '#E2E8F0'}
              strokeWidth={r % 4 === 0 ? 1.15 : 0.75}
            />
          ))}

          {/* Optional Coordinate Axes */}
          {showAxes ? (
            <g>
              <line
                x1={pad}
                y1={pad + (rows / 2) * cellPx}
                x2={pad + cols * cellPx}
                y2={pad + (rows / 2) * cellPx}
                stroke="#0F172A"
                strokeWidth={2}
              />
              <line
                x1={pad + (cols / 2) * cellPx}
                y1={pad}
                x2={pad + (cols / 2) * cellPx}
                y2={pad + rows * cellPx}
                stroke="#0F172A"
                strokeWidth={2}
              />
            </g>
          ) : null}

          {/* Committed Snap Lines */}
          {board.lines.map((ln) => (
            <line
              key={ln.id}
              x1={pad + ln.x1 * cellPx}
              y1={pad + ln.y1 * cellPx}
              x2={pad + ln.x2 * cellPx}
              y2={pad + ln.y2 * cellPx}
              stroke={ln.color}
              strokeWidth={3}
              strokeLinecap="round"
            />
          ))}

          {/* Active Draft Line */}
          {draftLine ? (
            <line
              x1={pad + draftLine.x1 * cellPx}
              y1={pad + draftLine.y1 * cellPx}
              x2={pad + draftLine.x2 * cellPx}
              y2={pad + draftLine.y2 * cellPx}
              stroke={color}
              strokeWidth={3}
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          ) : null}

          {/* Cell Labels */}
          {Object.values(board.labels).map((lbl) =>
            lbl.col < cols && lbl.row < rows ? (
              <text
                key={lbl.key}
                x={pad + (lbl.col + 0.5) * cellPx}
                y={pad + (lbl.row + 0.5) * cellPx}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={11.5}
                fontWeight={600}
                fill={lbl.color}
              >
                {lbl.text}
              </text>
            ) : null,
          )}
        </svg>

        {/* Export Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={busy !== null}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[14.5px] font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-70"
          >
            <Download className="h-4 w-4" />
            {busy === 'pdf' ? 'Building PDF…' : 'Download Vector PDF'}
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            disabled={busy !== null}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-70"
          >
            <FileImage className="h-4 w-4 text-slate-500" />
            {busy === 'png' ? 'Exporting…' : 'Download PNG'}
          </button>
          <button
            type="button"
            onClick={handlePrintBoard}
            disabled={busy !== null}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-70"
          >
            <Printer className="h-4 w-4 text-slate-500" />
            {busy === 'print' ? 'Preparing…' : 'Print Board'}
          </button>
        </div>
      </div>
    </div>
  );
}
