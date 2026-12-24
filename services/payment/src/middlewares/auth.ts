import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { sql } from "../utils/db.js";

interface User {
    user_id: number;
    name: string;
    email: string;
    phone_number: string;
    role: "jobseeker" | "recruiter";
    subscription: string | null;
}

export interface AuthenticatedRequest extends Request {
    user?: User;
}

export const isJobSeeker = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Authorization header missing or invalid"
            });
            return;
        }
        const decodedPayload = jwt.verify(
            authHeader.split(" ")[1], process.env.JWT_SEC as string
        ) as JwtPayload;

        if (!decodedPayload || !decodedPayload.id) {
            res.status(401).json({
                message: "Invalid token payload"
            });
            return;
        }
        const [user] = await sql`
        SELECT user_id, name, email, phone_number, user_role AS role, subscription
        FROM users WHERE user_id = ${decodedPayload.id}
        `;

        if (!user) {
            res.status(401).json({
                message: "User associated with this token no longer exists"
            });
            return;
        }
        if (user.role !== "jobseeker") {
            res.status(403).json({
                message: "Forbidden: Only job seekers can subscribe"
            });
            return;
        }
        req.user = user as User;

        next();

    } catch (error) {
        console.log("Authentication failed", error);
        res.status(401).json({
            message: "Authentication failed. Please login again",
        });
    }
}
