import type { DrawCommand, GridScene } from './types';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCommandSvg(cmd: DrawCommand): string {
  switch (cmd.kind) {
    case 'line': {
      const attrs = [
        `x1="${cmd.x1}"`,
        `y1="${cmd.y1}"`,
        `x2="${cmd.x2}"`,
        `y2="${cmd.y2}"`,
        `stroke="${cmd.color}"`,
        `stroke-width="${cmd.width}"`,
      ];
      if (cmd.dashMm) attrs.push(`stroke-dasharray="${cmd.dashMm} ${cmd.dashMm}"`);
      if (cmd.opacity !== undefined) attrs.push(`opacity="${cmd.opacity}"`);
      return `<line ${attrs.join(' ')}/>`;
    }
    case 'rect': {
      const attrs = [
        `x="${cmd.x}"`,
        `y="${cmd.y}"`,
        `width="${cmd.w}"`,
        `height="${cmd.h}"`,
        `fill="${cmd.fill ?? 'none'}"`,
      ];
      if (cmd.stroke) attrs.push(`stroke="${cmd.stroke}"`);
      if (cmd.strokeWidth) attrs.push(`stroke-width="${cmd.strokeWidth}"`);
      if (cmd.opacity !== undefined) attrs.push(`opacity="${cmd.opacity}"`);
      if (cmd.rx) attrs.push(`rx="${cmd.rx}"`);
      return `<rect ${attrs.join(' ')}/>`;
    }
    case 'circle': {
      const attrs = [
        `cx="${cmd.cx}"`,
        `cy="${cmd.cy}"`,
        `r="${cmd.r}"`,
        `fill="${cmd.fill ?? 'none'}"`,
      ];
      if (cmd.stroke) attrs.push(`stroke="${cmd.stroke}"`);
      if (cmd.strokeWidth) attrs.push(`stroke-width="${cmd.strokeWidth}"`);
      return `<circle ${attrs.join(' ')}/>`;
    }
    case 'polygon': {
      const pts = cmd.points.map(([x, y]) => `${x},${y}`).join(' ');
      return `<polygon points="${pts}" fill="${cmd.fill ?? 'none'}" stroke="${cmd.stroke}" stroke-width="${cmd.strokeWidth}"/>`;
    }
    case 'triangle': {
      const pts = cmd.points.map(([x, y]) => `${x},${y}`).join(' ');
      return `<polygon points="${pts}" fill="${cmd.fill}"/>`;
    }
    case 'text': {
      const attrs = [
        `x="${cmd.x}"`,
        `y="${cmd.y}"`,
        `font-size="${cmd.size}"`,
        `font-family="Inter,system-ui,-apple-system,sans-serif"`,
        `fill="${cmd.color}"`,
      ];
      if (cmd.anchor && cmd.anchor !== 'start') attrs.push(`text-anchor="${cmd.anchor}"`);
      if (cmd.italic) attrs.push(`font-style="italic"`);
      attrs.push(`xml:space="preserve"`);
      attrs.push(`style="white-space:pre"`);
      return `<text ${attrs.join(' ')}>${escapeXml(cmd.text)}</text>`;
    }
  }
}

export function renderSceneToSvgInner(scene: GridScene, clipId = 'gp-clip'): string {
  const unclipped: string[] = [];
  const clipped: string[] = [];

  for (const cmd of scene.commands) {
    const svg = renderCommandSvg(cmd);
    if ('clip' in cmd && cmd.clip) {
      clipped.push(svg);
    } else {
      unclipped.push(svg);
    }
  }

  if (clipped.length === 0) {
    return unclipped.join('');
  }

  const { x, y, w, h } = scene.clipBox;
  const clipBlock = `<defs><clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${clipId})">${clipped.join('')}</g>`;
  return unclipped.join('') + clipBlock;
}

export function renderSceneToSvgDocument(scene: GridScene, widthPx?: number, heightPx?: number): string {
  const wAttr = widthPx ? `${widthPx}` : `${scene.widthMm}mm`;
  const hAttr = heightPx ? `${heightPx}` : `${scene.heightMm}mm`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${scene.widthMm} ${scene.heightMm}" width="${wAttr}" height="${hAttr}"><rect width="${scene.widthMm}" height="${scene.heightMm}" fill="#FFFFFF"/>${renderSceneToSvgInner(scene, 'doc-clip')}</svg>`;
}
