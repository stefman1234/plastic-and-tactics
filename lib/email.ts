import sgMail from '@sendgrid/mail';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@plasticandtactics.com';
const FROM_NAME = 'Plastic and Tactics';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: EmailOptions) {
  if (!process.env.SENDGRID_API_KEY) {
    console.warn('SendGrid API key not configured. Email not sent:', { to, subject });
    return { success: false, error: 'SendGrid not configured' };
  }

  try {
    await sgMail.send({
      to,
      from: {
        email: FROM_EMAIL,
        name: FROM_NAME,
      },
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML for text version
    });

    console.log('Email sent successfully to:', to);
    return { success: true };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}

// Order confirmation email
export async function sendOrderConfirmationEmail(order: any) {
  const orderDate = new Date(order.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const itemsHtml = order.items
    ?.map(
      (item: any) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0;">
            ${item.product_name}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">
            ${item.quantity}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right;">
            £${parseFloat(item.price).toFixed(2)}
          </td>
        </tr>
      `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Confirmation</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 0; background-color: #f8fafc;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <!-- Header -->
        <div style="background-color: #1e293b; color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">Plastic and Tactics</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Order Confirmation</p>
        </div>

        <!-- Content -->
        <div style="background-color: white; padding: 30px 20px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <p>Hi ${order.customer_name || 'there'},</p>

          <p>Thank you for your order! We've received your payment and are preparing your items for ${order.shipping_method?.includes('Collection') ? 'collection' : 'delivery'}.</p>

          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; font-weight: 600;">Order Details</p>
            <p style="margin: 5px 0;"><strong>Order Number:</strong> #${order.id.slice(0, 8).toUpperCase()}</p>
            <p style="margin: 5px 0;"><strong>Date:</strong> ${orderDate}</p>
            <p style="margin: 5px 0;"><strong>Status:</strong> ${order.status}</p>
          </div>

          <h3 style="margin-top: 30px; margin-bottom: 15px;">Order Items</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f8fafc;">
                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Item</th>
                <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e2e8f0;">Qty</th>
                <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e2e8f0;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div style="margin-top: 20px; text-align: right;">
            <p style="margin: 5px 0;"><strong>Subtotal:</strong> £${parseFloat(order.subtotal).toFixed(2)}</p>
            ${order.shipping_cost > 0 ? `<p style="margin: 5px 0;"><strong>Shipping:</strong> £${parseFloat(order.shipping_cost).toFixed(2)}</p>` : ''}
            ${order.discount_amount > 0 ? `<p style="margin: 5px 0; color: #16a34a;"><strong>Discount:</strong> -£${parseFloat(order.discount_amount).toFixed(2)}</p>` : ''}
            <p style="margin: 15px 0 0 0; font-size: 18px; font-weight: 700;">Total: £${parseFloat(order.total).toFixed(2)}</p>
          </div>

          ${
            order.shipping_address
              ? `
          <h3 style="margin-top: 30px; margin-bottom: 15px;">Shipping Address</h3>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px;">
            <p style="margin: 5px 0;">${order.shipping_address.street}</p>
            ${order.shipping_address.street2 ? `<p style="margin: 5px 0;">${order.shipping_address.street2}</p>` : ''}
            <p style="margin: 5px 0;">${order.shipping_address.city}, ${order.shipping_address.postcode}</p>
            <p style="margin: 5px 0;">${order.shipping_address.country}</p>
          </div>
          `
              : ''
          }

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0;">Need help? Reply to this email or visit our store.</p>
            <p style="margin: 10px 0 0 0; font-size: 14px; color: #64748b;">Thank you for shopping with Plastic and Tactics!</p>
          </div>
        </div>

        <!-- Footer -->
        <div style="text-align: center; padding: 20px; color: #64748b; font-size: 12px;">
          <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Plastic and Tactics. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: order.customer_email,
    subject: `Order Confirmation - #${order.id.slice(0, 8).toUpperCase()}`,
    html,
  });
}

// Booking confirmation email
export async function sendBookingConfirmationEmail(booking: any) {
  const bookingDate = new Date(booking.date + 'T00:00:00').toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Booking Confirmation</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 0; background-color: #f8fafc;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <!-- Header -->
        <div style="background-color: #1e293b; color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">Plastic and Tactics</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Table Booking Confirmation</p>
        </div>

        <!-- Content -->
        <div style="background-color: white; padding: 30px 20px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <p>Hi ${booking.user?.name || 'there'},</p>

          <p>Your gaming table has been successfully booked! We look forward to seeing you.</p>

          <div style="background-color: #f1f5f9; padding: 20px; border-radius: 6px; margin: 20px 0;">
            <h3 style="margin: 0 0 15px 0; color: #1e293b;">Booking Details</h3>
            <p style="margin: 8px 0;"><strong>Table:</strong> ${booking.table?.name}</p>
            <p style="margin: 8px 0;"><strong>Date:</strong> ${bookingDate}</p>
            <p style="margin: 8px 0;"><strong>Time:</strong> ${booking.time_slot}</p>
            <p style="margin: 8px 0;"><strong>Game Type:</strong> ${booking.game_type || 'Not specified'}</p>
            <p style="margin: 8px 0;"><strong>Players:</strong> ${booking.player_count}</p>
            ${booking.notes ? `<p style="margin: 15px 0 0 0;"><strong>Notes:</strong><br>${booking.notes}</p>` : ''}
          </div>

          <div style="background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0; color: #1e40af;"><strong>📍 Location:</strong> Plastic and Tactics Gaming Store</p>
            <p style="margin: 10px 0 0 0; font-size: 14px; color: #1e40af;">Please arrive 5-10 minutes before your booking time.</p>
          </div>

          <h3 style="margin-top: 25px; margin-bottom: 10px;">What to Bring</h3>
          <ul style="color: #475569; line-height: 1.8;">
            <li>Your miniatures and gaming materials</li>
            <li>Dice, rulers, and other accessories</li>
            <li>Rulebooks or army lists if needed</li>
          </ul>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0;">Need to change or cancel your booking? Contact us or manage it in your account.</p>
            <p style="margin: 10px 0 0 0; font-size: 14px; color: #64748b;">See you soon!</p>
          </div>
        </div>

        <!-- Footer -->
        <div style="text-align: center; padding: 20px; color: #64748b; font-size: 12px;">
          <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Plastic and Tactics. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: booking.user?.email,
    subject: `Table Booking Confirmed - ${bookingDate}`,
    html,
  });
}

