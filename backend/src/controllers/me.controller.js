const userModel = require("../models/me.model");

const response = require("../utils/response");

const hash = require("../utils/hash");

async function getOne(req, res, next) {
    try {
        const id = req.auth.sub;

        const user = await userModel.getOne(id);

        if (!user) {
            return res.status(404).json(response.format(
                404, "Not Found", null
            ));
        }

        const safeUser = {
            ...user, password: null, type: null,
        };

        return res.status(200).json(response.format(
            200, "OK", safeUser
        ));
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const id = req.auth.sub;

        const user = await userModel.getOne(id);

        if (!user) {
            return res.status(404).json(response.format(
                404, "Not Found", null
            ));
        }

        const {
            nickname = user.nickname,
            password,
            mail     = user.mail,
        } = req.body;

        const data = {
            nickname,
            password: password ? hash.hashPassword(password) : user.password,
            mail,
        };

        const result = await userModel.update(id, data);

        if (!result) {
            throw new Error(">:(");
        }

        const userUpdate = await userModel.getOne(id);

        const safeUser = {
            ...userUpdate, password: null, type: null,
        };

        return res.status(200).json(response.format(
            200, "OK", safeUser
        ));
    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const id = req.auth.sub;

        const user = await userModel.getOne(id);

        if (!user) {
            return res.status(404).json(response.format(
                404, "Not Found", null
            ));
        }

        const safeUser = {
            ...user, password: null, type: null,
        };

        const result = await userModel.remove(id);

        if (!result) {
            throw new Error(">:(");
        }

        return res.status(200).json(response.format(
            200, "OK", safeUser
        ));
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getOne,
    update,
    remove,
};
