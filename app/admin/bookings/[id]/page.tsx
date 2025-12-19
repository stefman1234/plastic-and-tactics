import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';
import { BookingStatusForm } from './booking-status-form';

async function getBooking(id: string) {
  const { data: booking, error } = await supabaseAdmin
    .from('bookings')
    .select(`
      *,
      table:gaming_tables(id, name, size, zone, game_types, max_players),
      user:users(id, name, email, phone)
    `)
    .eq('id', id)
    .single();

  if (error || !booking) {
    return null;
  }

  return booking;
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

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Require admin or staff role
  await requireRole(['admin', 'staff']);

  const { id } = await params;
  const booking = await getBooking(id);

  if (!booking) {
    notFound();
  }

  const bookingDate = new Date(booking.date + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const createdDate = new Date(booking.created_at).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="px-4 py-6 sm:px-0">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
          <Link href="/admin/bookings" className="hover:text-slate-700">
            Bookings
          </Link>
          <span>/</span>
          <span className="text-slate-900">Booking #{booking.id.slice(0, 8)}</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Booking Details</h1>
            <p className="text-slate-500 mt-1">
              Created on {createdDate}
            </p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              booking.status
            )}`}
          >
            {booking.status.charAt(0).toUpperCase() +
              booking.status.slice(1).replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Information */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-500">Date</div>
                  <div className="text-base font-medium text-slate-900 mt-1">
                    {bookingDate}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Time Slot</div>
                  <div className="text-base font-medium text-slate-900 mt-1">
                    {booking.time_slot}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Game Type</div>
                  <div className="text-base font-medium text-slate-900 mt-1">
                    {booking.game_type || '-'}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Player Count</div>
                  <div className="text-base font-medium text-slate-900 mt-1">
                    {booking.player_count}
                  </div>
                </div>
              </div>

              {booking.notes && (
                <div>
                  <div className="text-sm font-medium text-slate-500">Notes</div>
                  <div className="text-base text-slate-900 mt-1 p-3 bg-slate-50 rounded-md">
                    {booking.notes}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Table Details */}
          <Card>
            <CardHeader>
              <CardTitle>Table Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-slate-500">Table Name</div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {booking.table.name}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-500">Size</div>
                    <div className="text-base font-medium text-slate-900 mt-1">
                      {booking.table.size}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-500">Zone</div>
                    <div className="text-base font-medium text-slate-900 mt-1">
                      {booking.table.zone}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-500">Max Players</div>
                    <div className="text-base font-medium text-slate-900 mt-1">
                      {booking.table.max_players}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Supported Games</div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {booking.table.game_types.map((game: string) => (
                      <span
                        key={game}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800"
                      >
                        {game}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="text-sm font-medium text-slate-500">Name</div>
                  <div className="text-base font-medium text-slate-900 mt-1">
                    {booking.user?.name || 'Guest'}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Email</div>
                  <div className="text-base text-slate-900 mt-1">
                    {booking.user?.email || '-'}
                  </div>
                </div>
                {booking.user?.phone && (
                  <div>
                    <div className="text-sm font-medium text-slate-500">Phone</div>
                    <div className="text-base text-slate-900 mt-1">
                      {booking.user.phone}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update Form */}
          <BookingStatusForm bookingId={booking.id} currentStatus={booking.status} />

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking ID</span>
                <span className="font-mono text-slate-900">
                  #{booking.id.slice(0, 8)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Created</span>
                <span className="text-slate-900">{createdDate}</span>
              </div>
              {booking.updated_at !== booking.created_at && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Last Updated</span>
                  <span className="text-slate-900">
                    {new Date(booking.updated_at).toLocaleDateString('en-GB', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
