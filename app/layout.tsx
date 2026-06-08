import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'Mindset Blueprint: AI Growth Assistant Pro',
  description: 'Premium AI-powered growth assistant that transforms YouTube content into comprehensive psychological frameworks and mindset shift reports.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body suppressHydrationWarning className="bg-neutral-950 text-neutral-100 font-sans antialiased selection:bg-indigo-500/30">
        {children}
      </body>
    </html>
  );
}
