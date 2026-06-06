

export default function Footer() {
  return (
    <footer className="w-full bg-white dark:bg-gray-900 border-t border-gray-150 dark:border-gray-800 text-gray-400 dark:text-gray-500 py-6 text-center text-xs font-semibold tracking-wide transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="leading-relaxed">
          Built with <span className="text-indigo-500 font-bold">React.js</span> ·{" "}
          <span className="text-indigo-500 font-bold">TypeScript</span> ·{" "}
          <span className="text-indigo-500 font-bold">Recharts</span> ·{" "}
          <span className="text-indigo-500 font-bold">Tailwind CSS</span> ·{" "}
          <span className="text-indigo-500 font-bold">CoinGecko API</span>
        </p>
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-600">
          CryptoTrack Pro is a mock portfolio simulator. Prices and changes are for entertainment purposes.
        </p>
      </div>
    </footer>
  );
}
