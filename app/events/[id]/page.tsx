'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEventStore } from '@/hooks/use-event-store';
import AppShell from '@/components/layout/AppShell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, MapPin, Trash, Clock, Users, DollarSign, Download, UserCheck } from 'lucide-react';
import RundownList from '@/components/events/RundownList';
import BudgetList from '@/components/events/BudgetList';
import TaskList from '@/components/events/TaskList';
import GuestList from '@/components/events/GuestList';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { events, deleteEvent, isLoaded, getEventRundown, getEventBudget, getEventTasks, getEventGuests } = useEventStore();
  const [activeTab, setActiveTab] = useState("overview");

  const eventId = typeof params.id === 'string' ? params.id : '';
  const event = events.find((e) => e.id === eventId);

  useEffect(() => {
    if (isLoaded && !event) {
      // If loaded and event not found, redirect or show error
      // router.push('/events'); // Don't redirect immediately to avoid flash
    }
  }, [isLoaded, event, router]);

  const handleExport = (type: 'csv' | 'json') => {
    if (!event) return;
    
    const rundown = getEventRundown(eventId);
    const budget = getEventBudget(eventId);
    const tasks = getEventTasks(eventId);
    const guests = getEventGuests(eventId);
    
    const data = {
      event,
      rundown,
      budget,
      tasks,
      guests
    };

    if (type === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.name.replace(/\s+/g, '_')}_export.json`;
      a.click();
    } else if (type === 'csv') {
      // Simple CSV export for Budget as an example
      const headers = ['Category', 'Item', 'Estimated Low', 'Estimated High', 'Actual Cost', 'Status'];
      const rows = budget.map(b => ['Budget', b.item, b.estimatedLow, b.estimatedHigh, b.actualCost, b.status]);
      
      // Add Rundown
      rows.push([]);
      rows.push(['Category', 'Time', 'Activity', 'PIC', 'Status', 'Notes']);
      rundown.forEach(r => rows.push(['Rundown', r.time, r.activity, r.pic, r.status || '', r.notes || '']));
      
      // Add Tasks
      rows.push([]);
      rows.push(['Category', 'Title', 'Assignee', 'Due Date', 'Status']);
      tasks.forEach(t => rows.push(['Task', t.title, t.assignee, t.dueDate || '', t.status]));

      // Add Guests
      rows.push([]);
      rows.push(['Category', 'Name', 'Email', 'Status', 'Notes']);
      guests.forEach(g => rows.push(['Guest', g.name, g.email, g.status, g.notes || '']));

      const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.name.replace(/\s+/g, '_')}_export.csv`;
      a.click();
    }
  };

  if (!isLoaded) {
    return (
      <AppShell>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="text-slate-500 font-medium">Loading event...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!event) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <Calendar className="h-10 w-10 text-slate-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Event Not Found</h1>
          <p className="text-slate-500 max-w-md">The event you are looking for might have been deleted or does not exist.</p>
          <Button onClick={() => router.push('/')} variant="outline" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </div>
      </AppShell>
    );
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      deleteEvent(event.id);
      router.push('/');
    }
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-8 pb-20">
        {/* Header Section */}
        <div className="relative overflow-hidden rounded-3xl bg-white shadow-sm border border-slate-100 p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                <Button variant="ghost" size="sm" className="h-8 px-2 -ml-2 text-slate-500 hover:text-slate-900" onClick={() => router.push('/')}>
                  <ArrowLeft className="mr-1 h-4 w-4" /> Back
                </Button>
                <span>/</span>
                <span>Events</span>
                <span>/</span>
                <span className="text-slate-900 font-medium">{event.name}</span>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">{event.name}</h1>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-slate-700">{event.date}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                  <MapPin className="h-4 w-4 text-red-500" />
                  <span className="font-medium text-slate-700">{event.location}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                    <Download className="mr-2 h-4 w-4" /> Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleExport('csv')}>
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('json')}>
                    Export as JSON
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleDelete}>
                <Trash className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
          <div className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm pb-4 pt-2">
            <TabsList className="w-full justify-start h-auto p-1 bg-white/50 border border-slate-200/60 rounded-xl overflow-x-auto flex-nowrap">
              <TabsTrigger 
                value="overview" 
                className="rounded-lg px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm transition-all"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger 
                value="rundown" 
                className="rounded-lg px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm transition-all"
              >
                <Clock className="mr-2 h-4 w-4" /> Rundown
              </TabsTrigger>
              <TabsTrigger 
                value="tasks" 
                className="rounded-lg px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm transition-all"
              >
                <Users className="mr-2 h-4 w-4" /> Tasks
              </TabsTrigger>
              <TabsTrigger 
                value="budget" 
                className="rounded-lg px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm transition-all"
              >
                <DollarSign className="mr-2 h-4 w-4" /> Budget
              </TabsTrigger>
              <TabsTrigger 
                value="guests" 
                className="rounded-lg px-4 py-2.5 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm transition-all"
              >
                <UserCheck className="mr-2 h-4 w-4" /> Guests
              </TabsTrigger>
            </TabsList>
          </div>
          
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <TabsContent value="overview" className="mt-2 space-y-6">
              <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-2 border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>About Event</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 leading-relaxed">
                      {event.description || 'No description provided for this event.'}
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="border-0 shadow-sm h-fit">
                  <CardHeader>
                    <CardTitle>Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm text-slate-500">Days Left</span>
                      <span className="font-semibold text-slate-900">
                        {Math.max(0, Math.ceil((new Date(event.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
                      </span>
                    </div>
                    {/* Add more quick stats here */}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="rundown" className="mt-2">
              <Card className="border-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Timeline & Rundown</CardTitle>
                    <CardDescription>Manage the schedule for your event.</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <RundownList eventId={event.id} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tasks" className="mt-2">
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Task Management</CardTitle>
                  <CardDescription>Track progress and assign responsibilities.</CardDescription>
                </CardHeader>
                <CardContent>
                  <TaskList eventId={event.id} />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="budget" className="mt-2">
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Budget Planner</CardTitle>
                  <CardDescription>Track expenses and estimate costs with AI.</CardDescription>
                </CardHeader>
                <CardContent>
                  <BudgetList eventId={event.id} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="guests" className="mt-2">
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Guest List</CardTitle>
                  <CardDescription>Manage invitations and RSVPs.</CardDescription>
                </CardHeader>
                <CardContent>
                  <GuestList eventId={event.id} />
                </CardContent>
              </Card>
            </TabsContent>
          </motion.div>
        </Tabs>
      </div>
    </AppShell>
  );
}
