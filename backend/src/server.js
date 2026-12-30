import express from 'express';
import dotenv from 'dotenv';
import dotenvExpand from 'dotenv-expand';
import {connectDB} from "./libs/index.js";
import {authRoute, userRoute} from "./routes/index.js";
import cookieParser from "cookie-parser";
import {protectRoute} from "./middlewares/index.js";
import cors from "cors";

const config = dotenv.config();
dotenvExpand.expand(config);

const app = express();
const PORT = process.env.PORT || 5001;

// middlewares
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: process.env.PORT, credentials: true }));

// public routes
app.use('/api/auth', authRoute);

// private routes
app.use(protectRoute)
app.use('/api/users', userRoute);

// connect database
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port: ${PORT}`);
    })
})