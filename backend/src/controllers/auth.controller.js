const jwt = require("jsonwebtoken");

const authModel = require("../models/auth.model");

const response = require("../utils/response");

const hash = require("../utils/hash");

const env = require("../env");

async function signIn(req, res, next) {
    try {
        const {
            identity,
            password,
        } = req.body;

        if (!identity ||
            !password
           ) {
            return res.status(400).json(response.format(
                400, "Bad Request", null
            ));
        }

        const data = {
            identity,
            password,
        };

        const user = await authModel.signIn(data);

        if (!user) {
            return res.status(404).json(response.format(
                404, "Not Found", null
            ));
        }

        if (!hash.verifyPassword(password, user.password)) {
            return res.status(401).json(response.format(
                401, "Unauthorized", null
            ));
        }

        const token = jwt.sign(
            {
                type: user.type,
            },
            env.JWT_SECRET,
            {
                algorithm: "HS256",
                jwtid    : crypto.randomUUID(),
                subject  : user.id,
                issuer   : env.JWT_ISSUER,
                audience : env.JWT_AUDIENCE,
                notBefore: env.JWT_NOT_BEFORE,
                expiresIn: env.JWT_EXPIRES_IN,
            }
        );

        return res.status(200).json(response.format(
            200, "OK", {
                token
            }
        ));
    } catch (error) {
        next(error);
    }
}

async function signUp(req, res, next) {
    try {
        const {
            nickname,
            password,
            mail,
        } = req.body;

        if (!nickname ||
            !password ||
            !mail
           ) {
            return res.status(400).json(response.format(
                400, "Bad Request", null
            ));
        }

        const data = {
            nickname,
            password: hash.hashPassword(password),
            mail,
        };

        const id = await authModel.signUp(data);

        if (!id) {
            throw new Error(">:(");
        }

        const token = jwt.sign(
            {
                type: "user",
            },
            env.JWT_SECRET,
            {
                algorithm: "HS256",
                jwtid    : crypto.randomUUID(),
                subject  : id,
                issuer   : env.JWT_ISSUER,
                audience : env.JWT_AUDIENCE,
                notBefore: env.JWT_NOT_BEFORE,
                expiresIn: env.JWT_EXPIRES_IN,
            }
        );

        return res.status(201).json(response.format(
            201, "Created", {
                token
            }
        ));
    } catch (error) {
        next(error);
    }
}

module.exports = {
    signIn,
    signUp,
};
