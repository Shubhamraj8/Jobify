import { createHmac, timingSafeEqual } from "crypto";
import ErrorHandler from "./errorHandler.js";

export interface Order {
    id: string;
    status: "created" | "attempted" | "paid";
}

const razorpay = async (path: string, body?: object) => {
    const { Razorpay_Key, Razorpay_Secret } = process.env;
    if (!Razorpay_Key || !Razorpay_Secret) {
        throw new ErrorHandler(503, "Payments are not available right now");
    }

    const response = await fetch(`https://api.razorpay.com/v1${path}`, {
        method: body ? "POST" : "GET",
        headers: {
            Authorization: `Basic ${Buffer.from(`${Razorpay_Key}:${Razorpay_Secret}`).toString("base64")}`,
            "Content-Type": "application/json",
        },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
    }).catch((error) => {
        console.log("Razorpay request failed", error);
        throw new ErrorHandler(502, "Could not reach the payment provider. Please try again");
    });

    const data = await response.json().catch(() => null);
    return { status: response.status, data };
};

export const createOrder = async (amount: number, currency: string, userId: number): Promise<Order> => {
    const { status, data } = await razorpay("/orders", { amount, currency, notes: { user_id: String(userId) } });
    if (status !== 200) {
        console.log("Razorpay rejected the order", status, data);
        throw new ErrorHandler(502, "Could not start the payment. Please try again");
    }
    return data;
};

// null when Razorpay doesn't know the order, for example after switching from test to live keys
export const findOrder = async (orderId: string): Promise<Order | null> => {
    const { status, data } = await razorpay(`/orders/${orderId}`);
    if (status === 200) return data;
    if (status === 400 || status === 404) return null;
    console.log("Razorpay order lookup failed", status, data);
    throw new ErrorHandler(502, "Could not check your last payment. Please try again");
};

export const isValidSignature = (orderId: string, paymentId: string, signature: string) => {
    if (!process.env.Razorpay_Secret) {
        throw new ErrorHandler(503, "Payments are not available right now");
    }
    const expected = createHmac("sha256", process.env.Razorpay_Secret).update(`${orderId}|${paymentId}`).digest();
    const received = Buffer.from(signature, "hex");
    return received.length === expected.length && timingSafeEqual(received, expected);
};
