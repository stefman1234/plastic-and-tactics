'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCartStore } from '@/lib/stores/cart-store';

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, getTotalPrice, clearCart, loadCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: {
      line1: '',
      line2: '',
      city: '',
      postcode: '',
      country: 'United Kingdom',
    },
    billingAddress: {
      line1: '',
      line2: '',
      city: '',
      postcode: '',
      country: 'United Kingdom',
    },
    sameAsShipping: true,
    shippingMethod: 'standard',
    paymentMethod: 'card',
  });

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  useEffect(() => {
    if (session?.user) {
      setFormData((prev) => ({
        ...prev,
        customerName: session.user.name || '',
        customerEmail: session.user.email || '',
      }));
    }
  }, [session]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (name.startsWith('shipping.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        shippingAddress: {
          ...prev.shippingAddress,
          [field]: value,
        },
      }));
    } else if (name.startsWith('billing.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        billingAddress: {
          ...prev.billingAddress,
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsProcessing(true);

    try {
      if (!session) {
        setError('Please sign in to complete your order');
        setIsProcessing(false);
        return;
      }

      if (items.length === 0) {
        setError('Your cart is empty');
        setIsProcessing(false);
        return;
      }

      const subtotal = getTotalPrice();
      const shippingCost = formData.shippingMethod === 'express' ? 9.99 : 4.99;
      const total = subtotal + shippingCost;

      const orderData = {
        items: items.map((item) => ({
          product_id: item.product_id,
          product_name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        shipping_cost: shippingCost,
        total,
        customer_name: formData.customerName,
        customer_email: formData.customerEmail,
        customer_phone: formData.customerPhone,
        shipping_address: formData.shippingAddress,
        billing_address: formData.sameAsShipping
          ? formData.shippingAddress
          : formData.billingAddress,
        shipping_method: formData.shippingMethod,
        payment_method: formData.paymentMethod,
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const { order } = await response.json();
        clearCart();
        router.push(`/orders/${order.id}/confirmation`);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to process order');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Please sign in to complete your order.
            </p>
            <Link href="/login">
              <Button className="w-full">Sign In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card className="max-w-2xl mx-auto text-center">
            <CardContent className="py-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Your cart is empty
              </h2>
              <p className="text-slate-600 mb-6">
                Add some items to your cart before checking out.
              </p>
              <Link href="/products">
                <Button size="lg">Browse Products</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shippingCost = formData.shippingMethod === 'express' ? 9.99 : 4.99;
  const total = subtotal + shippingCost;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {error && (
                <div className="p-4 rounded-md bg-red-50 border border-red-200">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Full Name *</Label>
                    <Input
                      id="customerName"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customerEmail">Email *</Label>
                      <Input
                        id="customerEmail"
                        name="customerEmail"
                        type="email"
                        value={formData.customerEmail}
                        onChange={handleInputChange}
                        required
                        disabled={isProcessing}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customerPhone">Phone Number</Label>
                      <Input
                        id="customerPhone"
                        name="customerPhone"
                        type="tel"
                        value={formData.customerPhone}
                        onChange={handleInputChange}
                        disabled={isProcessing}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="shipping.line1">Address Line 1 *</Label>
                    <Input
                      id="shipping.line1"
                      name="shipping.line1"
                      value={formData.shippingAddress.line1}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shipping.line2">Address Line 2</Label>
                    <Input
                      id="shipping.line2"
                      name="shipping.line2"
                      value={formData.shippingAddress.line2}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="shipping.city">City *</Label>
                      <Input
                        id="shipping.city"
                        name="shipping.city"
                        value={formData.shippingAddress.city}
                        onChange={handleInputChange}
                        required
                        disabled={isProcessing}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="shipping.postcode">Postcode *</Label>
                      <Input
                        id="shipping.postcode"
                        name="shipping.postcode"
                        value={formData.shippingAddress.postcode}
                        onChange={handleInputChange}
                        required
                        disabled={isProcessing}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shipping.country">Country *</Label>
                    <select
                      id="shipping.country"
                      name="shipping.country"
                      value={formData.shippingAddress.country}
                      onChange={handleInputChange}
                      required
                      disabled={isProcessing}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Ireland">Ireland</option>
                    </select>
                  </div>
                </CardContent>
              </Card>

              {/* Billing Address */}
              <Card>
                <CardHeader>
                  <CardTitle>Billing Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <input
                      id="sameAsShipping"
                      name="sameAsShipping"
                      type="checkbox"
                      checked={formData.sameAsShipping}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
                    />
                    <Label htmlFor="sameAsShipping" className="font-normal">
                      Same as shipping address
                    </Label>
                  </div>

                  {!formData.sameAsShipping && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="billing.line1">Address Line 1 *</Label>
                        <Input
                          id="billing.line1"
                          name="billing.line1"
                          value={formData.billingAddress.line1}
                          onChange={handleInputChange}
                          required={!formData.sameAsShipping}
                          disabled={isProcessing}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="billing.line2">Address Line 2</Label>
                        <Input
                          id="billing.line2"
                          name="billing.line2"
                          value={formData.billingAddress.line2}
                          onChange={handleInputChange}
                          disabled={isProcessing}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="billing.city">City *</Label>
                          <Input
                            id="billing.city"
                            name="billing.city"
                            value={formData.billingAddress.city}
                            onChange={handleInputChange}
                            required={!formData.sameAsShipping}
                            disabled={isProcessing}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="billing.postcode">Postcode *</Label>
                          <Input
                            id="billing.postcode"
                            name="billing.postcode"
                            value={formData.billingAddress.postcode}
                            onChange={handleInputChange}
                            required={!formData.sameAsShipping}
                            disabled={isProcessing}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="billing.country">Country *</Label>
                        <select
                          id="billing.country"
                          name="billing.country"
                          value={formData.billingAddress.country}
                          onChange={handleInputChange}
                          required={!formData.sameAsShipping}
                          disabled={isProcessing}
                          className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Ireland">Ireland</option>
                        </select>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Shipping Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Method</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      id="standard"
                      name="shippingMethod"
                      type="radio"
                      value="standard"
                      checked={formData.shippingMethod === 'standard'}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="standard" className="font-normal flex-grow">
                      <span className="font-medium">Standard Delivery</span> - 3-5 business days
                    </Label>
                    <span className="font-medium">£4.99</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      id="express"
                      name="shippingMethod"
                      type="radio"
                      value="express"
                      checked={formData.shippingMethod === 'express'}
                      onChange={handleInputChange}
                      disabled={isProcessing}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="express" className="font-normal flex-grow">
                      <span className="font-medium">Express Delivery</span> - 1-2 business days
                    </Label>
                    <span className="font-medium">£9.99</span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-sm text-blue-800">
                      <strong>Demo Mode:</strong> This is a mock checkout. No real payment will be processed.
                      Your order will be placed immediately when you click "Place Order".
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Cart Items */}
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-3 pb-3 border-b border-slate-200">
                          <div className="w-16 h-16 bg-slate-200 rounded flex-shrink-0">
                            {item.image_url && (
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className="w-full h-full object-cover rounded"
                              />
                            )}
                          </div>
                          <div className="flex-grow min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-sm text-slate-600">
                              Qty: {item.quantity} × £{item.price.toFixed(2)}
                            </p>
                          </div>
                          <div className="text-sm font-medium text-slate-900">
                            £{(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pricing */}
                    <div className="space-y-2 pt-2">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span>£{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Shipping</span>
                        <span>£{shippingCost.toFixed(2)}</span>
                      </div>
                      <div className="border-t border-slate-200 pt-2 flex justify-between text-lg font-bold text-slate-900">
                        <span>Total</span>
                        <span>£{total.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Processing...' : 'Place Order'}
                    </Button>

                    <Link href="/cart">
                      <Button variant="outline" className="w-full" size="lg">
                        Back to Cart
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
