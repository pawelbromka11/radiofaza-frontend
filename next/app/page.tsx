import { Suspense } from 'react';
import { Explorer } from '../components/Explorer';
import { Header } from '../components/Header';

// Server component: the shell is prerendered to HTML at build time. Only the
// part that reads the query string runs on the client.
export default function Page() {
  return (
    <div className="wrap">
      <Header current="next" />
      <Suspense fallback={<p className="message">Ładowanie…</p>}>
        <Explorer />
      </Suspense>
    </div>
  );
}
