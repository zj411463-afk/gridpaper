import Link from 'next/link';

export function SpecialtyHubsSection() {
  return (
    <section
      id="specialty-hubs"
      aria-labelledby="specialty-hubs-heading"
      className="mx-auto max-w-[1240px] px-5 pt-10 pb-2 sm:px-7 print:hidden"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 uppercase">
              Dedicated Studios · 100% Free
            </span>
            <h2 id="specialty-hubs-heading" className="mt-1.5 text-[20px] font-extrabold tracking-tight text-slate-900 sm:text-[22px]">
              Specialty Hubs: Classrooms, D&amp;D Maps, E-Ink Notebooks &amp; Online Board
            </h2>
          </div>
          <p className="text-[13px] text-slate-500">
            Focused, standalone workspaces—no sign-up, no watermark, exact vector scale.
          </p>
        </div>

        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Hyperlinked E-Ink & GoodNotes Notebook */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-[16px] text-white" aria-hidden="true">
                📑
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-[14.5px] font-bold text-slate-900">Hyperlinked E-Ink PDF</h3>
                <p className="truncate text-[11.5px] text-slate-500">reMarkable · Scribe · GoodNotes</p>
              </div>
            </div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
              Build a custom multi-section PDF notebook with clickable sidebar tabs, Master Index &amp; exact device ratios—zero lag, 100% free.
            </p>
            <div className="mt-auto flex flex-col gap-1.5 pt-3.5 text-[12.5px] font-semibold">
              <Link
                href="/eink-notebook"
                className="flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-white transition hover:bg-slate-800"
              >
                <span>Build Hyperlinked Notebook</span>
                <span>→</span>
              </Link>
              <a
                href="/?style=dot&size=5&paper=a4&twoup=1#generator"
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 transition hover:border-slate-900"
              >
                <span>2-Up A5 BuJo Cut-Sheet</span>
                <span>→</span>
              </a>
            </div>
          </div>

          {/* Card 2: Teacher Studio */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-100 text-[17px]" aria-hidden="true">
                🎓
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-[14.5px] font-bold text-slate-900">Teacher Math &amp; Trig</h3>
                <p className="truncate text-[11.5px] text-slate-500">Name/Date · -20~20 · -2π~2π</p>
              </div>
            </div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
              Classroom worksheet maker with Name / Date / Class headers, -20 to 20 planes, π/2 trig axes, and 1–30 page class sets.
            </p>
            <div className="mt-auto flex flex-col gap-1.5 pt-3.5 text-[12.5px] font-semibold">
              <Link
                href="/teacher-worksheets"
                className="flex items-center justify-between rounded-lg bg-blue-600 px-3 py-2 text-white transition hover:bg-blue-700"
              >
                <span>Open Teacher Studio</span>
                <span>→</span>
              </Link>
              <a
                href="/pdfs/coordinate-plane-teacher-pack-letter.pdf"
                download
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 transition hover:border-blue-600 hover:text-blue-700"
              >
                <span>10-Page Teacher Pack PDF</span>
                <span>↓</span>
              </a>
            </div>
          </div>

          {/* Card 3: D&D Battle Map & Poster Tiling Studio */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-100 text-[17px]" aria-hidden="true">
                🗺️
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-[14.5px] font-bold text-slate-900">D&amp;D Poster Tiling</h3>
                <p className="truncate text-[11.5px] text-slate-500">2×2 / 3×2 / 3×3 · 24×36&quot; Arch D</p>
              </div>
            </div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
              Tile true 1-inch (28 mm) RPG battle maps across 4–9 home Letter/A4 sheets with corner trim marks, or export 24×36&quot; blueprints.
            </p>
            <div className="mt-auto flex flex-col gap-1.5 pt-3.5 text-[12.5px] font-semibold">
              <Link
                href="/battle-map-poster"
                className="flex items-center justify-between rounded-lg bg-emerald-600 px-3 py-2 text-white transition hover:bg-emerald-700"
              >
                <span>Open D&amp;D Poster Studio</span>
                <span>→</span>
              </Link>
              <a
                href="/?style=square&size=25.4&paper=archd#generator"
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700"
              >
                <span>Quick 24×36&quot; Arch D Blueprint</span>
                <span>→</span>
              </a>
            </div>
          </div>

          {/* Card 4: Online Drawing Board */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-100 text-[17px]" aria-hidden="true">
                ✏️
              </span>
              <div className="min-w-0">
                <h3 className="truncate text-[14.5px] font-bold text-slate-900">Online Graph Board</h3>
                <p className="truncate text-[11.5px] text-slate-500">Fill Cells · Snap Lines · Export</p>
              </div>
            </div>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
              Color squares, snap straight lines, toggle X/Y axes, and add text labels directly in your browser—then export Vector PDF or PNG.
            </p>
            <div className="mt-auto flex flex-col gap-1.5 pt-3.5 text-[12.5px] font-semibold">
              <Link
                href="/online-graph-paper"
                className="flex items-center justify-between rounded-lg bg-violet-600 px-3 py-2 text-white transition hover:bg-violet-700"
              >
                <span>Open Online Board</span>
                <span>→</span>
              </Link>
              <Link
                href="/coordinate-plane"
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 transition hover:border-violet-600 hover:text-violet-700"
              >
                <span>Printable X/Y Coordinate PDFs</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
