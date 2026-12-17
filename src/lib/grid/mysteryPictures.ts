import { PAPERS } from './engine';
import type { DrawCommand, GridScene, PaperId } from './types';

export interface MysteryPictureSpec {
  id: string;
  name: string;
  difficulty: string;
  quadrants: string;
  quadrantMode?: '4q' | 'q1';
  maxCoord?: number;
  pointCount: number;
  shapes: { label: string; points: [number, number][] }[];
}

export const MYSTERY_PICTURES: MysteryPictureSpec[] = [
  {
    id: 'rocket',
    name: 'Space Rocket',
    difficulty: 'Grade 6–8',
    quadrants: '4 Quadrants (-10 to 10)',
    pointCount: 19,
    shapes: [
      {
        label: 'Body',
        points: [
          [0, 9],
          [3, 5],
          [3, -4],
          [6, -7],
          [3, -7],
          [2, -5],
          [-2, -5],
          [-3, -7],
          [-6, -7],
          [-3, -4],
          [-3, 5],
          [0, 9],
        ],
      },
      {
        label: 'Window',
        points: [
          [-1, 3],
          [1, 3],
          [1, 1],
          [-1, 1],
          [-1, 3],
        ],
      },
      {
        label: 'Flame',
        points: [
          [-2, -5],
          [0, -9],
          [2, -5],
        ],
      },
    ],
  },
  {
    id: 'star',
    name: 'Classic 5-Point Star',
    difficulty: 'Grade 5–7',
    quadrants: '4 Quadrants (-10 to 10)',
    pointCount: 11,
    shapes: [
      {
        label: 'Star Outline',
        points: [
          [0, 9],
          [2, 3],
          [9, 3],
          [3, -1],
          [5, -8],
          [0, -4],
          [-5, -8],
          [-3, -1],
          [-9, 3],
          [-2, 3],
          [0, 9],
        ],
      },
    ],
  },
  {
    id: 'sailboat',
    name: 'Ocean Sailboat',
    difficulty: 'Grade 5–8',
    quadrants: '4 Quadrants (-10 to 10)',
    pointCount: 15,
    shapes: [
      {
        label: 'Hull',
        points: [
          [-8, -3],
          [8, -3],
          [5, -7],
          [-5, -7],
          [-8, -3],
        ],
      },
      {
        label: 'Main Sail',
        points: [
          [0, -3],
          [0, 8],
          [7, -1],
          [0, -1],
        ],
      },
      {
        label: 'Front Sail',
        points: [
          [-1, -1],
          [-1, 6],
          [-6, -1],
          [-1, -1],
        ],
      },
    ],
  },
  {
    id: 'heart',
    name: 'Geometric Heart',
    difficulty: 'Grade 5–7',
    quadrants: '4 Quadrants (-10 to 10)',
    pointCount: 13,
    shapes: [
      {
        label: 'Heart',
        points: [
          [0, -8],
          [5, -3],
          [8, 1],
          [8, 5],
          [5, 8],
          [2, 8],
          [0, 5],
          [-2, 8],
          [-5, 8],
          [-8, 5],
          [-8, 1],
          [-5, -3],
          [0, -8],
        ],
      },
    ],
  },
  {
    id: 'pine',
    name: 'Evergreen Pine Tree',
    difficulty: 'Grade 6–8',
    quadrants: '4 Quadrants (-10 to 10)',
    pointCount: 18,
    shapes: [
      {
        label: 'Tree',
        points: [
          [0, 9],
          [4, 4],
          [2, 4],
          [6, 0],
          [3, 0],
          [8, -5],
          [2, -5],
          [2, -9],
          [-2, -9],
          [-2, -5],
          [-8, -5],
          [-3, 0],
          [-6, 0],
          [-2, 4],
          [-4, 4],
          [0, 9],
        ],
      },
    ],
  },
  {
    id: 'q1-house',
    name: 'Cozy House (Quadrant 1)',
    difficulty: 'Grade 4–5',
    quadrants: 'Quadrant 1 Positive Only (0 to 15)',
    quadrantMode: 'q1',
    maxCoord: 15,
    pointCount: 25,
    shapes: [
      {
        label: 'Walls & Roof',
        points: [
          [2, 2],
          [2, 9],
          [1, 9],
          [7, 14],
          [13, 9],
          [12, 9],
          [12, 2],
          [2, 2],
        ],
      },
      {
        label: 'Door',
        points: [
          [6, 2],
          [6, 6],
          [8, 6],
          [8, 2],
        ],
      },
      {
        label: 'Left Window',
        points: [
          [3, 5],
          [5, 5],
          [5, 7],
          [3, 7],
          [3, 5],
        ],
      },
      {
        label: 'Right Window',
        points: [
          [9, 5],
          [11, 5],
          [11, 7],
          [9, 7],
          [9, 5],
        ],
      },
      {
        label: 'Chimney',
        points: [
          [9, 12],
          [9, 14],
          [11, 14],
          [11, 10],
        ],
      },
    ],
  },
  {
    id: 'q1-crown',
    name: 'Royal Crown (Quadrant 1)',
    difficulty: 'Grade 4–5',
    quadrants: 'Quadrant 1 Positive Only (0 to 15)',
    quadrantMode: 'q1',
    maxCoord: 15,
    pointCount: 15,
    shapes: [
      {
        label: 'Crown Outline',
        points: [
          [3, 3],
          [13, 3],
          [14, 11],
          [11, 7],
          [8, 13],
          [5, 7],
          [2, 11],
          [3, 3],
        ],
      },
      {
        label: 'Crown Band',
        points: [
          [3, 5],
          [13, 5],
        ],
      },
      {
        label: 'Center Jewel',
        points: [
          [8, 10],
          [9, 9],
          [8, 8],
          [7, 9],
          [8, 10],
        ],
      },
    ],
  },
];

