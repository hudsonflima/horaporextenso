import Header from './components/Header';
import Footer from './components/Footer';
import HoraExtenso from './components/HoraExtenso';
import { getSeoSettings, getWebApplicationSchema } from '../lib/seo.mjs';

export default function Home() {
  const { siteUrl } = getSeoSettings();
  const schema = getWebApplicationSchema(siteUrl);

  return (
    <div className="site-shell relative isolate flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
      }} />
      <div className="background-scene" aria-hidden="true">
        <div className="background-photo">
          <div className="background-art"><span className="sand-stream" /></div>
        </div>
        <div className="background-shade" />
      </div>
      <Header />
      <main className="main-layout mx-auto flex w-full max-w-6xl flex-1 items-center justify-end px-5 py-12 sm:px-10 sm:py-16">
        <HoraExtenso />
      </main>
      <Footer />
    </div>
  );
}
