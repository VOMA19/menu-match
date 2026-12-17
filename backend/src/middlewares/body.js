const response = require("../utils/response");

function body(req, res, next) {
    if (!req.body || typeof req.body !== "object" || Object.keys(req.body).length === 0) {
        return res.status(400).json(response.format(
            400, "Bad Request", null
        ));
    }

    next();
}

module.exports = body;
