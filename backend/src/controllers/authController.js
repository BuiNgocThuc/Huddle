import bcrypt from 'bcrypt'
import crypto from "crypto";
import {User, Session} from "../models/index.js";
import jwt from 'jsonwebtoken'

// Dùng chung tùy chọn khi đặt cookie lúc đăng nhập và xóa cookie lúc đăng xuất.
const refreshCookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
};

// Đăng ký: kiểm tra đầu vào, kiểm tra trùng, băm mật khẩu rồi lưu tài khoản.
export const register = async (req, res) => {
    try {
        const {data, error} = validateRegisterInput(req.body);

        if (error) {
            return res.status(400).json({message: error});
        }

        const {username, password, email, displayName} = data;

        // Kiểm tra trước để báo trùng sớm. Unique index vẫn kiểm tra khi ghi.
        const duplicatedUsername = await User.exists({username});
        if (duplicatedUsername) {
            return res.status(409).json({
                message: "User with this username already exists",
            })
        }

        const duplicatedEmail = await User.exists({email});
        if (duplicatedEmail) {
            return res.status(409).json({
                message: "User with this email already exists",
            })
        }

        // Chỉ lưu bản băm của mật khẩu vào MongoDB.
        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            username,
            hashedPassword,
            email,
            displayName
        })

        return res.sendStatus(204)
    } catch (e) {
        // Hai request đồng thời có thể cùng vượt qua bước kiểm tra trước khi ghi.
        if (e?.code === 11000) {
            const field = ['username', 'email'].find((key) => e.keyPattern?.[key]);

            if (field) {
                return res.status(409).json({
                    message: `User with this ${field} already exists`,
                });
            }
        }

        console.error("Error when sign up: ", e)
        return res.status(500).json({
            message: "Internal Server Error",
        })
    }
}

// Đăng nhập: xác minh thông tin, tạo phiên và cấp hai loại token.
export const login = async (req, res) => {
    try {
        const {data, error} = validateLoginInput(req.body);

        if (error) {
            return res.status(400).json({
                message: error,
            })
        }

        const {username, password} = data;

        const user = await User.findOne({username});

        if (!user) {
            return res
                .status(401)
                .json({
                    message: "Username or password incorrect",
                })
        }

        // So mật khẩu người dùng nhập với bản băm đã lưu.
        const passwordCorrect = await bcrypt.compare(password, user.hashedPassword);

        if (!passwordCorrect) {
            return res
                .status(401)
                .json({
                    message: "Username or password incorrect",
                })
        }

        // Trả access token trong JSON. Gửi refresh token qua cookie HttpOnly.
        const accessToken = generateToken(user._id);

        const refreshToken = crypto.randomBytes(64).toString("hex");

        const refreshTtlMs = Number(process.env.REFRESH_TOKEN_TTL);

        if (!Number.isSafeInteger(refreshTtlMs) || refreshTtlMs <= 0) {
            console.error('REFRESH_TOKEN_TTL must be a positive integer in milliseconds');
            return res.status(500).json({
                message: "Internal Server Error",
            })
        }

        // Dùng cùng TTL cho thời hạn phiên trong MongoDB và thời hạn cookie.
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + refreshTtlMs)
        })

        res.cookie("refreshToken", refreshToken, {
            ...refreshCookieOptions,
            maxAge: refreshTtlMs,
        })

        return res
            .status(200)
            .json(
                {
                    message: `User ${user.displayName} have logged in!`, accessToken
                }
            )
    } catch (e) {
        console.error("Error when sign in: ", e)
        return res.status(500).json({
            message: "Internal Server Error",
        })
    }
}

// Đăng xuất: thu hồi phiên theo refresh token rồi yêu cầu trình duyệt xóa cookie.
export const logout = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if(token) {
           await Session.deleteOne({ refreshToken: token });
        }

        res.clearCookie("refreshToken", refreshCookieOptions);
        return res.status(204)
    } catch (e) {
        console.error("Error when sign out: ", e)
        return res.status(500).json({
            message: "Internal Server Error",
        })
    }
}

// Làm mới access token từ phiên còn hiệu lực, dùng refresh token trong cookie.
export const refreshToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(401).json({
                message: "Refresh token do not exist",
            })
        }

        const session = await Session.findOne({ refreshToken: token });

        if(!session) {
            return res.status(403).json({
                message: "Refresh token is unavailable or outdated",
            })
        }

        // Kiểm tra hạn ngay khi xử lý request vì MongoDB có thể chưa dọn phiên hết hạn.
        if (session.expiresAt < new Date()) {
            return res.status(403).json({
                message: "Refresh token out of expiration",
            })
        }

        const accessToken = generateToken(session.userId);

        return res.status(200).json({
            accessToken
        })
    } catch (e) {
        console.error("Error when refresh token: ", e)
        return res.status(500).json({
            message: "Internal Server Error",
        })
    }
}


// Chuẩn hóa thông tin đăng ký và giữ nguyên mật khẩu trước khi băm.
function validateRegisterInput(body) {
    const {username, password, email, firstName, lastName} = body ?? {};

    const fields = [username, email, firstName, lastName, password];
    if (fields.some((value) => typeof value !== 'string' || !value.trim())) {
        return {
            error: "Username, password, email, and name are required",
        }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return { error: 'Email is invalid' };
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        return { error: 'Password must not exceed 72 UTF-8 bytes' };
    }
    return {
        data: {
            username: username.trim().toLowerCase(),
            password: password,
            email: email.trim().toLowerCase(),
            displayName: `${firstName.trim()} ${lastName.trim()}`,
        }
    }
}

function validateLoginInput(body) {
    const {username, password} = body ?? {};

    const fields = [username, password];
    if (fields.some((value) => typeof value !== 'string' || !value.trim())) {
        return {
            error: "Username and password are required",
        }
    }

    return {
        data: {
            username: username.trim().toLowerCase(),
            password: password,
        }
    }
}

// Login và refresh dùng chung cách ký access token và đặt thời hạn JWT.
function generateToken(user_id) {
    return jwt.sign(
        {userId: user_id},
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn: process.env.ACCESS_TOKEN_TTL},
    )
}

