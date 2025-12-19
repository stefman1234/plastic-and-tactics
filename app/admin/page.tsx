import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';

async function getDashboardData() {
  // Get counts
  const [
    { count: usersCount },
    { count: productsCount },
    { count: ordersCount },
    { count: bookingsCount },
  ] = await Promise.all([
    supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('products').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('orders').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('bookings').select('*', { count: 'exact', head: true }),
  ]);

  // Get today's date
  const today = new Date().toISOString().split('T')[0];

  // Get recent orders
  const { data: recentOrders } = await supabaseAdmin
    .from('orders')
    .select(`
      id,
      total,
      status,
      customer_name,
      created_at
    `)
    .order('created_at', { ascending: false })
    .limit(5);

  // Get today's bookings
  const { data: todayBookings } = await supabaseAdmin
    .from('bookings')
    .select(`
      id,
      date,
      time_slot,
      status,
      table:gaming_tables(name),
      user:users(name)
    `)
    .eq('date', today)
    .eq('status', 'confirmed')
    .order('time_slot');

  // Get low stock products
  const { data: lowStock } = await supabaseAdmin
    .from('products')
    .select('id, name, sku, stock_quantity, low_stock_threshold, status')
    .lte('stock_quantity', 5)
    .eq('status', 'active')
    .order('stock_quantity')
    .limit(5);

  // Get order statistics
  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select('total, status, created_at');

  // Calculate revenue stats
  const thisMonth = new Date();
  thisMonth.setDate(1);
  thisMonth.setHours(0, 0, 0, 0);

  const monthlyOrders = orders?.filter(
    (o) => new Date(o.created_at) >= thisMonth && o.status !== 'cancelled'
  );
  const monthlyRevenue = monthlyOrders?.reduce((sum, o) => sum + parseFloat(o.total.toString()), 0) || 0;

  const pendingOrders = orders?.filter((o) => o.status === 'pending').length || 0;
  const processingOrders = orders?.filter((o) => o.status === 'processing' || o.status === 'packed').length || 0;

  // Get recent news
  const { data: recentNews } = await supabaseAdmin
    .from('news')
    .select('id, title, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  return {
    counts: {
      users: usersCount || 0,
      products: productsCount || 0,
      orders: ordersCount || 0,
      bookings: bookingsCount || 0,
    },
    recentOrders: recentOrders || [],
    todayBookings: todayBookings || [],
    lowStock: lowStock || [],
    stats: {
      monthlyRevenue,
      pendingOrders,
      processingOrders,
    },
    recentNews: recentNews || [],
  };
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    packed: 'bg-purple-100 text-purple-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    confirmed: 'bg-green-100 text-green-800',
    published: 'bg-green-100 text-green-800',
    draft: 'bg-yellow-100 text-yellow-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export default async function AdminDashboard() {
  await requireRole(['admin', 'staff']);

  const data = await getDashboardData();

  return (
    <div className="px-4 py-6 sm:px-0">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome to Plastic and Tactics admin dashboard</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Users</CardDescription>
            <CardTitle className="text-3xl">{data.counts.users}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-500">Registered users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Products</CardDescription>
            <CardTitle className="text-3xl">{data.counts.products}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/products" className="text-sm text-blue-600 hover:text-blue-700">
              View all →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">{data.counts.orders}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/orders" className="text-sm text-blue-600 hover:text-blue-700">
              View all →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Bookings</CardDescription>
            <CardTitle className="text-3xl">{data.counts.bookings}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/bookings" className="text-sm text-blue-600 hover:text-blue-700">
              View all →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Revenue and Order Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Monthly Revenue</CardDescription>
            <CardTitle className="text-2xl">
              £{data.stats.monthlyRevenue.toFixed(2)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-500">
              {new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Pending Orders</CardDescription>
            <CardTitle className="text-2xl text-yellow-600">
              {data.stats.pendingOrders}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/orders" className="text-sm text-blue-600 hover:text-blue-700">
              Review orders →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Processing Orders</CardDescription>
            <CardTitle className="text-2xl text-blue-600">
              {data.stats.processingOrders}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/orders" className="text-sm text-blue-600 hover:text-blue-700">
              Manage orders →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest 5 orders</CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentOrders.length === 0 ? (
              <p className="text-center py-6 text-slate-500">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {data.recentOrders.map((order: any) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-slate-900">
                        {order.customer_name || 'Guest'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(order.created_at).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">£{parseFloat(order.total).toFixed(2)}</div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4">
              <Link href="/admin/orders">
                <Button variant="outline" className="w-full">
                  View All Orders
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Today's Bookings */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Bookings</CardTitle>
            <CardDescription>
              {data.todayBookings.length} booking{data.todayBookings.length !== 1 ? 's' : ''} today
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.todayBookings.length === 0 ? (
              <p className="text-center py-6 text-slate-500">No bookings today</p>
            ) : (
              <div className="space-y-3">
                {data.todayBookings.map((booking: any) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-slate-900">
                        {booking.table?.name || 'Unknown Table'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {booking.user?.name || 'Guest'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-slate-900">{booking.time_slot}</div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4">
              <Link href="/admin/bookings">
                <Button variant="outline" className="w-full">
                  View All Bookings
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Products */}
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Alert</CardTitle>
            <CardDescription>Products running low on stock</CardDescription>
          </CardHeader>
          <CardContent>
            {data.lowStock.length === 0 ? (
              <p className="text-center py-6 text-slate-500">All products are well stocked</p>
            ) : (
              <div className="space-y-3">
                {data.lowStock.map((product: any) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-slate-900">{product.name}</div>
                      <div className="text-xs text-slate-500">SKU: {product.sku}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-600">
                        {product.stock_quantity} left
                      </div>
                      <div className="text-xs text-slate-500">
                        Min: {product.low_stock_threshold}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4">
              <Link href="/admin/products">
                <Button variant="outline" className="w-full">
                  Manage Products
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent News */}
        <Card>
          <CardHeader>
            <CardTitle>Recent News</CardTitle>
            <CardDescription>Latest news articles</CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentNews.length === 0 ? (
              <p className="text-center py-6 text-slate-500">No news articles yet</p>
            ) : (
              <div className="space-y-3">
                {data.recentNews.map((article: any) => (
                  <div
                    key={article.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-slate-900 line-clamp-1">
                        {article.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(article.created_at).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ml-2 ${getStatusColor(
                        article.status
                      )}`}
                    >
                      {article.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex gap-2">
              <Link href="/admin/news" className="flex-1">
                <Button variant="outline" className="w-full">
                  Manage News
                </Button>
              </Link>
              <Link href="/admin/news/new" className="flex-1">
                <Button className="w-full">Create Article</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
