'use client';

import { useState } from 'react';
import { useEventStore } from '@/hooks/use-event-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, PartyPopper, Briefcase, Cake } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CreateEventModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { createEventFromTemplate } = useEventStore();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [template, setTemplate] = useState('none');

  const templates = [
    { id: 'none', name: 'Blank Event', icon: Sparkles, description: 'Start from scratch' },
    { id: 'wedding', name: 'Wedding', icon: PartyPopper, description: 'Ceremony, reception, and more' },
    { id: 'conference', name: 'Conference', icon: Briefcase, description: 'Professional gathering' },
    { id: 'birthday', name: 'Birthday', icon: Cake, description: 'Party planning essentials' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createEventFromTemplate(template, { name, date, location, description });
    onOpenChange(false);
    // Reset form
    setName('');
    setDate('');
    setLocation('');
    setDescription('');
    setTemplate('none');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] rounded-2xl p-0 overflow-hidden gap-0">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white">Create New Event</DialogTitle>
            <DialogDescription className="text-blue-100">
              Start planning your next big moment. Choose a template or start fresh.
            </DialogDescription>
          </DialogHeader>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 grid gap-6">
          <div className="grid gap-3">
            <Label className="text-base font-semibold text-slate-900">Choose a Template</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {templates.map((t) => {
                const Icon = t.icon;
                const isSelected = template === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => setTemplate(t.id)}
                    className={cn(
                      "cursor-pointer rounded-xl border p-3 flex flex-col items-center text-center gap-2 transition-all duration-200 hover:border-blue-500 hover:bg-blue-50",
                      isSelected ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" : "border-slate-200 bg-white"
                    )}
                  >
                    <div className={cn("p-2 rounded-full", isSelected ? "bg-blue-200 text-blue-700" : "bg-slate-100 text-slate-500")}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className={cn("text-sm font-semibold", isSelected ? "text-blue-700" : "text-slate-700")}>{t.name}</div>
                      <div className="text-[10px] text-slate-500 leading-tight mt-1">{t.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Event Name</Label>
              <Input 
                id="name" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="e.g. Summer Gala 2026"
                className="h-11"
                required 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">Date</Label>
                <Input 
                  id="date" 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  className="h-11"
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input 
                  id="location" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  placeholder="e.g. City Hall"
                  className="h-11"
                  required 
                />
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="What is this event about?"
                className="resize-none"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              Create Event
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
