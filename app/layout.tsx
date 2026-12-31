import './globals.css';
import type { ReactNode } from 'react';
export const metadata = { title: 'PlayNest — Kids Toys', description: 'Fun, safe toys for kids, delivered to your door.' };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