function buildCoordPlaneCommands(
  ox: number,
  oy: number,
  cell: number,
  range: number,
): DrawCommand[] {
  const cmds: DrawCommand[] = [];
  const half = range * cell;
  const left = ox - half;
  const right = ox + half;
  const top = oy - half;
  const bottom = oy + half;

  // Grid lines
  for (let i = -range; i <= range; i++) {
    const isMajor = i % 5 === 0;
    const isAxis = i === 0;
    const x = ox + i * cell;
    const y = oy - i * cell;
    if (!isAxis) {
      cmds.push({
        kind: 'line',
        x1: x,
        y1: top,
        x2: x,
        y2: bottom,
        width: isMajor ? 0.35 : 0.16,
        color: isMajor ? '#94A3B8' : '#CBD5E1',
      });
      cmds.push({
        kind: 'line',
        x1: left,
        y1: y,
        x2: right,
        y2: y,
        width: isMajor ? 0.35 : 0.16,
        color: isMajor ? '#94A3B8' : '#CBD5E1',
      });
    }
  }

  // Bold X & Y Axes
  cmds.push({ kind: 'line', x1: left - 2, y1: oy, x2: right + 2, y2: oy, width: 0.65, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: top - 2, x2: ox, y2: bottom + 2, width: 0.65, color: '#0F172A' });

  // Axis arrows
  const a = 2.0;
  cmds.push({ kind: 'line', x1: right + 2, y1: oy, x2: right + 2 - a, y2: oy - a * 0.65, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: right + 2, y1: oy, x2: right + 2 - a, y2: oy + a * 0.65, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: left - 2, y1: oy, x2: left - 2 + a, y2: oy - a * 0.65, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: left - 2, y1: oy, x2: left - 2 + a, y2: oy + a * 0.65, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: top - 2, x2: ox - a * 0.65, y2: top - 2 + a, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: top - 2, x2: ox + a * 0.65, y2: top - 2 + a, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: bottom + 2, x2: ox - a * 0.65, y2: bottom + 2 - a, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: bottom + 2, x2: ox + a * 0.65, y2: bottom + 2 - a, width: 0.55, color: '#0F172A' });

  // Axis letters
  cmds.push({ kind: 'text', x: right + 3.4, y: oy + 1.1, text: 'x', size: 3.4, color: '#0F172A', italic: true });
  cmds.push({ kind: 'text', x: ox + 2.2, y: top - 1.2, text: 'y', size: 3.4, color: '#0F172A', italic: true });

  // Origin 0 + Axis tick labels every 2 units with crisp white halo
  cmds.push({ kind: 'rect', x: ox - 3.6, y: oy + 0.9, w: 2.5, h: 2.8, fill: '#FFFFFF', opacity: 0.92 });
  cmds.push({ kind: 'text', x: ox - 1.5, y: oy + 3.2, text: '0', size: 2.2, color: '#334155', anchor: 'end' });
  for (let i = -range; i <= range; i += 2) {
    if (i === 0) continue;
    const lx = ox + i * cell;
    const ly = oy - i * cell;
    const label = String(i);
    const hw = Math.max(2.6, label.length * 1.55 + 0.8);
    cmds.push({ kind: 'line', x1: lx, y1: oy - 0.9, x2: lx, y2: oy + 0.9, width: 0.45, color: '#0F172A' });
    cmds.push({ kind: 'rect', x: lx - hw / 2, y: oy + 1.15, w: hw, h: 2.75, fill: '#FFFFFF', opacity: 0.92 });
    cmds.push({
      kind: 'text',
      x: lx,
      y: oy + 3.6,
      text: label,
      size: 2.3,
      color: '#334155',
      anchor: 'middle',
    });
    cmds.push({ kind: 'line', x1: ox - 0.9, y1: ly, x2: ox + 0.9, y2: ly, width: 0.45, color: '#0F172A' });
    cmds.push({ kind: 'rect', x: ox - 1.5 - hw, y: ly - 1.35, w: hw, h: 2.75, fill: '#FFFFFF', opacity: 0.92 });
    cmds.push({
      kind: 'text',
      x: ox - 1.6,
      y: ly + 0.8,
      text: label,
      size: 2.3,
      color: '#334155',
      anchor: 'end',
    });
  }

  return cmds;
}

