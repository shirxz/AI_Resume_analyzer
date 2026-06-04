import type { Metadata } from 'next';
import './globals.css';
import { BackButton } from '../components/BackButton';

export const metadata: Metadata = {
  title: 'AI Resume Analyzer',
  description: 'Resume analysis and job matching platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <BackButton />
        {children}
      </body>
    </html>
  );
}
