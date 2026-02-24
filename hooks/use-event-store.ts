import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export type User = any;

export type Event = {
  id: string;
  name: string;
  date: string;
  location: string;
  description: string;
  user_id?: string;
};

export type RundownItem = {
  id: string;
  eventId: string;
  time: string;
  activity: string;
  pic: string;
  notes?: string;
  status?: 'pending' | 'in-progress' | 'completed';
};

export type BudgetItem = {
  id: string;
  eventId: string;
  item: string;
  estimatedLow: number;
  estimatedHigh: number;
  actualCost: number;
  status: 'planned' | 'purchased';
  reasoning?: string;
};

export type Task = {
  id: string;
  eventId: string;
  title: string;
  assignee: string;
  dueDate?: string;
  status: 'todo' | 'in-progress' | 'done';
};

export type Guest = {
  id: string;
  eventId: string;
  name: string;
  email: string;
  status: 'invited' | 'confirmed' | 'declined';
  notes?: string;
};

interface EventStore {
  user: User | null;
  events: Event[];
  rundown: RundownItem[];
  budget: BudgetItem[];
  tasks: Task[];
  guests: Guest[];
  isLoaded: boolean;
  setUser: (user: User | null) => void;
  fetchEvents: () => Promise<void>;
  addEvent: (event: Omit<Event, 'id'>) => Promise<string | null>;
  createEventFromTemplate: (template: string, eventData: Omit<Event, 'id'>) => Promise<void>;
  updateEvent: (id: string, updates: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  
  // Rundown actions
  addRundownItem: (item: Omit<RundownItem, 'id'>) => Promise<void>;
  updateRundownItem: (id: string, updates: Partial<RundownItem>) => Promise<void>;
  deleteRundownItem: (id: string) => Promise<void>;
  getEventRundown: (eventId: string) => RundownItem[];

  // Budget actions
  addBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
  updateBudgetItem: (id: string, updates: Partial<BudgetItem>) => Promise<void>;
  deleteBudgetItem: (id: string) => Promise<void>;
  getEventBudget: (eventId: string) => BudgetItem[];

  // Task actions
  addTask: (task: Omit<Task, 'id'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  getEventTasks: (eventId: string) => Task[];

  // Guest actions
  addGuest: (guest: Omit<Guest, 'id'>) => Promise<void>;
  updateGuest: (id: string, updates: Partial<Guest>) => Promise<void>;
  deleteGuest: (id: string) => Promise<void>;
  getEventGuests: (eventId: string) => Guest[];
}

export const useEventStore = create<EventStore>((set, get) => ({
  user: null,
  events: [],
  rundown: [],
  budget: [],
  tasks: [],
  guests: [],
  isLoaded: false,

  setUser: (user) => set({ user }),

  fetchEvents: async () => {
    if (isSupabaseConfigured && supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        set({ user });
        
        // Fetch events
        const { data: events } = await supabase.from('events').select('*').eq('user_id', user.id).order('date', { ascending: true });
        
        // Fetch related data if events exist
        if (events && events.length > 0) {
          const eventIds = events.map(e => e.id);
          const { data: rundown } = await supabase.from('rundown_items').select('*').in('event_id', eventIds);
          const { data: budget } = await supabase.from('budget_items').select('*').in('event_id', eventIds);
          const { data: tasks } = await supabase.from('tasks').select('*').in('event_id', eventIds);
          const { data: guests } = await supabase.from('guests').select('*').in('event_id', eventIds);
          
          set({ 
            events: events || [], 
            rundown: (rundown as unknown as RundownItem[]) || [], 
            budget: (budget as unknown as BudgetItem[]) || [],
            tasks: (tasks as unknown as Task[]) || [],
            guests: (guests as unknown as Guest[]) || [],
            isLoaded: true 
          });
        } else {
          set({ events: [], rundown: [], budget: [], tasks: [], guests: [], isLoaded: true });
        }
      }
    } else {
      // Local storage fallback (simulated)
      set({ isLoaded: true });
    }
  },

  addEvent: async (event) => {
    const { user, events } = get();
    let newEventId = uuidv4();
    let newEvent: Event;

    if (isSupabaseConfigured && supabase && user) {
      const { data, error } = await supabase.from('events').insert([{ ...event, user_id: user.id }]).select().single();
      if (data) {
        newEvent = data;
        newEventId = data.id;
        set({ events: [...events, data] });
      } else {
        return null;
      }
    } else {
      newEvent = { ...event, id: newEventId };
      set({ events: [...events, newEvent] });
    }
    return newEventId;
  },

  createEventFromTemplate: async (template, eventData) => {
    const { addEvent, addTask, addRundownItem, addBudgetItem } = get();
    const eventId = await addEvent(eventData);
    if (!eventId) return;

    const tasksToAdd: Omit<Task, 'id' | 'eventId'>[] = [];
    const rundownToAdd: Omit<RundownItem, 'id' | 'eventId'>[] = [];
    const budgetToAdd: Omit<BudgetItem, 'id' | 'eventId'>[] = [];

    if (template === 'wedding') {
      tasksToAdd.push(
        { title: 'Book Venue', assignee: 'Couple', status: 'todo' },
        { title: 'Send Invitations', assignee: 'Couple', status: 'todo' },
        { title: 'Hire Photographer', assignee: 'Planner', status: 'todo' }
      );
      rundownToAdd.push(
        { time: '16:00', activity: 'Ceremony', pic: 'Officiant', status: 'pending' },
        { time: '17:00', activity: 'Cocktail Hour', pic: 'Catering', status: 'pending' },
        { time: '18:30', activity: 'Reception Dinner', pic: 'Catering', status: 'pending' }
      );
      budgetToAdd.push(
        { item: 'Venue', estimatedLow: 20000000, estimatedHigh: 50000000, actualCost: 0, status: 'planned' },
        { item: 'Catering', estimatedLow: 30000000, estimatedHigh: 60000000, actualCost: 0, status: 'planned' },
        { item: 'Attire', estimatedLow: 10000000, estimatedHigh: 25000000, actualCost: 0, status: 'planned' }
      );
    } else if (template === 'conference') {
      tasksToAdd.push(
        { title: 'Secure Keynote Speakers', assignee: 'Program Chair', status: 'todo' },
        { title: 'Launch Website', assignee: 'Marketing', status: 'todo' },
        { title: 'Sponsor Outreach', assignee: 'Sponsorship Team', status: 'todo' }
      );
      rundownToAdd.push(
        { time: '08:00', activity: 'Registration', pic: 'Volunteers', status: 'pending' },
        { time: '09:00', activity: 'Opening Keynote', pic: 'Host', status: 'pending' },
        { time: '10:30', activity: 'Coffee Break', pic: 'Catering', status: 'pending' }
      );
      budgetToAdd.push(
        { item: 'Venue Rental', estimatedLow: 50000000, estimatedHigh: 80000000, actualCost: 0, status: 'planned' },
        { item: 'AV Equipment', estimatedLow: 15000000, estimatedHigh: 25000000, actualCost: 0, status: 'planned' },
        { item: 'Marketing', estimatedLow: 10000000, estimatedHigh: 20000000, actualCost: 0, status: 'planned' }
      );
    } else if (template === 'birthday') {
      tasksToAdd.push(
        { title: 'Order Cake', assignee: 'Host', status: 'todo' },
        { title: 'Buy Decorations', assignee: 'Host', status: 'todo' },
        { title: 'Create Playlist', assignee: 'DJ', status: 'todo' }
      );
      rundownToAdd.push(
        { time: '19:00', activity: 'Guest Arrival', pic: 'Host', status: 'pending' },
        { time: '20:00', activity: 'Dinner', pic: 'Catering', status: 'pending' },
        { time: '21:00', activity: 'Cake Cutting', pic: 'Host', status: 'pending' }
      );
      budgetToAdd.push(
        { item: 'Food & Drinks', estimatedLow: 5000000, estimatedHigh: 10000000, actualCost: 0, status: 'planned' },
        { item: 'Decorations', estimatedLow: 2000000, estimatedHigh: 5000000, actualCost: 0, status: 'planned' },
        { item: 'Entertainment', estimatedLow: 3000000, estimatedHigh: 7000000, actualCost: 0, status: 'planned' }
      );
    }

    // Add items
    for (const task of tasksToAdd) await addTask({ ...task, eventId });
    for (const item of rundownToAdd) await addRundownItem({ ...item, eventId });
    for (const item of budgetToAdd) await addBudgetItem({ ...item, eventId });
  },

  updateEvent: async (id, updates) => {
    const { user, events } = get();
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('events').update(updates).eq('id', id);
    }
    set({ events: events.map(e => e.id === id ? { ...e, ...updates } : e) });
  },

  deleteEvent: async (id) => {
    const { user, events, rundown, budget, tasks, guests } = get();
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('events').delete().eq('id', id);
    }
    set({
      events: events.filter(e => e.id !== id),
      rundown: rundown.filter(r => r.eventId !== id),
      budget: budget.filter(b => b.eventId !== id),
      tasks: tasks.filter(t => t.eventId !== id),
      guests: guests.filter(g => g.eventId !== id)
    });
  },

  addRundownItem: async (item) => {
    const { user, rundown } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbItem = {
        event_id: item.eventId,
        time: item.time,
        activity: item.activity,
        pic: item.pic,
        notes: item.notes,
        status: item.status || 'pending'
      };
      const { data } = await supabase.from('rundown_items').insert([dbItem]).select().single();
      if (data) {
        const newItem: RundownItem = { ...item, id: data.id };
        set({ rundown: [...rundown, newItem] });
      }
    } else {
      const newItem = { ...item, id: uuidv4(), status: item.status || 'pending' };
      set({ rundown: [...rundown, newItem] });
    }
  },