function buildQ1CoordPlaneCommands(
  ox: number,
  oy: number,
  cell: number,
  maxCoord: number,
): DrawCommand[] {
  const cmds: DrawCommand[] = [];
  const span = maxCoord * cell;
  const left = ox;
  const right = ox + span;
  const top = oy - span;
  const bottom = oy;

  // Grid lines (0..maxCoord)
  for (let i = 1; i <= maxCoord; i++) {
    const isMajor = i % 5 === 0;
    const x = ox + i * cell;
    const y = oy - i * cell;
    cmds.push({
      kind: 'line',
      x1: x,
      y1: top,
      x2: x,
      y2: bottom,
      width: isMajor ? 0.35 : 0.16,
      color: isMajor ? '#94A3B8' : '#CBD5E1',
    });
    cmds.push({
      kind: 'line',
      x1: left,
      y1: y,
      x2: right,
      y2: y,
      width: isMajor ? 0.35 : 0.16,
      color: isMajor ? '#94A3B8' : '#CBD5E1',
    });
  }

  // Bold positive X & Y Axes
  cmds.push({ kind: 'line', x1: left, y1: oy, x2: right + 3, y2: oy, width: 0.65, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: bottom, x2: ox, y2: top - 3, width: 0.65, color: '#0F172A' });

  // Positive axis arrows
  const a = 2.0;
  cmds.push({ kind: 'line', x1: right + 3, y1: oy, x2: right + 3 - a, y2: oy - a * 0.65, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: right + 3, y1: oy, x2: right + 3 - a, y2: oy + a * 0.65, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: top - 3, x2: ox - a * 0.65, y2: top - 3 + a, width: 0.55, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: ox, y1: top - 3, x2: ox + a * 0.65, y2: top - 3 + a, width: 0.55, color: '#0F172A' });

  // Axis letters
  cmds.push({ kind: 'text', x: right + 4.4, y: oy + 1.1, text: 'x', size: 3.4, color: '#0F172A', italic: true });
  cmds.push({ kind: 'text', x: ox + 2.2, y: top - 2.0, text: 'y', size: 3.4, color: '#0F172A', italic: true });

  // Origin 0 and every integer tick 1..maxCoord
  cmds.push({ kind: 'text', x: ox - 1.8, y: oy + 3.6, text: '0', size: 2.4, color: '#334155', anchor: 'end' });
  for (let i = 1; i <= maxCoord; i++) {
    const lx = ox + i * cell;
    const ly = oy - i * cell;
    cmds.push({ kind: 'line', x1: lx, y1: oy - 0.9, x2: lx, y2: oy + 0.9, width: 0.42, color: '#0F172A' });
    cmds.push({ kind: 'text', x: lx, y: oy + 4.0, text: String(i), size: 2.35, color: '#334155', anchor: 'middle' });
    cmds.push({ kind: 'line', x1: ox - 0.9, y1: ly, x2: ox + 0.9, y2: ly, width: 0.42, color: '#0F172A' });
    cmds.push({ kind: 'text', x: ox - 1.9, y: ly + 0.85, text: String(i), size: 2.35, color: '#334155', anchor: 'end' });
  }

  return cmds;
}

