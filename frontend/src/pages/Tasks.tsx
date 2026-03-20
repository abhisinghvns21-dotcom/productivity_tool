import { useState } from "react";
import { format } from "date-fns";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetTasks } from "@/lib/api";
import { Plus, Search, FilterX, Loader2, ListTodo } from "lucide-react";

export default function Tasks() {
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const { data: tasks = [], isLoading } = useGetTasks();

  const filteredTasks = tasks.filter(task => {
    const matchSearch = task.title.toLowerCase().includes(search.toLowerCase()) || 
                        (task.description?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchCategory = filterCategory === "all" || task.category === filterCategory;
    const matchPriority = filterPriority === "all" || task.priority === filterPriority;
    const matchStatus = filterStatus === "all" || 
                        (filterStatus === "completed" && task.completed) || 
                        (filterStatus === "pending" && !task.completed);
    
    return matchSearch && matchCategory && matchPriority && matchStatus;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const resetFilters = () => {
    setSearch("");
    setFilterCategory("all");
    setFilterPriority("all");
    setFilterStatus("all");
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">All Tasks</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage and organize your tasks across all categories.</p>
          </div>
          <TaskDialog>
            <Button className="rounded-xl shadow-md shadow-primary/20 bg-primary hover:bg-primary/90 text-white">
              <Plus className="w-5 h-5 mr-2" /> Create Task
            </Button>
          </TaskDialog>
        </div>

        <div className="bg-card border rounded-2xl p-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search tasks..." 
                className="pl-9 rounded-xl h-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="rounded-xl h-10">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="rounded-xl h-10">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="work">Work</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="health">Health</SelectItem>
                <SelectItem value="learning">Learning</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="rounded-xl h-10 flex-1">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 rounded-xl" onClick={resetFilters} title="Reset filters">
                <FilterX className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-[400px]">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-card border border-dashed rounded-3xl">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <ListTodo className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-1">No tasks found</h3>
              <p className="text-muted-foreground text-sm max-w-sm mb-6">
                Try adjusting your filters or create a new task to get started.
              </p>
              <Button variant="outline" onClick={resetFilters} className="rounded-xl">
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTasks.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
