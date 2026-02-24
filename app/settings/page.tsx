'use client';

import AppShell from '@/components/layout/AppShell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState, useRef } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase';
import Link from 'next/link';
import { Download, Upload, Trash2, Database, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEventStore } from '@/hooks/use-event-store';

export default function SettingsPage() {
  const [supabaseConfigured] = useState(isSupabaseConfigured);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { events, rundown, budget, tasks, guests } = useEventStore();

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all local data? This cannot be undone.')) {
      localStorage.removeItem('events');
      localStorage.removeItem('rundown');
      localStorage.removeItem('budget');
      localStorage.removeItem('tasks');
      localStorage.removeItem('guests');
      window.location.reload();
    }
  };

  const handleExportData = () => {
    const data = {
      events: JSON.parse(localStorage.getItem('events') || '[]'),
      rundown: JSON.parse(localStorage.getItem('rundown') || '[]'),
      budget: JSON.parse(localStorage.getItem('budget') || '[]'),
      tasks: JSON.parse(localStorage.getItem('tasks') || '[]'),
      guests: JSON.parse(localStorage.getItem('guests') || '[]'),
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eventflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (!data.events || !Array.isArray(data.events)) {
          alert('Invalid backup file format.');
          return;
        }

        if (confirm(`Found ${data.events.length} events. This will overwrite your current local data. Continue?`)) {
          localStorage.setItem('events', JSON.stringify(data.events || []));
          localStorage.setItem('rundown', JSON.stringify(data.rundown || []));
          localStorage.setItem('budget', JSON.stringify(data.budget || []));
          localStorage.setItem('tasks', JSON.stringify(data.tasks || []));
          localStorage.setItem('guests', JSON.stringify(data.guests || []));
          window.location.reload();
        }
      } catch (error) {
        console.error('Import error:', error);
        alert('Failed to parse the backup file.');
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-8 max-w-4xl mx-auto">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="text-slate-500">Manage your data and application preferences.</p>
        </div>

        <div className="grid gap-6">
          {/* Data Portability Section */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Database className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Data Backup & Restore</CardTitle>
                  <CardDescription>Export your data to move it to another device or keep a backup.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Download className="h-4 w-4" /> Export Data
                </h3>
                <p className="text-sm text-slate-500 mb-2">
                  Download all your events, tasks, and budgets as a JSON file.
                </p>
                <Button onClick={handleExportData} variant="outline" className="mt-auto bg-white hover:bg-slate-50">
                  Download Backup
                </Button>
              </div>

              <div className="flex flex-col gap-2 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Upload className="h-4 w-4" /> Import Data
                </h3>
                <p className="text-sm text-slate-500 mb-2">
                  Restore your data from a backup file. This will replace current data.
                </p>
                <input 
                  type="file" 
                  accept=".json" 
                  ref={fileInputRef} 
                  onChange={handleImportData} 
                  className="hidden" 
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  variant="outline" 
                  className="mt-auto bg-white hover:bg-slate-50"
                >
                  Select Backup File
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-100 shadow-sm bg-red-50/30">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <CardTitle className="text-lg text-red-900">Danger Zone</CardTitle>
                  <CardDescription className="text-red-700/80">Irreversible actions for your data.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-xl border border-red-200 bg-white p-4">
                <div>
                  <h3 className="font-medium text-red-900">Clear All Local Data</h3>
                  <p className="text-sm text-red-600/80">Permanently delete all data stored in this browser.</p>
                </div>
                <Button variant="destructive" onClick={handleClearData} className="bg-red-600 hover:bg-red-700">
                  <Trash2 className="mr-2 h-4 w-4" /> Clear Data
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Connection Status */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-slate-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">System Status</CardTitle>
                  <CardDescription>Current connection and storage mode.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${supabaseConfigured ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'}`} />
                  <div>
                    <h3 className="font-medium text-slate-900">
                      {supabaseConfigured ? 'Cloud Sync Active' : 'Local Storage Mode'}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {supabaseConfigured 
                        ? 'Your data is synced with Supabase.' 
                        : 'Data is stored locally on this device.'}
                    </p>
                  </div>
                </div>
                {supabaseConfigured ? (
                  <Link href="/login">
                    <Button variant="outline" size="sm">Manage Account</Button>
                  </Link>
                ) : (
                  <div className="text-xs text-slate-400 font-mono bg-slate-100 px-2 py-1 rounded">
                    Offline
                  </div>
                )}
              </div>
              
              {!supabaseConfigured && (
                <div className="mt-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-800 border border-blue-100">
                  <p className="flex items-start gap-2">
                    <span className="text-lg">ℹ️</span>
                    <span>
                      To enable cloud sync, configure your <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> environment variables. 
                      Until then, your data is safe in your browser&apos;s local storage.
                    </span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
