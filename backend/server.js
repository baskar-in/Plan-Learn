import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cookieParser from "cookie-parser";
import cors from 'cors';
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import connectDB from "./config/db.js";
import { corsOptions } from "./config/cors.js";
import userRoutes from './routes/userRoutes.js';
import studyPlanRoutes from './routes/studyPlanRoutes.js';

const port = process.env.PORT || 5000;

const app = express();

// CORS must run first so every response, including preflights and errors, carries the headers.
app.use(cors(corsOptions));
// Answer every preflight right away (allowed origins get the CORS headers above; others get none).
app.options('*', cors(corsOptions), (req, res) => res.sendStatus(204));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.get("/", (req, res) => res.send("Server is running..."));

// Make sure the database is connected before any API route runs.
app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        res.status(503);
        next(new Error("Service temporarily unavailable: could not connect to the database. Please try again."));
    }
});

app.use('/api/user', userRoutes);
app.use('/api/study-plan', studyPlanRoutes)

app.use(notFound);
app.use(errorHandler);

// Warm up the connection early; failures are retried on the next request.
connectDB().catch(() => {});

// On Vercel the exported app is used as the request handler; locally we listen on a port.
if (!process.env.VERCEL) {
    app.listen(port, () => console.log(`Server is running on port ${port}`));
}

export default app;
