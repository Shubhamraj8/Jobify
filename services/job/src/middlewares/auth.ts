import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { sql } from "../utils/db.js";

interface User {
    user_id: number;
    name: string;
    email: string;
    role: "jobseeker" | "recruiter";
}

export interface AuthenticatedRequest extends Request {
    user?: User;
}

export const isAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                message: "Authorization header missing or invalid"
            });
            return;
        }
        const token = authHeader.split(" ")[1];
        const decodedPayload = jwt.verify(
            token, process.env.JWT_SEC as string
        ) as JwtPayload;

        if (!decodedPayload || !decodedPayload.id) {
            res.status(401).json({
                message: "Invalid token payload"
            });
            return;
        }
        const users = await sql`
        SELECT user_id, name, email, user_role AS role
        FROM users WHERE user_id = ${decodedPayload.id}
        `;

        if (users.length === 0) {
            res.status(401).json({
                message: "User associated with this token no longer exists"
            });
            return;
        }
        req.user = users[0] as User;

        next();

    } catch (error) {
        console.log("Authentication failed", error);
        res.status(401).json({
            message: "Authentication failed. Please login again",
        });
    }
}

export const isRecruiter = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (req.user?.role !== "recruiter") {
        res.status(403).json({
            message: "Forbidden: Only recruiters can access this"
        });
        return;
    }
    next();
}
