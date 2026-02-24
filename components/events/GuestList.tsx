'use client';

import { useState } from 'react';
import { useEventStore, Guest } from '@/hooks/use-event-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Clock, Trash, Plus, User, Mail, MessageSquare, XCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function GuestList({ eventId }: { eventId: string }) {
  const { guests, addGuest, updateGuest, deleteGuest, getEventGuests } = useEventStore();
  const eventGuests = getEventGuests(eventId);
  const [newGuest, setNewGuest] = useState({ name: '', email: '', status: 'invited' });

  const handleAddGuest = () => {
    if (newGuest.name) {
      addGuest({
        eventId,
        name: newGuest.name,
        email: newGuest.email,
        status: newGuest.status as any,
        notes: ''
      });
      setNewGuest({ name: '', email: '', status: 'invited' });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed': return <Badge className="bg-emerald-500 hover:bg-emerald-600">Confirmed</Badge>;
      case 'declined': return <Badge variant="destructive">Declined</Badge>;
      default: return <Badge variant="secondary" className="bg-slate-100 text-slate-600">Invited</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100 md:flex-row md:items-center">
        <div className="relative flex-1">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Guest Name" 
            value={newGuest.name} 
            onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
            className="pl-9 bg-white border-slate-200 focus:border-blue-500"
            onKeyDown={(e) => e.key === 'Enter' && handleAddGuest()}
          />
        </div>
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Email (optional)" 
            value={newGuest.email} 
            onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })}
            className="pl-9 bg-white border-slate-200 focus:border-blue-500"
          />
        </div>
        <div className="w-full md:w-40">
          <Select value={newGuest.status} onValueChange={(val) => setNewGuest({ ...newGuest, status: val })}>
            <SelectTrigger className="bg-white border-slate-200">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="invited">Invited</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleAddGuest} className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Guest
        </Button>
      </div>

      <div className="rounded-xl border border-slate-100 overflow-hidden bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="font-semibold text-slate-700 pl-6">Name</TableHead>
              <TableHead className="font-semibold text-slate-700">Email</TableHead>
              <TableHead className="font-semibold text-slate-700">Status</TableHead>
              <TableHead className="font-semibold text-slate-700">Notes</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {eventGuests.map((guest) => (
              <TableRow key={guest.id} className="hover:bg-slate-50/80 border-b border-slate-50 transition-colors group">
                <TableCell className="pl-6 font-medium text-slate-900">
                  {guest.name}
                </TableCell>
                <TableCell className="text-slate-600">
                  {guest.email}
                </TableCell>
                <TableCell>
                  <Select value={guest.status} onValueChange={(val) => updateGuest(guest.id, { status: val as any })}>
                    <SelectTrigger className="h-8 w-[110px] border-none bg-transparent shadow-none p-0 hover:bg-slate-100 rounded-full px-2">
                      {getStatusBadge(guest.status)}
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="invited">Invited</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="declined">Declined</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Input 
                    value={guest.notes || ''} 
                    onChange={(e) => updateGuest(guest.id, { notes: e.target.value })}
                    placeholder="Add notes..."
                    className="h-8 bg-transparent border-transparent hover:bg-slate-50 hover:border-slate-200 focus:bg-white focus:border-blue-500 transition-all"
                  />
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteGuest(guest.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50">
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {eventGuests.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-400 h-32">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <User className="h-8 w-8 text-slate-200" />
                    <p>No guests yet. Invite someone!</p>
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