  updateRundownItem: async (id, updates) => {
    const { user, rundown } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbUpdates: any = {};
      if (updates.time) dbUpdates.time = updates.time;
      if (updates.activity) dbUpdates.activity = updates.activity;
      if (updates.pic) dbUpdates.pic = updates.pic;
      if (updates.notes) dbUpdates.notes = updates.notes;
      if (updates.status) dbUpdates.status = updates.status;
      
      await supabase.from('rundown_items').update(dbUpdates).eq('id', id);
    }
    set({ rundown: rundown.map(r => r.id === id ? { ...r, ...updates } : r) });
  },

  deleteRundownItem: async (id) => {
    const { user, rundown } = get();
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('rundown_items').delete().eq('id', id);
    }
    set({ rundown: rundown.filter(r => r.id !== id) });
  },

  getEventRundown: (eventId) => get().rundown.filter(r => r.eventId === eventId).sort((a, b) => a.time.localeCompare(b.time)),

  addBudgetItem: async (item) => {
    const { user, budget } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbItem = {
        event_id: item.eventId,
        item: item.item,
        estimated_low: item.estimatedLow,
        estimated_high: item.estimatedHigh,
        actual_cost: item.actualCost,
        status: item.status,
        reasoning: item.reasoning
      };
      const { data } = await supabase.from('budget_items').insert([dbItem]).select().single();
      if (data) {
        const newItem: BudgetItem = { ...item, id: data.id };
        set({ budget: [...budget, newItem] });
      }
    } else {
      const newItem = { ...item, id: uuidv4() };
      set({ budget: [...budget, newItem] });
    }
  },

  updateBudgetItem: async (id, updates) => {
    const { user, budget } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbUpdates: any = {};
      if (updates.actualCost !== undefined) dbUpdates.actual_cost = updates.actualCost;
      if (updates.status) dbUpdates.status = updates.status;
      
      await supabase.from('budget_items').update(dbUpdates).eq('id', id);
    }
    set({ budget: budget.map(b => b.id === id ? { ...b, ...updates } : b) });
  },

  deleteBudgetItem: async (id) => {
    const { user, budget } = get();
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('budget_items').delete().eq('id', id);
    }
    set({ budget: budget.filter(b => b.id !== id) });
  },

  getEventBudget: (eventId) => get().budget.filter(b => b.eventId === eventId),

  addTask: async (item) => {
    const { user, tasks } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbItem = {
        event_id: item.eventId,
        title: item.title,
        assignee: item.assignee,
        due_date: item.dueDate,
        status: item.status
      };
      const { data } = await supabase.from('tasks').insert([dbItem]).select().single();
      if (data) {
        const newItem: Task = { ...item, id: data.id };
        set({ tasks: [...tasks, newItem] });
      }
    } else {
      const newItem = { ...item, id: uuidv4() };
      set({ tasks: [...tasks, newItem] });
    }
  },

  updateTask: async (id, updates) => {
    const { user, tasks } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbUpdates: any = {};
      if (updates.title) dbUpdates.title = updates.title;
      if (updates.assignee) dbUpdates.assignee = updates.assignee;
      if (updates.dueDate) dbUpdates.due_date = updates.dueDate;
      if (updates.status) dbUpdates.status = updates.status;
      
      await supabase.from('tasks').update(dbUpdates).eq('id', id);
    }
    set({ tasks: tasks.map(t => t.id === id ? { ...t, ...updates } : t) });
  },

  deleteTask: async (id) => {
    const { user, tasks } = get();
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('tasks').delete().eq('id', id);
    }
    set({ tasks: tasks.filter(t => t.id !== id) });
  },

  getEventTasks: (eventId) => get().tasks.filter(t => t.eventId === eventId),

  addGuest: async (guest) => {
    const { user, guests } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbItem = {
        event_id: guest.eventId,
        name: guest.name,
        email: guest.email,
        status: guest.status,
        notes: guest.notes
      };
      const { data } = await supabase.from('guests').insert([dbItem]).select().single();
      if (data) {
        const newItem: Guest = { ...guest, id: data.id };
        set({ guests: [...guests, newItem] });
      }
    } else {
      const newItem = { ...guest, id: uuidv4() };
      set({ guests: [...guests, newItem] });
    }
  },

  updateGuest: async (id, updates) => {
    const { user, guests } = get();
    if (isSupabaseConfigured && supabase && user) {
      const dbUpdates: any = {};
      if (updates.name) dbUpdates.name = updates.name;
      if (updates.email) dbUpdates.email = updates.email;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.notes) dbUpdates.notes = updates.notes;
      
      await supabase.from('guests').update(dbUpdates).eq('id', id);
    }
    set({ guests: guests.map(g => g.id === id ? { ...g, ...updates } : g) });
  },

  deleteGuest: async (id) => {
    const { user, guests } = get();
    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('guests').delete().eq('id', id);
    }
    set({ guests: guests.filter(g => g.id !== id) });
  },

  getEventGuests: (eventId) => get().guests.filter(g => g.eventId === eventId),
}));
