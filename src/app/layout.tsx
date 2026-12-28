import type { Metadata } from "next";
import Script from "next/script";
import {
  Covered_By_Your_Grace,
  IBM_Plex_Serif,
  Roboto_Mono,
  Playfair_Display,
  Sassy_Frass,
} from "next/font/google";
import { Providers } from "./providers";
import "./globals.scss";

const ibmPlexSerif = IBM_Plex_Serif({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-serif",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const sassyFrass = Sassy_Frass({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-signature",
  display: "swap",
});

const coveredByYourGrace = Covered_By_Your_Grace({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-marker",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TAMAGHAN MAURYA",
  description:
    "Computer Science graduate with strong problem-solving skills and a love for software engineering.",
  openGraph: {
    title: "Tamaghan Maurya",
    url: "https://www.tamaghan.com",
    type: "website",
    description:
      "Computer Science graduate with strong problem-solving skills and a love for software engineering.",
    images: [{ url: "https://www.tamaghan.com/images/Thumbnail.png" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const fontVars = [
    ibmPlexSerif.variable,
    robotoMono.variable,
    playfairDisplay.variable,
    sassyFrass.variable,
    coveredByYourGrace.variable,
  ].join(" ");

  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/images/logo.png" />
        {/* Production only, so local previews never count as visits */}
        {process.env.NODE_ENV === "production" && (
          <>
            <script
              async
              src="https://www.googletagmanager.com/gtag/js?id=G-07VX9NT2RF"
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', 'G-07VX9NT2RF');
                `,
              }}
            />
          </>
        )}
      </head>
      <body>
        <Providers>{children}</Providers>

        {/* Font Awesome kit */}
        <Script
          src="https://kit.fontawesome.com/b6d5ddd578.js"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        {/* Lottie Web Player */}
        <Script
          src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
