import Razorpay from 'razorpay'

export const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export const PLANS = {
  monthly: {
    amount:   499,   // ₹4.99 in paise  — adjust as needed
    currency: 'INR',
    period:   'monthly' as const,
    interval: 1,
    label:    'Monthly',
  },
  yearly: {
    amount:   4999,  // ₹49.99 in paise
    currency: 'INR',
    period:   'yearly' as const,
    interval: 1,
    label:    'Annual',
  },
}