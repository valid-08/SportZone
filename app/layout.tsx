import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";
import AmbientSound from "./components/AmbientSound";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Dushanbe Stadiums | DS",
  description: "Book the best football fields in Dushanbe",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          {children}
          <AmbientSound />
        </Providers>
      </body>
    </html>
  );
}
