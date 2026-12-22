import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kokan Job Connect — Admin Panel',
  description: 'Administration & Moderation Portal for Kokan Job Connect',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
