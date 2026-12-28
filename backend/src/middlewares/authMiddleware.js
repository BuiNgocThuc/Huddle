import jwt from 'jsonwebtoken';
import {User} from '../models/index.js';

export const protectRoute = (req, res, next) => {
    try {
        // lấy token từ header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                message: 'No token provided',
            });
        }

        // xác minh token hợp lệ

        jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, decoded) => {
            if (err) {
                console.error(err);
                return res.status(401).json({ message: 'Invalid or expired access token' });
            }
            // tìm user
            const user = await User.findById(decoded.userId)

            if(!user) {
                return res.status(404).json({
                    message: 'User not found',
                })
            }
            // trả user vào trong req
            req.user = user;
            next();
        });
    } catch (e) {
        console.error("Error while authenticating user", e);
        return res.status(500).json({
            message: "Internal Server Error",
        })
    }
}
