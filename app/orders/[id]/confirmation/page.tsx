import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabaseAdmin } from '@/lib/supabase';
import { getSession } from '@/lib/auth';

async function getOrder(orderId: string, userId: string) {
  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      order_items:order_items(*)
    `)
    .eq('id', orderId)
    .eq('user_id', userId)
    .single();

  if (error || !order) {
    return null;
  }

  return order;
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();

  if (!session?.user) {
    return notFound();
  }

  const { id } = await params;
  const userId = (session.user as any).id;
  const order = await getOrder(id, userId);

  if (!order) {
    return notFound();
  }

  const orderDate = new Date(order.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Order Confirmed!
          </h1>
          <p className="text-slate-600">
            Thank you for your order. We'll send a confirmation email to{' '}
            <strong>{order.customer_email}</strong>
          </p>
        </div>

        {/* Order Details */}
        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Order Details</CardTitle>
                  <p className="text-sm text-slate-500 mt-1">
                    Order placed on {orderDate}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">Order Number</p>
                  <p className="font-mono text-sm font-medium">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Order Items */}
                <div>
                  <h3 className="font-medium text-slate-900 mb-3">Items Ordered</h3>
                  <div className="space-y-3">
                    {order.order_items.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0"
                      >
                        <div>
                          <p className="font-medium text-slate-900">
                            {item.product_name}
                          </p>
                          <p className="text-sm text-slate-600">
                            Quantity: {item.quantity}
                          </p>
                        </div>
                        <p className="font-medium text-slate-900">
                          £{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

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
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>£{order.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Status */}
                <div className="pt-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-slate-600">Order Status:</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className="text-sm text-slate-600">Payment Status:</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Information */}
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
                </div>
              </CardContent>
            </Card>
          </div>

          {/* What's Next */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What's Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    1
                  </div>
                  <p>
                    You'll receive an order confirmation email at <strong>{order.customer_email}</strong>
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    2
                  </div>
                  <p>
                    We'll prepare your order and send you a shipping notification when it's on its way
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    3
                  </div>
                  <p>
                    Your order should arrive within{' '}
                    {order.shipping_method === 'express' ? '1-2' : '3-5'} business days
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products">
              <Button size="lg" className="w-full sm:w-auto">
                Continue Shopping
              </Button>
            </Link>
            <Link href="/orders">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                View All Orders
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
