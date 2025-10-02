import type { Metadata } from "next";
import { Inter } from "next/font/google"
import "./globals.css";
import { getSession } from '@/src/lib/auth'
import Header from '@/components/ui/Header'

const inter = Inter({ subsets: ['latin'] });
export const metadata: Metadata = {
  title: "Prestamos LSC UABC",
  description: "Sistema de prestamos LSC UABC",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession()
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-100`}>
  <Header session={session} />
        {children}
      </body>
    </html>
  );
}
