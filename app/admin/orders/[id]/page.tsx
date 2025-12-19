import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabaseAdmin } from '@/lib/supabase';
import { requireRole } from '@/lib/auth';
import { OrderStatusForm } from './order-status-form';

async function getOrder(orderId: string) {
  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      order_items:order_items(*),
      user:users(name, email)
    `)
    .eq('id', orderId)
    .single();

  if (error || !order) {
    return null;
  }

  return order;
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

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Require admin or staff role
  await requireRole(['admin', 'staff']);

  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    return notFound();
  }

  const orderDate = new Date(order.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-slate-500 mt-1">Placed on {orderDate}</p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              order.status
            )}`}
          >
            {order.status.replace('_', ' ').charAt(0).toUpperCase() +
              order.status.replace('_', ' ').slice(1)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.order_items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center py-3 border-b border-slate-200 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{item.product_name}</p>
                      <p className="text-sm text-slate-600">
                        £{item.price.toFixed(2)} × {item.quantity}
                      </p>
                      {item.product_sku && (
                        <p className="text-xs text-slate-500 font-mono">SKU: {item.product_sku}</p>
                      )}
                    </div>
                    <p className="font-medium text-slate-900">
                      £{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}

                {/* Order Totals */}
                <div className="pt-4 space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>£{order.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping ({order.shipping_method})</span>
                    <span>£{order.shipping_cost.toFixed(2)}</span>
                  </div>
                  {order.discount_amount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-£{order.discount_amount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>£{order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Shipping Address</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-slate-600">
                  <p className="font-medium text-slate-900">{order.customer_name}</p>
                  <p>{order.shipping_address.line1}</p>
                  {order.shipping_address.line2 && <p>{order.shipping_address.line2}</p>}
                  <p>
                    {order.shipping_address.city}, {order.shipping_address.postcode}
                  </p>
                  <p>{order.shipping_address.country}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-slate-600 space-y-1">
                  <p>
                    <span className="font-medium">Email:</span> {order.customer_email}
                  </p>
                  {order.customer_phone && (
                    <p>
                      <span className="font-medium">Phone:</span> {order.customer_phone}
                    </p>
                  )}
                  {order.user && (
                    <p>
                      <span className="font-medium">User Account:</span> {order.user.name || order.user.email}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notes */}
          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Order Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 whitespace-pre-line">{order.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Update Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Update Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusForm orderId={order.id} currentStatus={order.status} />
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-slate-500">Order ID:</span>
                  <p className="font-mono font-medium">{order.id}</p>
                </div>
                <div>
                  <span className="text-slate-500">Payment Status:</span>
                  <p className="font-medium">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${
                        order.payment_status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : order.payment_status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Payment Method:</span>
                  <p className="font-medium capitalize">{order.payment_method || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Shipping Method:</span>
                  <p className="font-medium capitalize">
                    {order.shipping_method?.replace('_', ' ') || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Created:</span>
                  <p className="font-medium">{orderDate}</p>
                </div>
                {order.updated_at !== order.created_at && (
                  <div>
                    <span className="text-slate-500">Last Updated:</span>
                    <p className="font-medium">
                      {new Date(order.updated_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
