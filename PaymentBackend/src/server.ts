import express from 'express';
import cors from 'cors';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID as string,
    key_secret: process.env.RAZORPAY_KEY_SECRET as string
});

// Route 1: Order banao
app.post('/create-order', async (req, res) => {
    try {
        const { amount } = req.body;

        const options = {
            amount: amount * 100,
            currency: 'INR',
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);
        res.status(200).json(order);

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

// Route 2: Payment verify karo
app.post('/verify-payment', (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const generatedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
            .update(razorpay_order_id + '|' + razorpay_payment_id)
            .digest('hex');

        const isValid = crypto.timingSafeEqual(
            Buffer.from(generatedSignature),
            Buffer.from(razorpay_signature)
        );

        if (isValid) {
            res.status(200).json({ verified: true, message: 'Payment verified successfully' });
        } else {
            res.status(400).json({ verified: false, message: 'Invalid signature' });
        }

    } catch (error: any) {
        res.status(500).json({ verified: false, message: error.message });
    }
});

// Route 3: Frontend ko public key dena (secret nahi)
app.get('/get-key', (req, res) => {
    res.status(200).json({ key: process.env.RAZORPAY_KEY_ID });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});