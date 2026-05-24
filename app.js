const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const crypto = require("crypto");
require('dotenv').config();
const app = express();
const secret = process.env.JWT_SECRET;
app.use(cors());
app.use(express.json());
const user = {
    name: "Gaurav",
    password: 12345,
    isOtpRequired: 1,
    isShowOtp: "true"
};
let otp = null;
let userId = null;
let otpExpiry = null;

function setUser(userData) {
    return jwt.sign(userData, secret, { expiresIn: "1h" });
}

function getUser(token) {
    try {
        return jwt.verify(token, secret);
    } catch (err) {
        return null;
    }
}

app.get("/autologin", (req, res) => {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).send({
            message: "Token Missing"
        });
    }
    const decodedUser = getUser(token);
    if (decodedUser) {
        return res.status(200).send(decodedUser);
    }
    return res.status(401).send({
        message: "Invalid Token"
    });
});

app.post("/login", (req, res) => {
    const reqBody = req.body;
    if (
        reqBody.name === user.name &&
        reqBody.password == user.password
    ) {

        if (user.isOtpRequired == 1) {
            otp = Math.floor(100000 + Math.random() * 900000);
            userId = crypto.randomUUID();
            otpExpiry = Date.now() + 30 * 1000;
            return res.status(200).send({
                message: "OTP Required",
                otp: otp,
                userId: userId,
                expiresIn: 30,
                isShowOtp: user.isShowOtp
            });
        }
        const token = setUser({
            name: user.name
        });
        return res.status(200).send({
            token: token
        });
    }
    return res.status(401).send({
        message: "Invalid Username or Password"
    });
});

app.post("/otpLogin", (req, res) => {
    const reqBody = req.body;
    if (Date.now() > otpExpiry) {

        otp = null;
        userId = null;
        otpExpiry = null;

        return res.status(401).send({
            message: "OTP Expired"
        });
    }
    if (
        reqBody.otp == otp &&
        reqBody.userId == userId
    ) {

        const token = setUser({
            name: user.name
        });
        otp = null;
        userId = null;
        otpExpiry = null;
        return res.status(200).send({
            message: "Login Successful",
            token: token
        });
    }

    return res.status(401).send({
        message: "Invalid OTP"
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});