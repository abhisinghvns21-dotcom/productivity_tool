import { useMemo } from "react";
import { format } from "date-fns";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  useGetWeeklyStats, 
  useGetMonthlyStats 
} from "@/lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";
import { Loader2, TrendingUp, Award, Target, Activity } from "lucide-react";

export default function Statistics() {
  const currentMonthStr = format(new Date(), "yyyy-MM");
  
  const { data: weeklyStats, isLoading: isWeeklyLoading } = useGetWeeklyStats();
  const { data: monthlyStats, isLoading: isMonthlyLoading } = useGetMonthlyStats({ month: currentMonthStr });

  const weeklyData = useMemo(() => {
    if (!weeklyStats) return [];
    return weeklyStats.map(stat => ({
      day: format(new Date(stat.date), "EEE"),
      productivity: Math.round(stat.productivityPercent),
      completed: stat.completedTasks,
      total: stat.totalTasks
    }));
  }, [weeklyStats]);

  const monthlyTrendData = useMemo(() => {
    if (!monthlyStats?.dailyBreakdown) return [];
    return monthlyStats.dailyBreakdown.map(stat => ({
      date: format(new Date(stat.date), "MMM d"),
      productivity: Math.round(stat.productivityPercent),
      tasks: stat.completedTasks
    }));
  }, [monthlyStats]);

  const isLoading = isWeeklyLoading || isMonthlyLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-12">
        <div>
          <h1 className="text-3xl font-display font-bold">Your Productivity</h1>
          <p className="text-muted-foreground mt-1 text-sm">Track your progress and analyze your habits.</p>
        </div>

        {/* High-level metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="rounded-2xl border-none shadow-md bg-gradient-to-br from-primary/10 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 text-primary rounded-xl">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Monthly Avg</p>
                  <h3 className="text-2xl font-bold font-display">{Math.round(monthlyStats?.productivityPercent || 0)}%</h3>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="rounded-2xl border-none shadow-md bg-gradient-to-br from-accent/10 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/20 text-accent rounded-xl">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completed Tasks</p>
                  <h3 className="text-2xl font-bold font-display">{monthlyStats?.completedTasks || 0}</h3>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-none shadow-md bg-gradient-to-br from-emerald-500/10 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/20 text-emerald-600 rounded-xl">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tasks per Day</p>
                  <h3 className="text-2xl font-bold font-display">{monthlyStats?.averagePerDay.toFixed(1) || "0.0"}</h3>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-none shadow-md bg-gradient-to-br from-amber-500/10 to-transparent">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/20 text-amber-600 rounded-xl">
                  <Award className="w-6 h-6" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-medium text-muted-foreground">Best Day</p>
                  <h3 className="text-xl font-bold font-display truncate">
                    {monthlyStats?.bestDay ? format(new Date(monthlyStats.bestDay), "MMM do") : "N/A"}
                  </h3>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="rounded-3xl shadow-sm border col-span-1 lg:col-span-2">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="font-display">Monthly Trend</CardTitle>
              <CardDescription>Your daily productivity score over this month.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ stroke: 'hsl(var(--muted))', strokeWidth: 2 }}
                  />
                  <Area type="monotone" dataKey="productivity" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorProd)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm border">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="font-display">Weekly Breakdown</CardTitle>
              <CardDescription>Productivity score for the last 7 days.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                  />
                  <Bar dataKey="productivity" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm border">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="font-display">Tasks Completion</CardTitle>
              <CardDescription>Completed vs total tasks this week.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line type="monotone" dataKey="total" name="Total Tasks" stroke="hsl(var(--muted-foreground))" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                  <Line type="monotone" dataKey="completed" name="Completed" stroke="hsl(var(--emerald-500))" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
