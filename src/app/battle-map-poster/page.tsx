import type { Metadata } from 'next';
import { BattleMapPosterStudio } from '@/components/BattleMapPosterStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'D&D Battle Map & Multi-Page Poster Tiling PDF | MMGrid',
  description:
    'Print giant 1-inch (28mm) D&D battle maps on home Letter/A4 printers with 2×2, 3×2 & 3×3 poster tiling alignment marks, or export 24×36" Arch D blueprints. Free PDF.',
  alternates: { canonical: '/battle-map-poster' },
  robots: { index: true, follow: true },
};

export default function BattleMapPosterPage() {
  return (
    <>
      <Navbar active="battle-map-poster" />
      <main className="flex-1">
        <BattleMapPosterStudio />
      </main>
      <Footer />
    </>
  );
}
