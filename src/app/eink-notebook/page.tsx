import type { Metadata } from 'next';
import { EinkNotebookStudio } from '@/components/EinkNotebookStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Free Hyperlinked E-Ink & GoodNotes Notebook PDF | MMGrid',
  description:
    'Build a free hyperlinked PDF notebook with clickable tabs & Master Index for reMarkable 2, Paper Pro, Kindle Scribe, Supernote & iPad GoodNotes. Exact ratio, zero lag.',
  alternates: { canonical: '/eink-notebook' },
  robots: { index: true, follow: true },
};

export default function EinkNotebookPage() {
  return (
    <>
      <Navbar active="eink-notebook" />
      <main className="flex-1">
        <EinkNotebookStudio />
      </main>
      <Footer />
    </>
  );
}
