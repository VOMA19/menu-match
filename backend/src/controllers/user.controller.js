const userModel = require("../models/user.model");

const response = require("../utils/response");

const hash = require("../utils/hash");

async function getOne(req, res, next) {
    try {
        const {
            id,
        } = req.params;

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

async function getAll(req, res, next) {
    try {
        const {
            limit  = 25,
            offset = 0,
        } = req.query;

        const users = await userModel.getAll(limit, offset);

        if (!users || users == []) {
            return res.status(200).json(response.format(
                204, "No Content", []
            ));
        }

        const safeUsers = users.map((user) => ({
            ...user, password: null, type: null,
        }));

        return res.status(200).json(response.format(
            200, "OK", safeUsers
        ));
    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const {
            nickname,
            password,
            mail,
            type,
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
            type,
        };

        const id = await userModel.create(data);

        if (!id) {
            throw new Error(">:(");
        }

        const user = await userModel.getOne(id);

        if (!user) {
            return res.status(404).json(response.format(
                404, "Not Found", null
            ));
        }

        const safeUser = {
            ...user, password: null, type: null,
        };

        return res.status(201).json(response.format(
            201, "Created", safeUser
        ));
    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const {
            id,
        } = req.params;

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
        const {
            id,
        } = req.params;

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
    getAll,
    create,
    update,
    remove,
};
