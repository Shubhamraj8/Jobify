import { AuthenticatedRequest } from "../middlewares/auth.js";
import { sql } from "../utils/db.js";
import ErrorHandler from "../utils/errorHandler.js";
import { createOrder, findOrder, isValidSignature } from "../utils/razorpay.js";
import { TryCatch } from "../utils/TryCatch.js";

const PLAN = { amount: 11900, currency: "INR", days: 30 }; // amount is in paise

// One statement, so an order can add its days only once even if it is confirmed twice at the same time
const activate = async (orderId: string, userId: number, paymentId: string | null) => {
    const [user] = await sql`
    WITH paid AS (
        UPDATE payments SET paid_at = now(), payment_id = ${paymentId}
        WHERE order_id = ${orderId} AND user_id = ${userId} AND paid_at IS NULL
        RETURNING user_id, days
    )
    UPDATE users SET subscription = GREATEST(COALESCE(users.subscription, now()), now()) + paid.days * interval '1 day'
    FROM paid WHERE users.user_id = paid.user_id
    RETURNING users.subscription
    `;
    return user?.subscription;
};

export const getPlan = TryCatch(async (req, res) => {
    res.json(PLAN);
});

// shortcut: a payment made just before the tab closes is only picked up at the next checkout, add a Razorpay webhook after deploying
export const checkout = TryCatch(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;

    const [pending] = await sql`
    SELECT order_id FROM payments
    WHERE user_id = ${user.user_id} AND paid_at IS NULL AND amount = ${PLAN.amount} AND days = ${PLAN.days}
    ORDER BY created_at DESC LIMIT 1
    `;
    let order = pending ? await findOrder(pending.order_id) : null;

    if (order?.status === "paid") {
        const subscription = await activate(order.id, user.user_id, null);
        return res.json({
            message: "Your earlier payment went through. Your plan is active",
            subscription,
        });
    }

    if (user.subscription && new Date(user.subscription) > new Date()) {
        throw new ErrorHandler(400, "You already have an active plan");
    }

    if (!order) {
        order = await createOrder(PLAN.amount, PLAN.currency, user.user_id);
        await sql`
        INSERT INTO payments (order_id, user_id, amount, days)
        VALUES (${order.id}, ${user.user_id}, ${PLAN.amount}, ${PLAN.days})
        `;
    }

    res.status(201).json({
        key: process.env.Razorpay_Key,
        order_id: order.id,
        amount: PLAN.amount,
        currency: PLAN.currency,
        prefill: { name: user.name, email: user.email, contact: user.phone_number },
    });
});

export const verifyPayment = TryCatch(async (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {};

    if (![orderId, paymentId, signature].every((value) => typeof value === "string" && value)) {
        throw new ErrorHandler(400, "Payment details are missing");
    }
    if (!isValidSignature(orderId, paymentId, signature)) {
        throw new ErrorHandler(400, "Payment could not be verified");
    }

    let subscription = await activate(orderId, user.user_id, paymentId);
    if (!subscription) {
        // already confirmed earlier, or not this person's order
        const [payment] = await sql`
        SELECT order_id FROM payments WHERE order_id = ${orderId} AND user_id = ${user.user_id}
        `;
        if (!payment) {
            throw new ErrorHandler(404, "Payment not found");
        }
        subscription = user.subscription;
    }

    res.json({
        message: "Payment successful. Your plan is active",
        subscription,
    });
});
