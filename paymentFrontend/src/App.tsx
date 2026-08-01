import { useState } from 'react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function App() {
  const [status, setStatus] = useState('');

  async function handleBuyNow() {
    setStatus('Creating order...');

    // Step 1: Backend se order banao
    const orderRes = await fetch('http://localhost:3001/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 500 })
    });
    const order = await orderRes.json();

    // Step 2: Public key backend se lao
    const keyRes = await fetch('http://localhost:3001/get-key');
    const { key } = await keyRes.json();

    // Step 3: Razorpay checkout options banao
    const options = {
      key: key,
      amount: order.amount,
      currency: order.currency,
      name: 'Demo Store',
      description: 'Test Product Purchase',
      order_id: order.id,
      handler: async function (response: any) {
        // Step 4: Payment ke baad, verify karne ke liye backend ko bhejo
        setStatus('Verifying payment...');

        const verifyRes = await fetch('http://localhost:3001/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          })
        });
        const result = await verifyRes.json();

        if (result.verified) {
          setStatus('✅ Payment verified successfully!');
        } else {
          setStatus('❌ Payment verification failed');
        }
      },
      theme: { color: '#4A6FA5' }
    };

    // Step 5: Razorpay popup kholo
    const razorpayInstance = new window.Razorpay(options);
    razorpayInstance.open();
    setStatus('');
  }

  return (
    <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Arial' }}>
      <h1>Demo Product - ₹500</h1>
      <button
        onClick={handleBuyNow}
        style={{
          padding: '12px 24px',
          background: '#4A6FA5',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          cursor: 'pointer'
        }}
      >
        Buy Now
      </button>
      <p>{status}</p>
    </div>
  );
}

export default App;