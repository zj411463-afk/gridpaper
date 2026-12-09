import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { TeacherWorksheetStudio } from '@/components/TeacherWorksheetStudio';

export const metadata: Metadata = {
  title: 'Teacher Coordinate Plane & Trig Worksheets PDF | MMGrid',
  description:
    'Free classroom math worksheet maker: -20 to 20 coordinate planes, -2π to 2π trig axes, 6-up quizzes, Name/Date headers & 1–50 page class sets. Download in 1 click.',
  alternates: { canonical: '/teacher-worksheets' },
  robots: { index: true, follow: true },
};

export default function TeacherWorksheetsPage() {
  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <TeacherWorksheetStudio />
      </main>
      <Footer />
    </>
  );
}
