import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabaseAdmin } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

async function getUserOrders(userId: string) {
  const { data: orders, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      order_items:order_items(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching orders:', error);
    return [];
  }

  return orders || [];
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    packed: 'bg-purple-100 text-purple-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    ready_for_collection: 'bg-cyan-100 text-cyan-800',
    collected: 'bg-green-100 text-green-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export default async function OrdersPage() {
  const session = await getSession();

  if (!session?.user) {
    return notFound();
  }

  const userId = (session.user as any).id;
  const orders = await getUserOrders(userId);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Orders</h1>
          <p className="text-slate-600 mt-2">
            View and track your order history
          </p>
        </div>

        {orders.length === 0 ? (
          <Card className="max-w-2xl mx-auto text-center">
            <CardContent className="py-12">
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                No orders yet
              </h2>
              <p className="text-slate-600 mb-6">
                You haven't placed any orders. Start shopping to see your orders here!
              </p>
              <Link href="/products">
                <Button size="lg">Browse Products</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order: any) => {
              const orderDate = new Date(order.created_at).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              const itemCount = order.order_items.reduce(
                (sum: number, item: any) => sum + item.quantity,
                0
              );

              return (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <CardTitle className="text-lg">
                          Order #{order.id.slice(0, 8).toUpperCase()}
                        </CardTitle>
                        <p className="text-sm text-slate-500 mt-1">
                          Placed on {orderDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status.replace('_', ' ').charAt(0).toUpperCase() +
                            order.status.replace('_', ' ').slice(1)}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Order Items Summary */}
                      <div>
                        <h3 className="text-sm font-medium text-slate-900 mb-2">
                          Items ({itemCount})
                        </h3>
                        <div className="space-y-2">
                          {order.order_items.slice(0, 3).map((item: any) => (
                            <div
                              key={item.id}
                              className="flex justify-between text-sm"
                            >
                              <span className="text-slate-600">
                                {item.product_name} × {item.quantity}
                              </span>
                              <span className="text-slate-900 font-medium">
                                £{(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                          {order.order_items.length > 3 && (
                            <p className="text-sm text-slate-500">
                              +{order.order_items.length - 3} more item
                              {order.order_items.length - 3 > 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Order Total */}
                      <div className="pt-3 border-t border-slate-200">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-slate-900">
                            Order Total
                          </span>
                          <span className="text-lg font-bold text-slate-900">
                            £{order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Shipping Info */}
                      <div className="pt-3 border-t border-slate-200">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div className="text-sm text-slate-600">
                            <p className="font-medium text-slate-900">
                              Shipping to:
                            </p>
                            <p>
                              {order.shipping_address.line1},{' '}
                              {order.shipping_address.city},{' '}
                              {order.shipping_address.postcode}
                            </p>
                          </div>
                          <Link href={`/orders/${order.id}/confirmation`}>
                            <Button variant="outline">View Details</Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
