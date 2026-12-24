import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import paymentRoutes from './routes/payment.js';
import { sql } from './utils/db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/payment', paymentRoutes);

async function initDb() {
    try {
        await sql`
        CREATE TABLE IF NOT EXISTS payments (
            order_id VARCHAR(255) PRIMARY KEY,
            user_id INTEGER NOT NULL,
            payment_id VARCHAR(255),
            amount INTEGER NOT NULL,
            days INTEGER NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            paid_at TIMESTAMPTZ
        );
        `;
        console.log("Payment service database table created/checked successfully");
    } catch (error) {
        console.log("Error initializing Database", error);
        process.exit(1);
    }
}

initDb().then(() => {
    app.listen(process.env.PORT, () => {
        console.log(`Payment service running on http://localhost:${process.env.PORT}`);
    });
});
