export interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalNewCustomers: number;
  averageOrdersPerDay: number;
}

export interface DashboardStatsCache {
  data: DashboardStats;
  timestamp: number;
  range: string;
}

const CACHE_KEY = "dashboard_stats_cache";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function getCachedStats(range: string): DashboardStatsCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cache: DashboardStatsCache = JSON.parse(raw);
    const isExpired = Date.now() - cache.timestamp > CACHE_TTL;
    const isSameRange = cache.range === range;

    if (isExpired || !isSameRange) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return cache;
  } catch {
    return null;
  }
}

export function setCachedStats(stats: DashboardStats, range: string): void {
  try {
    const cache: DashboardStatsCache = {
      data: stats,
      timestamp: Date.now(),
      range,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore localStorage errors (quota exceeded, private browsing, etc.)
  }
}

export function clearCache(): void {
  localStorage.removeItem(CACHE_KEY);
}