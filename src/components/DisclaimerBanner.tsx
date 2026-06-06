import { AlertTriangle } from "lucide-react";

export default function DisclaimerBanner() {
  return (
    <div className="w-full bg-amber-50/80 dark:bg-amber-950/20 border-b border-amber-200/60 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6 lg:px-8 flex items-center justify-center space-x-2 text-xs sm:text-sm font-medium text-center">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          <strong>Educational demo only.</strong> No real money or trades involved. Not financial advice. Crypto investments are subject to market risk.
        </span>
      </div>
    </div>
  );
}