function wrapPointsText(points: [number, number][], maxChars = 68): string[] {
  const tokens = points.map(([x, y]) => `(${x}, ${y})`);
  const lines: string[] = [];
  let cur = '';
  for (const tok of tokens) {
    const next = cur ? `${cur}, ${tok}` : tok;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = tok;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(`${cur}  [STOP]`);
  return lines;
}

export function buildMysteryPictureScenes(
  pictureId: string,
  paper: PaperId = 'letter',
): { student: GridScene; answer: GridScene; spec: MysteryPictureSpec } {
  const spec = MYSTERY_PICTURES.find((p) => p.id === pictureId) ?? MYSTERY_PICTURES[0];
  const p = PAPERS[paper] ?? PAPERS.letter;
  const W = p.widthMm;
  const H = p.heightMm;
  const isQ1 = spec.quadrantMode === 'q1';
  const maxCoord = spec.maxCoord ?? 10;
  const range = 10;
  const gridSpan = 148;
  const cell = isQ1 ? gridSpan / maxCoord : 7.4; // 148 mm square grid
  const ox = isQ1 ? (W - gridSpan) / 2 + 2 : W / 2;
  const oy = isQ1 ? 32 + gridSpan : 32 + range * cell; // top of grid at 32 mm, bottom at 180 mm
  const gridBottom = isQ1 ? oy : oy + range * cell;

  const makePage = (isAnswer: boolean): GridScene => {
    const commands: DrawCommand[] = [];

    // Header
    if (isAnswer) {
      commands.push({
        kind: 'text',
        x: 15,
        y: 16,
        text: `ANSWER KEY — Coordinate Plane Mystery Picture: ${spec.name}`,
        size: 4.5,
        color: '#1D4ED8',
      });
      commands.push({
        kind: 'text',
        x: 15,
        y: 22.5,
        text: `${spec.quadrants} · ${spec.difficulty} · Free CC0 Classroom Worksheet (mmgrid.com)`,
        size: 2.9,
        color: '#64748B',
      });
    } else {
      commands.push({
        kind: 'text',
        x: 15,
        y: 14.5,
        text: 'Name: ___________________________',
        size: 3.3,
        color: '#334155',
      });
      commands.push({
        kind: 'text',
        x: W - 15,
        y: 14.5,
        text: 'Date: _______________',
        size: 3.3,
        color: '#334155',
        anchor: 'end',
      });
      commands.push({
        kind: 'text',
        x: W / 2,
        y: 23,
        text: 'Coordinate Plane Mystery Picture — Plot & Connect the Points',
        size: 4.1,
        color: '#0F172A',
        anchor: 'middle',
      });
    }

    // Coordinate Plane
    commands.push(
      ...(isQ1 ? buildQ1CoordPlaneCommands(ox, oy, cell, maxCoord) : buildCoordPlaneCommands(ox, oy, cell, range)),
    );

    // Answer Key plotted lines & dots
    if (isAnswer) {
      for (const sh of spec.shapes) {
        for (let i = 0; i < sh.points.length - 1; i++) {
          const [x1, y1] = sh.points[i];
          const [x2, y2] = sh.points[i + 1];
          commands.push({
            kind: 'line',
            x1: ox + x1 * cell,
            y1: oy - y1 * cell,
            x2: ox + x2 * cell,
            y2: oy - y2 * cell,
            width: 0.95,
            color: '#1D4ED8',
          });
        }
        for (const [x, y] of sh.points) {
          commands.push({
            kind: 'circle',
            cx: ox + x * cell,
            cy: oy - y * cell,
            r: 1.05,
            fill: '#DC2626',
          });
        }
      }
    }

    // Coordinate list box below grid (y = 191..H-12)
    let curY = gridBottom + 11;
    commands.push({
      kind: 'rect',
      x: 15,
      y: curY - 4,
      w: W - 30,
      h: H - curY - 8,
      stroke: '#CBD5E1',
      strokeWidth: 0.35,
    });
    commands.push({
      kind: 'text',
      x: 19,
      y: curY + 1.5,
      text: isAnswer
        ? `Plotted Coordinates (${spec.name}):`
        : 'Directions: Plot each ordered pair (x, y) in order and connect with straight lines. Lift pencil at [STOP].',
      size: 3.0,
      color: '#0F172A',
    });
    curY += 7.5;

    for (const sh of spec.shapes) {
      const wrapped = wrapPointsText(sh.points, 72);
      for (let i = 0; i < wrapped.length; i++) {
        const prefix = i === 0 ? `${sh.label}: ` : '    ';
        commands.push({
          kind: 'text',
          x: 19,
          y: curY,
          text: `${prefix}${wrapped[i]}`,
          size: 2.85,
          color: '#334155',
        });
        curY += 5.1;
      }
      curY += 1.2;
    }

    return {
      widthMm: W,
      heightMm: H,
      clipBox: { x: 0, y: 0, w: W, h: H },
      commands,
      info: isAnswer ? `Answer Key: ${spec.name} (${paper.toUpperCase()})` : `Student Worksheet (${spec.pointCount} points · ${paper.toUpperCase()})`,
    };
  };

  return {
    student: makePage(false),
    answer: makePage(true),
    spec,
  };
}
