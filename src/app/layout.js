import Header from '../components/Header';
import Footer from '../components/Footer';
import './globals.css';

export const metadata = {
  title: 'PhoneShop - Premium Second Hand',
  description: 'Quality checked second hand devices.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <div id="app-root" style={{ minHeight: 'calc(100vh - 64px - 80px)' }}> {/* Adjust based on Header/Footer height */}
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
