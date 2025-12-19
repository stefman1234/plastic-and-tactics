'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookingForm } from './booking-form';

interface GamingTable {
  id: string;
  name: string;
  size: string;
  game_types: string[];
  max_players: number;
  status: string;
  zone: string;
}

interface Booking {
  id: string;
  table_id: string;
  date: string;
  time_slot: string;
  game_type: string;
  player_count: number;
}

const TIME_SLOTS = [
  '10:00-12:00',
  '12:00-14:00',
  '14:00-16:00',
  '16:00-18:00',
  '18:00-20:00',
  '20:00-22:00',
];

export default function BookingsPage() {
  const { data: session } = useSession();
  const [tables, setTables] = useState<GamingTable[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedTable, setSelectedTable] = useState<GamingTable | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTables();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      loadBookings();
    }
  }, [selectedDate]);

  const loadTables = async () => {
    try {
      const response = await fetch('/api/tables');
      if (response.ok) {
        const data = await response.json();
        setTables(data.tables || []);
      }
    } catch (error) {
      console.error('Failed to load tables:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      const response = await fetch(`/api/bookings?date=${selectedDate}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data.bookings || []);
      }
    } catch (error) {
      console.error('Failed to load bookings:', error);
    }
  };

  const isSlotBooked = (tableId: string, timeSlot: string) => {
    return bookings.some(
      (b) => b.table_id === tableId && b.time_slot === timeSlot
    );
  };

  const handleSlotClick = (table: GamingTable, timeSlot: string) => {
    if (!session) {
      alert('Please sign in to book a table');
      return;
    }

    if (isSlotBooked(table.id, timeSlot)) {
      return;
    }

    setSelectedTable(table);
    setSelectedTimeSlot(timeSlot);
  };

  const handleBookingComplete = () => {
    setSelectedTable(null);
    setSelectedTimeSlot(null);
    loadBookings();
  };

  const handleCancel = () => {
    setSelectedTable(null);
    setSelectedTimeSlot(null);
  };

  // Generate next 14 days for date selection
  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date.toISOString().split('T')[0];
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading tables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Book a Gaming Table</h1>
          <p className="text-slate-600 mt-2">
            Reserve a table for your Warhammer games
          </p>
        </div>

        {!session && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50">
            <CardContent className="py-4">
              <p className="text-yellow-800">
                <strong>Please sign in</strong> to book a table.{' '}
                <Link href="/login" className="underline font-medium">
                  Sign in here
                </Link>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Date Selector */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Select Date</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {availableDates.map((date) => {
                const dateObj = new Date(date + 'T00:00:00');
                const isSelected = date === selectedDate;
                const dayName = dateObj.toLocaleDateString('en-GB', { weekday: 'short' });
                const dayNum = dateObj.getDate();
                const monthName = dateObj.toLocaleDateString('en-GB', { month: 'short' });

                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`flex flex-col items-center min-w-[70px] py-3 px-4 rounded-lg border-2 transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span className="text-xs font-medium text-slate-500">{dayName}</span>
                    <span className="text-2xl font-bold">{dayNum}</span>
                    <span className="text-xs text-slate-500">{monthName}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Booking Calendar */}
        <Card>
          <CardHeader>
            <CardTitle>Available Time Slots</CardTitle>
            <p className="text-sm text-slate-500 mt-1">
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border border-slate-200 bg-slate-50 p-3 text-left font-medium text-slate-700">
                      Table
                    </th>
                    {TIME_SLOTS.map((slot) => (
                      <th
                        key={slot}
                        className="border border-slate-200 bg-slate-50 p-3 text-center font-medium text-slate-700 min-w-[120px]"
                      >
                        {slot}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tables.map((table) => (
                    <tr key={table.id}>
                      <td className="border border-slate-200 p-3">
                        <div>
                          <div className="font-medium text-slate-900">{table.name}</div>
                          <div className="text-sm text-slate-500">{table.size}</div>
                          <div className="text-xs text-slate-400">{table.zone}</div>
                        </div>
                      </td>
                      {TIME_SLOTS.map((slot) => {
                        const booked = isSlotBooked(table.id, slot);
                        return (
                          <td
                            key={slot}
                            className="border border-slate-200 p-2 text-center"
                          >
                            <button
                              onClick={() => handleSlotClick(table, slot)}
                              disabled={booked || !session}
                              className={`w-full py-2 px-3 rounded-md font-medium transition-colors ${
                                booked
                                  ? 'bg-red-100 text-red-700 cursor-not-allowed'
                                  : session
                                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {booked ? 'Booked' : 'Available'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {tables.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500">No tables available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Bookings Link */}
        {session && (
          <div className="mt-6 text-center">
            <Link href="/bookings/my-bookings">
              <Button variant="outline">View My Bookings</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Booking Form Modal */}
      {selectedTable && selectedTimeSlot && (
        <BookingForm
          table={selectedTable}
          date={selectedDate}
          timeSlot={selectedTimeSlot}
          onComplete={handleBookingComplete}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}
