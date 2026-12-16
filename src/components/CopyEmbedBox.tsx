'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const EMBED_SNIPPET = `<iframe src="https://mmgrid.com/embed" width="100%" height="310" style="border:0;max-width:560px;" title="MMGrid Free Printable Graph Paper Generator" loading="lazy"></iframe>\n<p style="font-size:12px;">Free printable graph paper by <a href="https://mmgrid.com/">MMGrid</a></p>`;

export function CopyEmbedBox() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMBED_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between gap-2 pb-1.5">
        <span className="text-[12px] font-semibold text-slate-500">HTML Embed Snippet</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-[12px] font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Embed Code'}
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-all rounded-xl border border-slate-200 bg-white p-3.5 text-[12.5px] leading-relaxed text-slate-800">
        {EMBED_SNIPPET}
      </pre>
    </div>
  );
}
