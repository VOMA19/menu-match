const jwt = require("jsonwebtoken");

const response = require("../utils/response");

const env = require("../env");

async function userAuth(req, res, next) {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
        return res.status(401).json(response.format(
            401, "Unauthorized", null
        ));
    }

    const token = authorizationHeader.substring(7);

    try {
        const decoded = jwt.verify(
            token,
            env.JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer    : env.JWT_ISSUER,
                audience  : env.JWT_AUDIENCE,
            }
        );

        if (decoded.type !== "user" && decoded.type !== "admin") {
            return res.status(403).json(response.format(
                403, "Forbidden", null
            ));
        }

        req.auth = decoded;

        return next();
    } catch (error) {
        return res.status(401).json(response.format(
            401, "Unauthorized", null
        ));
    }
}

async function adminAuth(req, res, next) {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
        return res.status(401).json(response.format(
            401, "Unauthorized", null
        ));
    }

    const token = authorizationHeader.substring(7);

    try {
        const decoded = jwt.verify(
            token,
            env.JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer    : env.JWT_ISSUER,
                audience  : env.JWT_AUDIENCE,
            }
        );

        if (decoded.type !== "admin") {
            return res.status(403).json(response.format(
                403, "Forbidden", null
            ));
        }

        req.auth = decoded;

        return next();
    } catch (error) {
        return res.status(401).json(response.format(
            401, "Unauthorized", null
        ));
    }
}

module.exports = {
    userAuth,
    adminAuth,
};
