import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="space-y-4 max-w-md">
        <h1 className="text-4xl font-extrabold font-mono text-indigo-400">404</h1>
        <h2 className="text-xl font-bold">Page Not Found</h2>
        <p className="text-xs text-zinc-400 font-mono">
          The requested system route or resource does not exist in StockPulse OS.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold rounded-xl shadow-md transition"
        >
          Return to Command Center
        </Link>
      </div>
    </div>
  );
}
