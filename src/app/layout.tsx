import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luma Cart",
  description: "A mobile-friendly storefront built with Next.js, Tailwind CSS, Formik, and Yup.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
