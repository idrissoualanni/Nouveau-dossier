import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { AppSidebar } from '@/components/nav/Sidebar'
import ClientNavWrapper from '@/components/nav/ClientNavWrapper'
import { SidebarOpenButton } from '@/components/nav/SidebarOpenButton'
import { SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'Campus Connect — Le réseau des étudiants africains',
  description:
    'Connectez-vous avec des étudiants, clubs et entreprises à travers l\'Afrique francophone. Publiez vos projets, trouvez de l\'aide et lancez votre carrière.',
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: true,
}

import { CSPostHogProvider } from '@/components/PostHogProvider'
import InstallPWA from '@/components/InstallPWA'
import GAPageView from '@/components/GAPageView'
import { ThemeProvider } from '@/components/ThemeProvider'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={cn("dark font-sans", geist.variable)}>
      <head>
        {/* Apply saved theme before React hydrates — prevents flash */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            var t = localStorage.getItem('cc_theme');
            var html = document.documentElement;
            html.classList.remove('dark', 'light');
            html.classList.add(t === 'light' ? 'light' : 'dark');
          })();
          window.addEventListener('beforeinstallprompt', function(e) {
            e.preventDefault();
            window.__pwaInstallEvent = e;
          });
        ` }} />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Campus Connect" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="msapplication-TileImage" content="/icons/icon-192x192.png" />
        <meta name="msapplication-TileColor" content="#4f46e5" />
        <meta name="theme-color" content="#4f46e5" />
        
        {/* Google Analytics */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
          `}
        </Script>
        <Script id="service-worker" strategy="lazyOnload">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js').then(function(reg) {
                  if ('Notification' in window && Notification.permission === 'default') {
                    Notification.requestPermission();
                  }
                }).catch(function() {});
              });
            }
          `}
        </Script>
      </head>
      <body className="antialiased">
        <script src="https://meet.jit.si/external_api.js" async></script>
        <ThemeProvider>
        <CSPostHogProvider>
          <GAPageView />
          <TooltipProvider>
            <SidebarProvider>
              <AppSidebar />
              <ClientNavWrapper />
              <SidebarOpenButton />
              <main className="flex-1 min-h-screen pt-[var(--topbar-height)] pb-[var(--bottom-nav-height)] md:pt-0 md:pb-0 w-full">
                {children}
              </main>
              <InstallPWA />
            </SidebarProvider>
          </TooltipProvider>
        </CSPostHogProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

