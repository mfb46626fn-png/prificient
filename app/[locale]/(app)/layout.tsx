import { Inter } from 'next/font/google';
import { PreferencesProvider } from '@/app/contexts/PreferencesContext';
import { CurrencyProvider } from '@/app/contexts/CurrencyContext';
import "@/app/globals.css";
import AutoLogoutProvider from '@/components/AutoLogoutProvider'
import { ProfileProvider } from '@/app/contexts/ProfileContext'
import { FinancialConfigProvider } from '@/app/contexts/FinancialConfigContext'
import AIChatInterface from '@/components/AIChatInterface'
import { ToastProvider } from '@/components/ui/toast'
import ImpersonationBanner from '@/components/admin/ImpersonationBanner'
import GlobalBanner from '@/components/GlobalBanner'

const inter = Inter({ subsets: ['latin'] });

// Panel sayfaları kullanıcıya özeldir; önbelleğe alınmaz
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Prificient',
  description: 'Finansal Veri Yönetimi',
  // Blog, yardım ve iletişim sayfaları kendi robots ayarıyla bunu açar
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <div className={inter.className}>
        <AutoLogoutProvider> {/* <--- EN DIŞ KATMANA EKLEDIK */}
          <CurrencyProvider>
            <PreferencesProvider>
              <ProfileProvider>
                <FinancialConfigProvider>
                  <ToastProvider>
                    <GlobalBanner />
                    <ImpersonationBanner />
                    {children}
                    <AIChatInterface />
                  </ToastProvider>
                </FinancialConfigProvider>
              </ProfileProvider>
            </PreferencesProvider>
          </CurrencyProvider>
        </AutoLogoutProvider>
      </div>
  );
}
