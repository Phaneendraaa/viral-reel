export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, email } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !email) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  // Return verification success and a mock download link
  res.status(200).json({
    verified: true,
    downloadUrl: "https://example.com/download-viral-reels-pack.zip"
  });
}
