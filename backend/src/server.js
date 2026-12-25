import express from 'express';
import dotenv from 'dotenv';
import dotenvExpand from 'dotenv-expand';
import {connectDB} from "./libs/index.js";

const config = dotenv.config();
dotenvExpand.expand(config);

const app = express();
const PORT = process.env.PORT || 5001;

// middlewares
app.use(express.json());

// connect database
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port: ${PORT}`);
    })
})