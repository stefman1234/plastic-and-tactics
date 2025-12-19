'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface GamingTable {
  id: string;
  name: string;
  size: string;
  game_types: string[];
  max_players: number;
  zone: string;
}

interface BookingFormProps {
  table: GamingTable;
  date: string;
  timeSlot: string;
  onComplete: () => void;
  onCancel: () => void;
}

export function BookingForm({
  table,
  date,
  timeSlot,
  onComplete,
  onCancel,
}: BookingFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    game_type: table.game_types[0] || '',
    player_count: 2,
    notes: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'player_count' ? parseInt(value, 10) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          table_id: table.id,
          date,
          time_slot: timeSlot,
          game_type: formData.game_type,
          player_count: formData.player_count,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        onComplete();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to create booking');
      }
    } catch (err) {
      console.error('Booking error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const dateDisplay = new Date(date + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Book {table.name}</CardTitle>
          <p className="text-sm text-slate-500 mt-1">
            {dateDisplay} at {timeSlot}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Table Info */}
            <div className="p-3 bg-slate-50 rounded-md">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-500">Size:</span>
                  <span className="ml-2 font-medium">{table.size}</span>
                </div>
                <div>
                  <span className="text-slate-500">Zone:</span>
                  <span className="ml-2 font-medium">{table.zone}</span>
                </div>
                <div>
                  <span className="text-slate-500">Max Players:</span>
                  <span className="ml-2 font-medium">{table.max_players}</span>
                </div>
              </div>
            </div>

            {/* Game Type */}
            <div className="space-y-2">
              <Label htmlFor="game_type">Game Type *</Label>
              <select
                id="game_type"
                name="game_type"
                value={formData.game_type}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {table.game_types.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Player Count */}
            <div className="space-y-2">
              <Label htmlFor="player_count">Number of Players *</Label>
              <Input
                id="player_count"
                name="player_count"
                type="number"
                min="1"
                max={table.max_players}
                value={formData.player_count}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                disabled={isLoading}
                placeholder="Any special requirements or notes..."
                className="w-full min-h-[80px] px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isLoading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? 'Booking...' : 'Confirm Booking'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
