import "./globals.css";
import { ReactNode } from "react";
import Navbar from "./components/Navbar";
import { Outfit } from "next/font/google";
import BackgroundBlobs from "./components/BackgroundBlobs";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["100","200","300","400","500","600","700","800","900"],
  variable: "--font-outfit",
});

export const metadata = {
  title: "CampusFlow",
  description: "Role-based campus task & credit management",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={outfit.className}>
      <body className="relative min-h-screen bg-gradient-to-br from-[#eef2ff] via-white to-[#ecfeff] text-gray-800">
        
        {/* Background blobs fixed in viewport */}
        <div className="fixed inset-0 -z-10">
          <BackgroundBlobs />
        </div>

        {/* Main content */}
        <div className="min-h-screen flex flex-col relative z-10">
          {/* Navbar */}
          <Navbar />

          {/* Page content */}
          <main className="flex-1 ">{children}</main>

          {/* Footer */}
          <footer className="bg-white shadow-inner text-center py-4 text-sm">
            © 2026 Campus Task & Credit System
          </footer>
        </div>
      </body>
    </html>
  );
}