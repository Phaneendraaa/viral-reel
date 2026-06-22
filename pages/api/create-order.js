export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // Return a mock Razorpay order ID for frontend integration testing
  res.status(200).json({
    id: "order_" + Math.random().toString(36).substring(2, 15),
    amount: 9900,
    currency: "INR"
  });
}
