import nodemailer from 'nodemailer'

const smtpConfigured = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
)

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : nodemailer.createTransport({ jsonTransport: true })

export async function sendMail({ to, subject, html }) {
  const from = process.env.SMTP_FROM || 'White Town Homestay <noreply@whitetownhomestay.com>'

  if (!smtpConfigured) {
    console.log(`[mailer] SMTP not configured — email NOT actually sent. Would send to ${to}: "${subject}"`)
    return { sent: false }
  }

  try {
    await transporter.sendMail({ from, to, subject, html })
    console.log(`[mailer] Email sent to ${to}: "${subject}"`)
    return { sent: true }
  } catch (err) {
    console.error(`[mailer] Failed to send email to ${to}:`, err.message)
    return { sent: false, error: err.message }
  }
}

export function bookingConfirmationEmail(booking, room) {
  return {
    to: booking.guest_email,
    subject: `Your booking at White Town Homestay is confirmed`,
    html: `
      <h2>Thanks for booking with us, ${booking.guest_name}!</h2>
      <p>Here are your booking details:</p>
      <ul>
        <li><strong>Room:</strong> ${room.name}</li>
        <li><strong>Check-in:</strong> ${booking.checkin_date}</li>
        <li><strong>Check-out:</strong> ${booking.checkout_date}</li>
        <li><strong>Guests:</strong> ${booking.guests_count}</li>
        <li><strong>Total amount:</strong> ₹${booking.amount_total} (payable in cash on arrival)</li>
      </ul>
      <p>We look forward to hosting you!</p>
      <p>— White Town Homestay</p>
    `,
  }
}

export function invoiceEmail(booking, room) {
  return {
    to: booking.guest_email,
    subject: `Invoice ${booking.invoiceNumberFormatted} — White Town Homestay`,
    html: `
      <h2>Payment received — thank you, ${booking.guest_name}!</h2>
      <p><strong>Invoice:</strong> ${booking.invoiceNumberFormatted}</p>
      <ul>
        <li><strong>Room:</strong> ${room.name}</li>
        <li><strong>Check-in:</strong> ${booking.checkin_date}</li>
        <li><strong>Check-out:</strong> ${booking.checkout_date}</li>
        <li><strong>Amount paid:</strong> ₹${booking.amount_total}</li>
        <li><strong>Payment method:</strong> Cash</li>
      </ul>
      <p>This email confirms your invoice is fully paid. See you soon!</p>
      <p>— White Town Homestay</p>
    `,
  }
}
