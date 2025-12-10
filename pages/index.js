import Head from 'next/head';
import Link from 'next/link';
export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-holo-500 selection:text-black">
      <Head><title>HoloHand | Touchless BI</title></Head>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-holo-900/20 via-black to-black" />
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
          The Future of <br /><span className="text-holo-500">Touchless Analytics</span>
        </h1>
        <Link href="/holo" className="px-8 py-4 bg-transparent border border-holo-500 text-holo-500 font-bold uppercase tracking-widest hover:bg-holo-500 hover:text-black transition-colors">Initialize Scanner</Link>
      </main>
    </div>
  );
}