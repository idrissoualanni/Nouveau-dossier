import type { Metadata, Viewport } from 'next'
import { Inter, Geist } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import Navbar from '@/components/Navbar'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Campus Connect — Le réseau des étudiants africains',
  description:
    'Connectez-vous avec des étudiants, clubs et entreprises à travers l\'Afrique francophone. Publiez vos projets, trouvez de l\'aide et lancez votre carrière.',
  icons: {
    icon: '/favicon.ico',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

import { CSPostHogProvider } from '@/components/PostHogProvider'
import InstallPWA from '@/components/InstallPWA'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={cn("dark font-sans", geist.variable)}>
      <head>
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
          src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX'}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX'}');
          `}
        </Script>
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js').then(function(reg) {
                console.log('SW enregistré:', reg.scope);
                
                // Demander la permission pour les notifications
                if ('Notification' in window) {
                  Notification.requestPermission().then(function(permission) {
                    if (permission === 'granted') {
                      console.log('Permission de notification accordée.');
                    }
                  });
                }
              }).catch(function(err) {
                console.log('SW échec:', err);
              });
            });
          }
        `}} />
      </head>
      <body className={`antialiased ${inter.className}`}>
        <script src="https://meet.jit.si/external_api.js" async></script>
        <CSPostHogProvider>
          <Navbar />
          {children}
          <InstallPWA />
        </CSPostHogProvider>
      </body>
    </html>
  )
}

