"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  fetchConversion,
  fetchTrends,
  fetchCustomers,
  fetchReturning,
  type AnalyticsConversion,
  type AnalyticsCustomer,
  type AnalyticsReturning,
  type AnalyticsTrend,
} from "@/lib/analytics-api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

type AnalyticsDashboardData = {
  conversion: AnalyticsConversion;
  trends: AnalyticsTrend[];
  customers: AnalyticsCustomer[];
  returning: AnalyticsReturning;
};

function readMetric(value: number | string | undefined) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function movieTitleForTrend(title?: string) {
  if (!title) return "Unknown";

  try {
    const parsed: unknown = JSON.parse(title);
    if (
      parsed &&
      typeof parsed === "object" &&
      "en" in parsed &&
      typeof parsed.en === "string"
    ) {
      return parsed.en;
    }
    return typeof parsed === "string" ? parsed : title;
  } catch {
    return title;
  }
}

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError(null);
        // Call the Go endpoints in parallel
        const [conversionRes, trendsRes, customersRes, returningRes] = await Promise.all([
           fetchConversion(),
           fetchTrends(),
           fetchCustomers(),
           fetchReturning()
        ]);

        setData({
          conversion: conversionRes,
          trends: trendsRes,
          customers: customersRes,
          returning: returningRes
        });
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load analytics",
        );
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return <div className="p-6 flex items-center justify-center h-[50vh] text-[var(--text-secondary)]">Loading live metrics from Go service...</div>;
  }

  if (error) {
    return <div className="p-6 border border-[var(--danger)]/35 bg-[var(--danger)]/10 text-[var(--text-primary)]">Error: {error}</div>;
  }

  // --- Map the Go Response Data Payload ---
  // Conversion
  const conversionRate = readMetric(data?.conversion?.conversion_rate);
  const totalBookings = readMetric(data?.conversion?.total_bookings);
  
  // Trends (Summing Total Revenue)
  const trendsList = Array.isArray(data?.trends) ? data.trends : [];
  const totalRevenue = trendsList.reduce(
    (sum, item) => sum + readMetric(item.total_revenue),
    0,
  );
  
  // Group by date for Graph
  const dateMap = new Map<string, number>();
  trendsList.forEach(item => {
     const date = item._id?.date;
     if (date) {
        const current = dateMap.get(date) || 0;
        dateMap.set(date, current + readMetric(item.total_revenue));
     }
  });
  
  const chartData = Array.from(dateMap.entries())
    .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
    .map(([date, revenue]) => ({ date, revenue }));

  // Re-group trends to extract distinct movies & format dates
  const movieMap = new Map<number, { title: string, revenue: number }>();
  trendsList.forEach(item => {
     const movieTitle = movieTitleForTrend(item.title);
     const movieId = item._id?.movie_id;
     if (movieId) {
        if (!movieMap.has(movieId)) {
           movieMap.set(movieId, { title: movieTitle, revenue: 0 });
        }
        movieMap.get(movieId)!.revenue += readMetric(item.total_revenue);
     }
  });
  const topMovies = Array.from(movieMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  // Returning
  const newCustomers = readMetric(data?.returning?.new_customers);
  const returningCustomers = readMetric(data?.returning?.returning_customers);
  const totalCustomers = newCustomers + returningCustomers;

  // Render Formatters
  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[var(--text-secondary)]">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[color:var(--primary)]">{formatCurrency(totalRevenue)}</div>
          </CardContent>
        </Card>
        <Card className="bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[var(--t-muted)]">Total Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBookings}</div>
          </CardContent>
        </Card>
        <Card className="bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[var(--t-muted)]">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="text-2xl font-bold">{conversionRate.toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card className="bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[var(--t-muted)]">Customer Base</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="text-2xl font-bold">{totalCustomers}</div>
             <p className="text-xs text-[var(--text-muted)]">{returningCustomers} returning, {newCustomers} new</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
         <Card className="col-span-4 bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)]">
            <CardHeader>
              <CardTitle>Daily Trends</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="h-[300px] w-full">
                 {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.6}/>
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                        <Tooltip 
                           contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text-primary)', borderRadius: 0 }}
                           itemStyle={{ color: 'var(--primary)' }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="var(--primary)" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                 ) : (
                    <div className="flex h-full items-center justify-center text-[var(--text-muted)] text-sm">No trend data available</div>
                 )}
               </div>
            </CardContent>
         </Card>
         <Card className="col-span-3 bg-[var(--card)] border-[var(--border)] text-[var(--text-primary)]">
            <CardHeader>
              <CardTitle>Top Performing Movies</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                  {topMovies.length > 0 ? topMovies.map((movie, i) => (
                     <div key={i} className="flex items-center justify-between border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
                        <span className="font-medium text-[var(--text-primary)]">{movie.title}</span>
                        <span className="font-bold text-[color:var(--primary)]">{formatCurrency(movie.revenue)}</span>
                     </div>
                  )) : (
                     <div className="text-[var(--text-muted)] text-sm py-4 text-center">No movies to list</div>
                  )}
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
