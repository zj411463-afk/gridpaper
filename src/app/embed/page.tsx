import type { Metadata } from 'next';
import { EmbedWidgetClient } from '@/components/EmbedWidgetClient';

export const metadata: Metadata = {
  title: 'Embeddable Graph Paper PDF Widget | MMGrid',
  robots: { index: false, follow: true },
};

export default function EmbedWidgetPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-3">
      <EmbedWidgetClient />
    </main>
  );
}
