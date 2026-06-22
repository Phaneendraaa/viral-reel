import { Inter, Fraunces } from 'next/font/google';
import '../styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif',
});

export default function App({ Component, pageProps }) {
  return (
    <div className={`${inter.variable} ${fraunces.variable}`} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Component {...pageProps} />
    </div>
  );
}
