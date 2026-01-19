import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Img2Vector - Convert Images to Scalable Vectors",
  description:
    "Free online tool to convert raster images (PNG, JPG) to scalable vector graphics (SVG). Powered by VTracer, processing happens entirely in your browser.",
  keywords: ["vectorizer", "image to svg", "png to svg", "jpg to svg", "vector graphics", "svg converter"],
  openGraph: {
    title: "Img2Vector - Convert Images to Scalable Vectors",
    description: "Free online tool to convert images to scalable vector graphics",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
