import { useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import styles from './index.module.css';

// Dynamic script loader for Razorpay Checkout
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Client-side email validation helper
  const validateEmail = (input) => {
    const trimmed = input.trim();
    if (!trimmed) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError(null);

    const trimmedEmail = email.trim();
    if (!validateEmail(trimmedEmail)) {
      setError("Enter a valid email so we know where to send your link.");
      return;
    }

    setLoading(true);

    try {
      // 1. Create Razorpay order on backend
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      if (!orderResponse.ok) {
        throw new Error("Could not initialize your order. Please check your internet connection.");
      }

      const orderData = await orderResponse.json();

      // 2. Load Razorpay script dynamically
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error("Failed to connect to the payment gateway. Please check your network connection.");
      }

      // 3. Configure and open Razorpay modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_dummykey',
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Viral Content Collection',
        description: '2,000+ Long-form HD Videos',
        order_id: orderData.id,
        prefill: {
          email: trimmedEmail,
        },
        theme: {
          color: '#C69E45', // Gold theme color for payment modal to match the dark theme
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
        handler: async function (response) {
          try {
            setLoading(true);
            
            // 4. Verify payment on backend
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                email: trimmedEmail,
              }),
            });

            if (!verifyResponse.ok) {
              const errData = await verifyResponse.json().catch(() => ({}));
              throw new Error(errData.error || "Verification failed. If you were charged, your download link will still be sent to your email shortly.");
            }

            const verifyData = await verifyResponse.json();
            if (verifyData.verified && verifyData.downloadUrl) {
              window.location.href = verifyData.downloadUrl;
            } else {
              throw new Error("Payment verification failed. No access was granted — try again.");
            }
          } catch (err) {
            setError(err.message || "Verification failed. If you were charged, your download link will still be sent to your email shortly.");
            setLoading(false);
          }
        },
      };

      const rzpInstance = new window.Razorpay(options);

      rzpInstance.on('payment.failed', function () {
        setError("Payment didn't go through. No charge was made — try again.");
        setLoading(false);
      });

      rzpInstance.open();
    } catch (err) {
      setError(err.message || "Payment didn't go through. No charge was made — try again.");
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Viral Content Collection — Checkout</title>
        <meta name="description" content="Get instant access to 2,000+ long-form HD videos and an archive of 20,000+ clips. Create viral Reels, Shorts, and TikToks today." />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.pageContainer}>
        {/* Centered Logo and Main Page Header */}
        <header className={styles.header}>
          {/* Small Antique Brass Seal */}
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.seal} aria-hidden="true">
            <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 2" />
            <path d="M15 15H25V27L20 23L15 27V15Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="20" cy="19" r="2" fill="currentColor" />
          </svg>

          <h1 className={styles.title}>Viral Content Collection</h1>
          <p className={styles.subtitle}>2,000+ long-form videos. HD. Yours in seconds after payment.</p>
        </header>

        {/* Flat Layout Grid (Controlled by CSS Media Queries for Desktop Sidebar & Mobile Stack) */}
        <div className={styles.layoutGrid}>
          
          {/* 1. Hero Image Showcase Frame */}
          <section className={styles.heroFrame} aria-label="Product Showcase Banner">
            <div className={styles.heroImageWrapper}>
              <Image 
                src="/cover.jpg" 
                alt="Viral Content Collection cover showcasing luxury gold and black themed design with antique books holding video elements" 
                className={styles.heroImage} 
                width={500}
                height={500}
                priority
              />
            </div>
          </section>

          {/* 2. Detailed Copy Description Container */}
          <div className={styles.descriptionContainer}>
            {/* Section 1: Intro */}
            <section className={styles.section}>
              <h3 className={styles.sectionHeadline}>
                <span className={styles.emojiIndicator} aria-hidden="true">🚀</span>
                <span>Grow Faster with Ready-Made Viral Content</span>
              </h3>
              <p className={styles.paragraph}>
                Stop struggling for video ideas. This pack gives you 2000+ high-performing,
                trend-tested videos that are proven to get views, shares, and engagement
                across Instagram Reels, YouTube Shorts, and TikTok.
              </p>
            </section>

            {/* Section 2: What's Included list */}
            <section className={styles.section}>
              <h3 className={styles.sectionHeadline}>What&apos;s Included:</h3>
              <ul className={styles.featureList}>
                <li className={styles.featureItem}>
                  <span className={styles.emojiIndicator} aria-hidden="true">✅</span>
                  <span>2000+ HD video clips (vertical, 1080x1920)</span>
                </li>
                <li className={styles.featureItem}>
                  <span className={styles.emojiIndicator} aria-hidden="true">✅</span>
                  <span>Niche: 2d cartoon / 3d animation / health / ai / car crash / ASMR.</span>
                </li>
                <li className={styles.featureItem}>
                  <span className={styles.emojiIndicator} aria-hidden="true">✅</span>
                  <span>Copyright-safe / royalty-free for personal &amp; commercial use</span>
                </li>
                <li className={styles.featureItem}>
                  <span className={styles.emojiIndicator} aria-hidden="true">✅</span>
                  <span>Instant digital download after purchase</span>
                </li>
                <li className={styles.featureItem}>
                  <span className={styles.emojiIndicator} aria-hidden="true">✅</span>
                  <span>Perfect for faceless content creators, agencies, and social media managers</span>
                </li>
              </ul>
            </section>

            {/* Section 3: Why Buy This */}
            <section className={styles.section}>
              <h3 className={styles.sectionHeadline}>Why Buy This?</h3>
              <p className={styles.paragraph}>
                Save 10+ hours of content hunting every week. Just download, post, and
                grow your following — no editing skills needed.
              </p>
            </section>

            {/* Section 4: Format and Delivery Meta Info */}
            <div className={styles.metaInfo}>
              <div>
                <span className={styles.emojiIndicator} aria-hidden="true">📦</span>
                <strong> Format:</strong> MP4 | <span className={styles.emojiIndicator} aria-hidden="true">📱</span>
                <strong> Optimized for:</strong> mobile-first platforms
              </div>
              <div>
                <span className={styles.emojiIndicator} aria-hidden="true">⚡</span>
                <strong> Delivery:</strong> Delivered instantly via download link after payment
              </div>
            </div>

            {/* Section 5: Limited Bundle Promo */}
            <p className={styles.promoText}>
              Limited bundle — grab it now before the price goes up!
            </p>
          </div>

          {/* 3. Sticky Checkout Panel & Trust elements */}
          <div className={styles.priceCardWrapper}>
            {/* Signature Bookmark Ribbon */}
            <div className={styles.ribbon}>
              <svg width="26" height="66" viewBox="0 0 26 66" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.bookmarkRibbon} aria-hidden="true">
                <path d="M0 0H26V56L13 46L0 56V0Z" fill="url(#ribbon-grad)" />
                <line x1="13" y1="0" x2="13" y2="46" stroke="rgba(255,255,255,0.18)" strokeWidth="1"/>
                <defs>
                  <linearGradient id="ribbon-grad" x1="0" y1="0" x2="26" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C9A34D" />
                    <stop offset="30%" stopColor="#D9B75F" />
                    <stop offset="70%" stopColor="#B8923E" />
                    <stop offset="100%" stopColor="#9C7728" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Checkout Card Panel */}
            <div id="price-panel-card" className={styles.pricePanelCard}>
              <div className={styles.priceHeader}>
                <span className={styles.priceLabel}>One-time price</span>
                <span className={styles.price}>₹99</span>
              </div>

              <form onSubmit={handleCheckout} className={styles.form} noValidate>
                <div className={styles.inputGroup}>
                  <input
                    id="email-field"
                    type="email"
                    placeholder="Email — your download link goes here"
                    className={styles.emailInput}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    aria-label="Email address for download link"
                    required
                  />
                </div>

                {error && (
                  <div className={styles.errorText} role="alert">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={styles.errorIcon} aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                <button 
                  id="checkout-button"
                  type="submit" 
                  className={styles.buyButton} 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className={styles.spinner} aria-hidden="true" />
                      <span>Processing…</span>
                    </>
                  ) : (
                    <span>Buy</span>
                  )}
                </button>
              </form>
            </div>

            {/* Reassuring Payment Security badge (sits beneath the card) */}
            <footer className={styles.trustRow}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.trustIcon} aria-hidden="true">
                <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M5 7V4.5C5 2.84 6.34 1.5 8 1.5C9.66 1.5 11 2.84 11 4.5V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>Secured by Razorpay · Link sent immediately after payment</span>
            </footer>
          </div>

        </div>
      </main>
    </>
  );
}
