import userModel from "../models/user.model.js";
import bcrypt from 'bcryptjs'
import { 
    createAccessToken,
    createRefreshToken,
    readAccessToken,
    readRefreshToken,
} from '../utils/auth.utils.js'


export async function register(req, res) {

    const { email, name, password } = req.body;

    const isUserAlreadyExits = await userModel.findOne({
        email
    });

    if(isUserAlreadyExits) {
        return res.status(400).json({
            message: "User already exist with this email address",
            errors: [
                {
                    path: "email",
                    msg: "User already exist with this email address"
                }
            ]
        })
    }
    
    const user = await userModel.create({
        email,
        name,
        passwordHash: await bcrypt.hash(password, 12)
    });

       const accessToken = createAccessToken({
        userId: user._id,
        role: user.role
    })
    const refreshToken = createRefreshToken({
        userId: user._id,
        role: user.role
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true
    })


    await userModel.findByIdAndUpdate(user._id, {
        refreshToken
    })

    res.status(201).json({
        message: "User Registered Successfully",
        data: {
            user: {
                email: user.email,
                name: user.name,
                id: user._id
            },
            accessToken
        }
    })


}


export async function login(req, res) {

    const { email, password } = req.body;

    const user = await userModel.findOne({
        email
    })

    if(!user) {
        return res.status(400).json({
            message: "Invalid email or password",
            errors: [
                {
                    path: "email",
                    msg: "Invalid email or password"
                }
            ]
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if(!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password",
            errors: [
                {
                    path: "password",
                    msg: "Invalid email or password"
                }
            ]
        })
    }

    const accessToken = createAccessToken({
        userId: user._id,
        role: user.role
    })
    const refreshToken = createRefreshToken({
        userId: user._id,
        role: user.role
    })

    await userModel.findOneAndUpdate({
        email
    }, {
        refreshToken
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true
    })

    res.status(200).json({
        message: "User logged in successfully",
        data: {
            user: {
                email: user.email,
                name: user.name,
                id: user._id
            },
            accessToken
        }
    })

}


export async function refresh(req, res) {

    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken) {
        return res.status(400).json({
            message: "Refresh token not found in the request"
        })
    }

    try {

        const decoded = readRefreshToken(refreshToken);

        const { userId, role } = decoded;

        const user = await userModel.findById(userId);

        if(refreshToken !== user.refreshToken) {
            await userModel.findByIdAndUpdate(userId, {
                refreshToken: null
            })

            return res.status(401).json({
                message: "Refresh token mismatch. Please login again"
            })
        }
        const accessToken = createAccessToken({
            userId,
            role
        })
        const newRefreshToken = createRefreshToken({
            userId,
            role
        })

        await userModel.findByIdAndUpdate(userId, {
            refreshToken: newRefreshToken
        })

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true
        })

        res.status(200).json({
            message: "Access token refreshed successfully",
            data: {
                users: {
                    email: user.email,
                    name: user.name,
                    id: user._id
                },
                accessToken
            }
        })
    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired refresh token. Please login again"
        })
    }
           
}

export async function logout(req, res) {

    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken) { 
        return res.status(400).json({
            message: "Refresh token not found in the request"
        })
    }

    try {
        const decoded = readRefreshToken(refreshToken);

        const { userId, role } = decoded;

        await userModel.findByIdAndUpdate(userId, {
            refreshToken: null
        })

        res.clearCookie("refreshToken");

        res.status(200).json({
            message: "User logged out successfully"
        })
    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired refresh token. Please login again"
        })
    }
}

export async function getMe(req, res) {

    const { userId, role } = req.user;

    const user = await userModel.findById(userId);

    res.status(200).json({
        message: "User fetched successfully",
        data: {
            user: {
                email: user.email,
                name: user.name,
                id: user._id
            }
        }
    })
}