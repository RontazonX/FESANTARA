'use client';

import { useState } from 'react';
import { useEventStore, BudgetItem } from '@/hooks/use-event-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { estimatePrice } from '@/lib/ai';
import { Loader2, Plus, Trash, Sparkles, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export default function BudgetList({ eventId }: { eventId: string }) {
  const { budget, addBudgetItem, deleteBudgetItem, getEventBudget, updateBudgetItem } = useEventStore();
  const eventBudget: BudgetItem[] = getEventBudget(eventId);
  const [newItemName, setNewItemName] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);

  const handleAddItem = async () => {
    if (!newItemName) return;

    setIsEstimating(true);
    let estimatedLow = 0;
    let estimatedHigh = 0;
    let reasoning = '';

    try {
      // Call AI for estimate
      const estimate = await estimatePrice(newItemName);
      if (estimate) {
        estimatedLow = estimate.low;
        estimatedHigh = estimate.high;
        reasoning = estimate.reasoning;
      }
    } catch (error) {
      console.error("Failed to estimate price", error);
    }

    addBudgetItem({
      eventId,
      item: newItemName,
      estimatedLow,
      estimatedHigh,
      actualCost: 0,
      status: 'planned',
      reasoning
    });

    setNewItemName('');
    setIsEstimating(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  const totalEstimatedLow = eventBudget.reduce((sum: number, item: BudgetItem) => sum + item.estimatedLow, 0);
  const totalEstimatedHigh = eventBudget.reduce((sum: number, item: BudgetItem) => sum + item.estimatedHigh, 0);
  const totalActual = eventBudget.reduce((sum: number, item: BudgetItem) => sum + item.actualCost, 0);

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Est. Budget (Low)</p>
                <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(totalEstimatedLow)}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Est. Budget (High)</p>
                <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(totalEstimatedHigh)}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Actual Cost</p>
                <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(totalActual)}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Item Input */}
      <div className="flex gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <Input 
          className="bg-white border-slate-200 focus:border-blue-500 h-10"
          placeholder="Add item (e.g. 'Sound System 5000 watt')" 
          value={newItemName} 
          onChange={(e) => setNewItemName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
        />
        <Button onClick={handleAddItem} disabled={isEstimating || !newItemName} className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
          {isEstimating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Add & Estimate
        </Button>
      </div>

      {/* Budget Table */}
      <div className="rounded-xl border border-slate-100 overflow-hidden bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="font-semibold text-slate-700 pl-6">Item</TableHead>
              <TableHead className="font-semibold text-slate-700">Est. Cost (Range)</TableHead>
              <TableHead className="font-semibold text-slate-700">Actual Cost</TableHead>
              <TableHead className="font-semibold text-slate-700">Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {eventBudget.map((item: BudgetItem) => (
              <TableRow key={item.id} className="hover:bg-slate-50/80 border-b border-slate-50 transition-colors">
                <TableCell className="pl-6">
                  <div className="font-medium text-slate-900">{item.item}</div>
                  {item.reasoning && <div className="text-xs text-slate-500 mt-1 italic max-w-md">{item.reasoning}</div>}
                </TableCell>
                <TableCell className="text-slate-600">
                  {formatCurrency(item.estimatedLow)} - {formatCurrency(item.estimatedHigh)}
                </TableCell>
                <TableCell>
                  <Input 
                    type="number" 
                    className="w-32 h-8 bg-white border-slate-200 focus:border-blue-500" 
                    value={item.actualCost || ''} 
                    onChange={(e) => updateBudgetItem(item.id, { actualCost: Number(e.target.value) })}
                    placeholder="0"
                  />
                </TableCell>
                <TableCell>
                  <Badge 
                    variant={item.status === 'purchased' ? 'default' : 'secondary'} 
                    className={`cursor-pointer transition-colors ${item.status === 'purchased' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    onClick={() => updateBudgetItem(item.id, { status: item.status === 'planned' ? 'purchased' : 'planned' })}
                  >
                    {item.status === 'purchased' ? 'Purchased' : 'Planned'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" onClick={() => deleteBudgetItem(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50">
                    <Trash className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {eventBudget.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-400 h-32">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Sparkles className="h-8 w-8 text-slate-200" />
                    <p>No budget items yet. Add one to get an AI estimate!</p>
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
