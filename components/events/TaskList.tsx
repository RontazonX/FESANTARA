'use client';

import { useState } from 'react';
import { useEventStore } from '@/hooks/use-event-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Clock, Trash, Plus, Calendar, User, CheckSquare } from 'lucide-react';

export default function TaskList({ eventId }: { eventId: string }) {
  const { tasks, addTask, updateTask, deleteTask, getEventTasks } = useEventStore();
  const eventTasks = getEventTasks(eventId);
  const [newTask, setNewTask] = useState({ title: '', assignee: '', dueDate: '' });

  const handleAddTask = () => {
    if (newTask.title) {
      addTask({
        eventId,
        title: newTask.title,
        assignee: newTask.assignee,
        dueDate: newTask.dueDate,
        status: 'todo'
      });
      setNewTask({ title: '', assignee: '', dueDate: '' });
    }
  };

  const handleStatusChange = (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'todo' ? 'in-progress' : currentStatus === 'in-progress' ? 'done' : 'todo';
    updateTask(taskId, { status: nextStatus as any });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done': return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'in-progress': return <Clock className="h-5 w-5 text-blue-500" />;
      default: return <Circle className="h-5 w-5 text-slate-300" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100 md:flex-row md:items-center">
        <div className="relative flex-1">
          <CheckSquare className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="New task title" 
            value={newTask.title} 
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            className="pl-9 bg-white border-slate-200 focus:border-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          />
        </div>
        <div className="relative w-full md:w-48">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Assignee" 
            value={newTask.assignee} 
            onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
            className="pl-9 bg-white border-slate-200 focus:border-blue-500"
          />
        </div>
        <div className="relative w-full md:w-48">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            type="date"
            value={newTask.dueDate} 
            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
            className="pl-9 bg-white border-slate-200 focus:border-blue-500"
          />
        </div>
        <Button onClick={handleAddTask} className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </div>

      <div className="rounded-xl border border-slate-100 overflow-hidden bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="w-[50px] pl-6">Status</TableHead>
              <TableHead className="font-semibold text-slate-700">Task</TableHead>
              <TableHead className="font-semibold text-slate-700">Assignee</TableHead>
              <TableHead className="font-semibold text-slate-700">Due Date</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {eventTasks.map((task) => (
              <TableRow key={task.id} className="hover:bg-slate-50/80 border-b border-slate-50 transition-colors group">
                <TableCell className="pl-6">
                  <button onClick={() => handleStatusChange(task.id, task.status)} className="hover:scale-110 transition-transform">
                    {getStatusIcon(task.status)}
                  </button>
                </TableCell>
                <TableCell className={task.status === 'done' ? 'line-through text-slate-400' : 'font-medium text-slate-900'}>
                  {task.title}
                </TableCell>
                <TableCell>
                  {task.assignee && (
                    <Badge variant="secondary" className="font-normal bg-slate-100 text-slate-600">
                      {task.assignee}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-slate-500 text-sm">{task.dueDate}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50">
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {eventTasks.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-400 h-32">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <CheckSquare className="h-8 w-8 text-slate-200" />
                    <p>No tasks yet. Add one to get started!</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
