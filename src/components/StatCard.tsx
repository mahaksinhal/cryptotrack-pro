import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
}

export default function StatCard({
  title,
  value,
  change,
  isPositive,
  icon,
  loading = false,
}: StatCardProps) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 rounded-2xl p-6 animate-pulse flex flex-col justify-between h-32 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 bg-gray-200 dark:bg-gray-750 rounded-md"></div>
          <div className="h-8 w-8 bg-gray-200 dark:bg-gray-750 rounded-full"></div>
        </div>
        <div>
          <div className="h-6 w-32 bg-gray-200 dark:bg-gray-750 rounded-md mb-2"></div>
          <div className="h-3 w-16 bg-gray-200 dark:bg-gray-750 rounded-md"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 hover:border-indigo-500/30 dark:hover:border-indigo-500/30 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-32 relative overflow-hidden">
      
      {/* Decorative hover gradient glow */}
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-purple-500/0 rounded-full blur-xl group-hover:from-indigo-500/15 duration-300"></div>

      <div className="flex items-center justify-between z-10">
        <span className="text-[11px] sm:text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
          {title}
        </span>
        {icon && (
          <div className="flex items-center justify-center p-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-400 dark:text-gray-500 border border-gray-100 dark:border-gray-750 group-hover:border-indigo-500/20 group-hover:text-indigo-500 transition-all duration-300">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline justify-between z-10">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight font-mono">
            {value}
          </h3>
          {change && (
            <div className="flex items-center mt-1 text-xs font-bold">
              {isPositive ? (
                <span className="flex items-center text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-lg border border-emerald-100/30 dark:border-emerald-900/20">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {change}
                </span>
              ) : (
                <span className="flex items-center text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-2 py-0.5 rounded-lg border border-red-100/30 dark:border-red-900/20">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  {change}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
