import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { LoadingProvider } from "@/contexts/LoadingContext";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import "./accessibility.css";
import { RoomsProvider } from "@/contexts/RoomsContext";
import { FriendProvider } from "@/contexts/FriendContext";
import { CallNotificationProvider } from "@/contexts/CallNotificationContext";
import GlobalCallNotification from "@/components/call/GlobalCallNotification";
import GlobalCallHandler from "@/components/call/GlobalCallHandler";
import { Analytics } from "@vercel/analytics/next";

// Archivo carries both voices: normal width for reading, condensed width
// (the `callsign` utility) for names and live labels.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Draw under the notch and home bar; the chat pads itself with safe-area insets.
  viewportFit: "cover",
  // Android: the on-screen keyboard shrinks the page, so the composer stays above it.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1B1F6E" },
    { media: "(prefers-color-scheme: dark)", color: "#13165A" },
  ],
};

export const metadata: Metadata = {
  title: "Banter: rooms, DMs and calls for your crew",
  description:
    "Banter is where your group talks in real time: rooms for the crew, DMs for the side chat, and voice or video when typing isn't enough.",
  keywords: "chat, video call, messaging, communication, real-time",
  authors: [{ name: "Churchill Daniel" }],
  openGraph: {
    title: "Banter: rooms, DMs and calls for your crew",
    description:
      "Rooms for the crew, DMs for the side chat, and voice or video when typing isn't enough.",
    url: "https://banter.app",
    siteName: "Banter",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Banter App",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Banter: rooms, DMs and calls for your crew",
    description:
      "Rooms for the crew, DMs for the side chat, and voice or video when typing isn't enough.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${archivo.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LoadingProvider>
            <FriendProvider>
              <RoomsProvider>
                <AuthProvider>
                  <CallNotificationProvider>
                    {children}
                    <GlobalCallNotification />
                    <GlobalCallHandler />
                  </CallNotificationProvider>
                </AuthProvider>
              </RoomsProvider>
            </FriendProvider>
            <Toaster
              position="top-right"
              reverseOrder={false}
              // Notifications wear the studio card, not the library default.
              toastOptions={{
                className: "!rounded-xl !border !border-border !bg-card !text-card-foreground !text-sm !shadow-[0_12px_32px_-12px_rgb(20_22_58/0.35)]",
                success: { iconTheme: { primary: "hsl(var(--online))", secondary: "hsl(var(--card))" } },
                error: { iconTheme: { primary: "hsl(var(--destructive))", secondary: "hsl(var(--card))" } },
              }}
            />
            <Analytics />
          </LoadingProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
