import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabaseAdmin } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

async function getUserBookings(userId: string) {
  const { data: bookings, error } = await supabaseAdmin
    .from('bookings')
    .select(`
      *,
      table:gaming_tables(*)
    `)
    .eq('user_id', userId)
    .order('date', { ascending: true })
    .order('time_slot', { ascending: true });

  if (error) {
    console.error('Error fetching bookings:', error);
    return [];
  }

  return bookings || [];
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    no_show: 'bg-gray-100 text-gray-800',
    completed: 'bg-blue-100 text-blue-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export default async function MyBookingsPage() {
  const session = await getSession();

  if (!session?.user) {
    redirect('/login?redirect=/bookings/my-bookings');
  }

  const userId = (session.user as any).id;
  const bookings = await getUserBookings(userId);

  const today = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings.filter(
    (b: any) => b.date >= today && b.status === 'confirmed'
  );
  const pastBookings = bookings.filter(
    (b: any) => b.date < today || b.status !== 'confirmed'
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-slate-600 mt-2">Manage your table reservations</p>
        </div>

        <div className="mb-6">
          <Link href="/bookings">
            <Button>Book Another Table</Button>
          </Link>
        </div>

        {bookings.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <svg
                className="w-24 h-24 mx-auto text-slate-300 mb-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                No bookings yet
              </h2>
              <p className="text-slate-600 mb-6">
                You haven't booked any tables yet. Book your first table now!
              </p>
              <Link href="/bookings">
                <Button size="lg">Book a Table</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Upcoming Bookings */}
            {upcomingBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  Upcoming Bookings
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingBookings.map((booking: any) => {
                    const bookingDate = new Date(booking.date + 'T00:00:00');
                    const dateDisplay = bookingDate.toLocaleDateString('en-GB', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    });

                    return (
                      <Card key={booking.id}>
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">
                              {booking.table.name}
                            </CardTitle>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                booking.status
                              )}`}
                            >
                              {booking.status.charAt(0).toUpperCase() +
                                booking.status.slice(1)}
                            </span>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center">
                              <svg
                                className="w-4 h-4 mr-2 text-slate-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              <span className="font-medium">{dateDisplay}</span>
                            </div>
                            <div className="flex items-center">
                              <svg
                                className="w-4 h-4 mr-2 text-slate-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <span>{booking.time_slot}</span>
                            </div>
                            {booking.game_type && (
                              <div className="flex items-center">
                                <svg
                                  className="w-4 h-4 mr-2 text-slate-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                <span>{booking.game_type}</span>
                              </div>
                            )}
                            <div className="flex items-center">
                              <svg
                                className="w-4 h-4 mr-2 text-slate-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                              </svg>
                              <span>{booking.player_count} players</span>
                            </div>
                            <div className="pt-2 border-t border-slate-200">
                              <p className="text-xs text-slate-500">
                                {booking.table.size} • {booking.table.zone}
                              </p>
                            </div>
                            {booking.notes && (
                              <div className="pt-2">
                                <p className="text-xs text-slate-600 italic">
                                  Note: {booking.notes}
                                </p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  Past Bookings
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pastBookings.map((booking: any) => {
                    const bookingDate = new Date(booking.date + 'T00:00:00');
                    const dateDisplay = bookingDate.toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    });

                    return (
                      <Card key={booking.id} className="opacity-75">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">
                              {booking.table.name}
                            </CardTitle>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                booking.status
                              )}`}
                            >
                              {booking.status.charAt(0).toUpperCase() +
                                booking.status.slice(1)}
                            </span>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1 text-sm text-slate-600">
                            <p>
                              {dateDisplay} at {booking.time_slot}
                            </p>
                            {booking.game_type && <p>{booking.game_type}</p>}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
