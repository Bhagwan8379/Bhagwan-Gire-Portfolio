const JsonWebToken = require("jsonwebtoken");

exports.adminProtected = (req, res, next) => {
    const authHeader = req.headers?.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : null;
    const token = bearerToken || req.cookies?.Admin;

    if (!token) {
        return res.status(401).json({ message: "No Auth Token Found" });
    }

    try {
        const decode = JsonWebToken.verify(token, process.env.JWT_KEY);
        req.user = decode.userId;
        return next();
    } catch (error) {
        console.log(error);
        return res.status(401).json({ message: "Invalid Token" });
    }
};