// Welcome email for new users
export async function sendWelcomeEmail(user: any) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Plastic and Tactics</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 0; background-color: #f8fafc;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <!-- Header -->
        <div style="background-color: #1e293b; color: white; padding: 40px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">Welcome to Plastic and Tactics!</h1>
          <p style="margin: 15px 0 0 0; font-size: 16px; opacity: 0.9;">Your Warhammer gaming destination</p>
        </div>

        <!-- Content -->
        <div style="background-color: white; padding: 30px 20px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <p style="font-size: 16px;">Hi ${user.name || 'there'},</p>

          <p>Thank you for joining Plastic and Tactics! We're excited to have you as part of our gaming community.</p>

          <h3 style="margin-top: 25px; margin-bottom: 15px; color: #1e293b;">What you can do:</h3>
          <ul style="color: #475569; line-height: 2;">
            <li><strong>Browse Products</strong> - Explore our range of Warhammer miniatures, paints, and accessories</li>
            <li><strong>Book Gaming Tables</strong> - Reserve a table for your battles and campaigns</li>
            <li><strong>Track Orders</strong> - View your order history and track deliveries</li>
            <li><strong>Stay Updated</strong> - Get the latest news and announcements</li>
          </ul>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXTAUTH_URL || 'https://plasticandtactics.com'}/products" style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600;">Browse Products</a>
          </div>

          <div style="background-color: #f8fafc; padding: 20px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #475569;">💡 <strong>Tip:</strong> Complete your profile to get personalized recommendations and exclusive offers!</p>
          </div>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0;">Questions? We're here to help! Reply to this email anytime.</p>
            <p style="margin: 15px 0 0 0; font-size: 14px; color: #64748b;">Happy gaming!</p>
          </div>
        </div>

        <!-- Footer -->
        <div style="text-align: center; padding: 20px; color: #64748b; font-size: 12px;">
          <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Plastic and Tactics. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: user.email,
    subject: 'Welcome to Plastic and Tactics!',
    html,
  });
}

// Order status update email
export async function sendOrderStatusEmail(order: any, newStatus: string) {
  const statusMessages: Record<string, { title: string; message: string }> = {
    processing: {
      title: 'Your order is being processed',
      message: "We're preparing your items and getting everything ready for shipment or collection.",
    },
    packed: {
      title: 'Your order has been packed',
      message: 'Your items are securely packed and ready for dispatch or collection.',
    },
    shipped: {
      title: 'Your order has been shipped',
      message: 'Your order is on its way! You should receive it within the estimated delivery time.',
    },
    ready_for_collection: {
      title: 'Your order is ready for collection',
      message: 'Your order is packed and ready to collect from our store during opening hours.',
    },
    delivered: {
      title: 'Your order has been delivered',
      message: 'Your order has been successfully delivered. We hope you enjoy your purchase!',
    },
    collected: {
      title: 'Your order has been collected',
      message: 'Thank you for collecting your order. We hope you enjoy your purchase!',
    },
  };

  const statusInfo = statusMessages[newStatus];
  if (!statusInfo) return { success: false, error: 'Unknown status' };

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Status Update</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 0; background-color: #f8fafc;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <!-- Header -->
        <div style="background-color: #1e293b; color: white; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">Order Update</h1>
        </div>

        <!-- Content -->
        <div style="background-color: white; padding: 30px 20px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <p>Hi ${order.customer_name || 'there'},</p>

          <div style="background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 20px; border-radius: 4px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #1e40af;">${statusInfo.title}</h3>
            <p style="margin: 0; color: #1e40af;">${statusInfo.message}</p>
          </div>

          <p style="margin: 20px 0; color: #64748b;">Order #${order.id.slice(0, 8).toUpperCase()}</p>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0;">Questions about your order? Contact us anytime.</p>
          </div>
        </div>

        <!-- Footer -->
        <div style="text-align: center; padding: 20px; color: #64748b; font-size: 12px;">
          <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Plastic and Tactics. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: order.customer_email,
    subject: `Order Update - ${statusInfo.title}`,
    html,
  });
}
