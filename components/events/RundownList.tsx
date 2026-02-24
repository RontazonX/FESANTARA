'use client';

import { useState } from 'react';
import { useEventStore, RundownItem } from '@/hooks/use-event-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Plus, Trash, Sparkles, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { generateTimeline } from '@/lib/ai';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function RundownList({ eventId }: { eventId: string }) {
  const { events, addRundownItem, deleteRundownItem, updateRundownItem, getEventRundown } = useEventStore();
  const eventRundown: RundownItem[] = getEventRundown(eventId);
  const event = events.find(e => e.id === eventId);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({ time: '', activity: '', pic: '', notes: '' });
  const [genParams, setGenParams] = useState({ startTime: '09:00', duration: 8 });

  const handleAddItem = () => {
    if (newItem.time && newItem.activity) {
      addRundownItem({
        eventId,
        time: newItem.time,
        activity: newItem.activity,
        pic: newItem.pic,
        notes: newItem.notes,
        status: 'pending'
      });
      setNewItem({ time: '', activity: '', pic: '', notes: '' });
    }
  };

  const handleStatusToggle = (item: RundownItem) => {
    const nextStatus = item.status === 'pending' ? 'in-progress' : item.status === 'in-progress' ? 'completed' : 'pending';
    updateRundownItem(item.id, { status: nextStatus as any });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500 hover:bg-green-600';
      case 'in-progress': return 'bg-blue-500 hover:bg-blue-600';
      default: return 'bg-slate-500 hover:bg-slate-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'in-progress': return <Clock className="h-5 w-5 text-blue-500" />;
      default: return <Circle className="h-5 w-5 text-slate-300" />;
    }
  };

  const handleGenerateAI = async () => {
    if (!event) return;
    
    setIsGenerating(true);
    try {
      const timeline = await generateTimeline(event.description || event.name, genParams.startTime, genParams.duration);
      
      if (timeline) {
        // Add generated items
        for (const item of timeline) {
          await addRundownItem({
            eventId,
            time: item.time,
            activity: item.activity,
            pic: item.pic,
            status: 'pending'
          });
        }
        setIsDialogOpen(false);
      }
    } catch (error) {
      console.error("Failed to generate timeline", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Timeline</h3>
        <Button variant="outline" onClick={() => setIsDialogOpen(true)} disabled={isGenerating}>
          {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Generate with AI
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogHeader>
          <DialogTitle>Generate Timeline with AI</DialogTitle>
          <DialogDescription>
            Automatically create a rundown based on your event description.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="startTime" className="text-right text-sm font-medium">
              Start Time
            </label>
            <Input
              id="startTime"
              type="time"
              value={genParams.startTime}
              onChange={(e) => setGenParams({ ...genParams, startTime: e.target.value })}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="duration" className="text-right text-sm font-medium">
              Duration (Hours)
            </label>
            <Input
              id="duration"
              type="number"
              value={genParams.duration}
              onChange={(e) => setGenParams({ ...genParams, duration: Number(e.target.value) })}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleGenerateAI} disabled={isGenerating}>
            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate
          </Button>
        </DialogFooter>
      </Dialog>

      <div className="rounded-xl border border-slate-100 overflow-hidden bg-white">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="w-[50px] pl-4">Status</TableHead>
              <TableHead className="font-semibold text-slate-700">Time</TableHead>
              <TableHead className="font-semibold text-slate-700">Activity</TableHead>
              <TableHead className="font-semibold text-slate-700">PIC</TableHead>
              <TableHead className="font-semibold text-slate-700">Notes</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {eventRundown.map((item: RundownItem) => (
              <TableRow key={item.id} className="hover:bg-slate-50/80 border-b border-slate-50 transition-colors">
                <TableCell className="pl-4">
                  <button onClick={() => handleStatusToggle(item)} className="hover:scale-110 transition-transform">
                    {getStatusIcon(item.status || 'pending')}
                  </button>
                </TableCell>
                <TableCell className="font-medium text-slate-900">{item.time}</TableCell>
                <TableCell className="text-slate-700">{item.activity}</TableCell>
                <TableCell className="text-slate-600">
                  <Badge variant="secondary" className="font-normal bg-slate-100 text-slate-600 hover:bg-slate-200">
                    {item.pic}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm italic">{item.notes}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteRundownItem(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50">
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            <TableRow className="bg-slate-50/30 hover:bg-slate-50/50">
              <TableCell className="pl-4">
                <div className="h-5 w-5 rounded-full border-2 border-slate-200 border-dashed" />
              </TableCell>
              <TableCell>
                <Input 
                  type="time"
                  placeholder="00:00" 
                  value={newItem.time} 
                  onChange={(e) => setNewItem({ ...newItem, time: e.target.value })} 
                  className="h-8 bg-white border-slate-200 focus:border-blue-500"
                />
              </TableCell>
              <TableCell>
                <Input 
                  placeholder="Activity" 
                  value={newItem.activity} 
                  onChange={(e) => setNewItem({ ...newItem, activity: e.target.value })} 
                  className="h-8 bg-white border-slate-200 focus:border-blue-500"
                />
              </TableCell>
              <TableCell>
                <Input 
                  placeholder="PIC" 
                  value={newItem.pic} 
                  onChange={(e) => setNewItem({ ...newItem, pic: e.target.value })} 
                  className="h-8 bg-white border-slate-200 focus:border-blue-500"
                />
              </TableCell>
              <TableCell>
                <Input 
                  placeholder="Notes" 
                  value={newItem.notes} 
                  onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })} 
                  className="h-8 bg-white border-slate-200 focus:border-blue-500"
                />
              </TableCell>
              <TableCell>
                <Button size="sm" onClick={handleAddItem} className="h-8 w-8 p-0 rounded-full bg-blue-600 hover:bg-blue-700 shadow-sm">
                  <Plus className="h-4 w-4 text-white" />
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
