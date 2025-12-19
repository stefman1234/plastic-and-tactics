import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';

async function getAllBookings() {
  const { data: bookings, error } = await supabaseAdmin
    .from('bookings')
    .select(`
      *,
      table:gaming_tables(name, size, zone),
      user:users(name, email)
    `)
    .order('date', { ascending: false })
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

export default async function AdminBookingsPage() {
  // Require admin or staff role
  await requireRole(['admin', 'staff']);

  const bookings = await getAllBookings();

  const today = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings.filter(
    (b: any) => b.date >= today && b.status === 'confirmed'
  );

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter((b: any) => b.status === 'confirmed').length,
    cancelled: bookings.filter((b: any) => b.status === 'cancelled').length,
    noShow: bookings.filter((b: any) => b.status === 'no_show').length,
    today: bookings.filter((b: any) => b.date === today && b.status === 'confirmed').length,
  };

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Bookings</h1>
        <p className="text-slate-500 mt-1">Manage table reservations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <div className="text-sm text-slate-500">Total Bookings</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
            <div className="text-sm text-slate-500">Today</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <div className="text-sm text-slate-500">Confirmed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-sm text-slate-500">Cancelled</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-600">{stats.noShow}</div>
            <div className="text-sm text-slate-500">No Show</div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Bookings */}
      {upcomingBookings.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Upcoming Bookings</CardTitle>
            <CardDescription>
              {upcomingBookings.length} upcoming reservation{upcomingBookings.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Time</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Table</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Customer</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Game</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Players</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Status</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingBookings.map((booking: any) => {
                    const bookingDate = new Date(booking.date + 'T00:00:00').toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    });

                    return (
                      <tr key={booking.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 text-sm text-slate-900 font-medium">
                          {bookingDate}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {booking.time_slot}
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {booking.table.name}
                            </div>
                            <div className="text-xs text-slate-500">{booking.table.zone}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {booking.user?.name || 'Guest'}
                            </div>
                            <div className="text-xs text-slate-500">{booking.user?.email}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {booking.game_type || '-'}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {booking.player_count}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              booking.status
                            )}`}
                          >
                            {booking.status.charAt(0).toUpperCase() +
                              booking.status.slice(1).replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/admin/bookings/${booking.id}`}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>All Bookings</CardTitle>
          <CardDescription>
            {bookings.length} booking{bookings.length !== 1 ? 's' : ''} in total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">No bookings yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Time</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Table</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Customer</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Game</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-700">Status</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking: any) => {
                    const bookingDate = new Date(booking.date + 'T00:00:00').toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    });

                    const isPast = booking.date < today;

                    return (
                      <tr
                        key={booking.id}
                        className={`border-b border-slate-100 hover:bg-slate-50 ${
                          isPast ? 'opacity-60' : ''
                        }`}
                      >
                        <td className="py-3 px-4 text-sm text-slate-900">
                          {bookingDate}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {booking.time_slot}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-900">
                          {booking.table.name}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-900">
                          {booking.user?.name || 'Guest'}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-600">
                          {booking.game_type || '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              booking.status
                            )}`}
                          >
                            {booking.status.charAt(0).toUpperCase() +
                              booking.status.slice(1).replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/admin/bookings/${booking.id}`}
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
