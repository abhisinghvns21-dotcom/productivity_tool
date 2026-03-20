import { useState } from "react";
import { format } from "date-fns";
import { MoreVertical, Pencil, Trash2, Calendar, Check, Loader2 } from "lucide-react";
import { 
  type Task, 
  useUpdateTask, 
  useDeleteTask,
  getGetTasksQueryKey,
  getGetDailyStatsQueryKey,
  getGetMonthlyStatsQueryKey
} from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TaskDialog } from "./TaskDialog";

const priorityColors = {
  low: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
};

const categoryColors = {
  work: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  personal: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  health: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  learning: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  other: "bg-slate-100 text-slate-800 dark:bg-slate-800/50 dark:text-slate-400",
};

export function TaskCard({ task }: { task: Task }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);

  const toggleStatusMutation = useUpdateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDailyStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMonthlyStatsQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to update status", variant: "destructive" });
      }
    }
  });

  const deleteMutation = useDeleteTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDailyStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMonthlyStatsQueryKey() });
        toast({ title: "Task deleted" });
        setIsDeleteAlertOpen(false);
      },
      onError: () => {
        toast({ title: "Failed to delete task", variant: "destructive" });
      }
    }
  });

  const handleToggle = () => {
    toggleStatusMutation.mutate({
      id: task.id,
      data: { completed: !task.completed }
    });
  };

  const isPendingToggle = toggleStatusMutation.isPending;

  return (
    <>
      <div className={`
        group relative bg-card p-4 rounded-2xl border shadow-sm transition-all duration-300
        hover:shadow-md hover:border-primary/30
        ${task.completed ? "opacity-60 bg-muted/30" : ""}
      `}>
        <div className="flex items-start gap-4">
          <button 
            onClick={handleToggle}
            disabled={isPendingToggle}
            className={`
              mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
              ${task.completed 
                ? "bg-primary border-primary text-primary-foreground" 
                : "border-muted-foreground/30 hover:border-primary/50 text-transparent"}
              focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2
            `}
          >
            {isPendingToggle ? (
              <Loader2 className="w-3 h-3 animate-spin text-primary" />
            ) : (
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <h4 className={`text-base font-medium mb-1 truncate transition-colors ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
              {task.title}
            </h4>
            
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {task.description}
              </p>
            )}
            
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge variant="outline" className={`capitalize font-medium ${priorityColors[task.priority]}`}>
                {task.priority}
              </Badge>
              <Badge variant="secondary" className={`capitalize border-transparent ${categoryColors[task.category]}`}>
                {task.category}
              </Badge>
              <div className="flex items-center text-xs text-muted-foreground font-medium ml-2">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                {format(new Date(task.dueDate), "MMM d")}
              </div>
            </div>
          </div>
          
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 rounded-xl">
                <DropdownMenuItem className="cursor-pointer" onClick={() => setIsEditOpen(true)}>
                  <Pencil className="w-4 h-4 mr-2" /> Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10" 
                  onClick={() => setIsDeleteAlertOpen(true)}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <TaskDialog task={task} open={isEditOpen} onOpenChange={setIsEditOpen} />

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the task "{task.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteMutation.mutate({ id: task.id })}
              className="bg-destructive hover:bg-destructive/90 rounded-xl"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
