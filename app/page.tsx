'use client';

import { useState } from 'react';
import { useEventStore } from '@/hooks/use-event-store';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { CreateEventModal } from '@/components/events/CreateEventModal';
import AppShell from '@/components/layout/AppShell';
import { motion } from 'motion/react';

export default function Dashboard() {
  const { events } = useEventStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-xl md:p-12">
          <div className="relative z-10 max-w-2xl">
            <div>
              <h1 className="text-3xl font-bold tracking-tight md:text-5xl mb-4">
                Manage your events <br />
                <span className="text-blue-200">like a pro.</span>
              </h1>
              <p className="text-blue-100 text-lg mb-8 max-w-lg">
                Streamline your planning, track budgets with AI, and collaborate seamlessly with your team.
              </p>
              <Button 
                onClick={() => setIsCreateModalOpen(true)} 
                size="lg" 
                className="bg-white text-blue-600 hover:bg-blue-50 border-0 font-semibold shadow-lg shadow-blue-900/20"
              >
                <Plus className="mr-2 h-5 w-5" /> Create New Event
              </Button>
            </div>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute right-0 top-0 h-full w-1/2 opacity-10 pointer-events-none">
            <div className="absolute right-[-20%] top-[-20%] h-[500px] w-[500px] rounded-full bg-white blur-3xl" />
            <div className="absolute right-[20%] bottom-[-20%] h-[300px] w-[300px] rounded-full bg-blue-400 blur-3xl" />
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid gap-6 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm hover:bg-white transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">Total Events</CardTitle>
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{events.length}</div>
                <p className="text-xs text-slate-500 mt-1">Active projects</p>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm hover:bg-white transition-colors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">Upcoming</CardTitle>
                <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">
                  {events.filter(e => new Date(e.date) > new Date()).length}
                </div>
                <p className="text-xs text-slate-500 mt-1">Events in future</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Events List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Recent Events</h2>
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/events/${event.id}`}>
                  <Card className="group h-full border-0 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-white">
                    <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-500" />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg font-bold group-hover:text-blue-600 transition-colors">
                            {event.name}
                          </CardTitle>
                          <CardDescription className="mt-1 flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5" /> {event.date}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-slate-500 mb-4">
                        <MapPin className="mr-1.5 h-4 w-4 text-slate-400" />
                        {event.location}
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                        {event.description}
                      </p>
                      <div className="flex items-center text-xs font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                        Manage Event <ArrowRight className="ml-1 h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
            
            {events.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
                <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">No events yet</h3>
                <p className="text-slate-500 max-w-sm mt-2 mb-6">
                  Get started by creating your first event. You can track budgets, timelines, and tasks.
                </p>
                <Button onClick={() => setIsCreateModalOpen(true)}>Create Event</Button>
              </div>
            )}
          </div>
        </div>

        <CreateEventModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
      </div>
    </AppShell>
  );
}
