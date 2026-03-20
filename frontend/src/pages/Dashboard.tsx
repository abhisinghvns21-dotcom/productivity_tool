import { useMemo } from "react";
import { format } from "date-fns";
import { Plus, Target, CalendarDays, ArrowRight, Loader2, ListTodo, CheckCircle2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { TaskCard } from "@/components/tasks/TaskCard";
import { useGetTasks, useGetDailyStats } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { CircularProgressbar, Cell, PieChart, Pie, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { user } = useAuth();
  const today = format(new Date(), "yyyy-MM-dd");
  
  const { data: tasks = [], isLoading: isLoadingTasks } = useGetTasks({ date: today });
  const { data: dailyStats, isLoading: isLoadingStats } = useGetDailyStats({ date: today });

  const { completed, pending } = useMemo(() => {
    return {
      completed: tasks.filter(t => t.completed),
      pending: tasks.filter(t => !t.completed)
    };
  }, [tasks]);

  const productivityPercent = dailyStats?.productivityPercent || 0;

  // Category chart data
  const categoryData = useMemo(() => {
    if (!dailyStats?.byCategory) return [];
    return dailyStats.byCategory.filter(c => c.total > 0).map(c => ({
      name: c.category,
      value: c.total,
      fill: `var(--chart-${['work', 'personal', 'health', 'learning', 'other'].indexOf(c.category) + 1 || 1})`
    }));
  }, [dailyStats]);

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-12">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              Hello, {user?.name.split(" ")[0]}! 👋
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              Here is what's happening with your tasks today.
            </p>
          </div>
          <TaskDialog>
            <Button className="h-12 rounded-xl px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200">
              <Plus className="w-5 h-5 mr-2" />
              New Task
            </Button>
          </TaskDialog>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Daily Productivity Card */}
          <Card className="rounded-3xl border-0 shadow-lg shadow-black/5 bg-gradient-to-br from-primary to-accent text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Target className="w-32 h-32" />
            </div>
            <CardContent className="p-6 relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-white/80 font-medium mb-1">Today's Productivity</p>
                  <h3 className="text-4xl font-display font-bold">{Math.round(productivityPercent)}%</h3>
                </div>
                <div className="w-16 h-16 shrink-0 relative">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="none" className="text-white/20" />
                    <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="none" 
                      strokeDasharray={`${28 * 2 * Math.PI}`} 
                      strokeDashoffset={`${28 * 2 * Math.PI * (1 - productivityPercent / 100)}`} 
                      className="text-white drop-shadow-md transition-all duration-1000 ease-out" 
                      strokeLinecap="round" 
                    />
                  </svg>
                </div>
              </div>
              <div className="flex gap-4 text-sm font-medium">
                <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg">
                  {dailyStats?.completedTasks || 0} Completed
                </div>
                <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg">
                  {dailyStats?.totalTasks || 0} Total
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="rounded-3xl shadow-sm border md:col-span-2">
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <h3 className="font-semibold text-lg mb-4">Focus Areas</h3>
              {isLoadingStats ? (
                <div className="flex-1 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : categoryData.length > 0 ? (
                <div className="flex-1 flex items-center gap-6">
                  <div className="w-24 h-24 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          innerRadius={25}
                          outerRadius={40}
                          paddingAngle={2}
                          dataKey="value"
                          stroke="none"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    {categoryData.slice(0, 4).map((c, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.fill }} />
                        <div>
                          <p className="text-sm font-medium capitalize leading-none">{c.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{c.value} tasks</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                  <ListTodo className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">No tasks categorized today.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold flex items-center gap-2">
              <CalendarDays className="text-primary w-6 h-6" />
              Today's Schedule
            </h2>
            <Link href="/tasks" className="text-sm font-medium text-primary hover:text-primary/80 flex items-center transition-colors">
              View all tasks
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {isLoadingTasks ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : tasks.length === 0 ? (
            <Card className="rounded-3xl border-dashed border-2 bg-transparent">
              <CardContent className="p-12 flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">You're all caught up!</h3>
                <p className="text-muted-foreground max-w-md mb-6">
                  There are no tasks scheduled for today. Enjoy your free time or add a new task to get started.
                </p>
                <TaskDialog>
                  <Button className="rounded-xl px-6">Add a Task</Button>
                </TaskDialog>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pending.length > 0 && (
                <div className="space-y-4">
                  {pending.map(task => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              )}
              
              {completed.length > 0 && (
                <div className="mt-8 space-y-4">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                    Completed ({completed.length})
                  </h3>
                  {completed.map(task => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
