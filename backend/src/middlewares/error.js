const response = require("../utils/response");

async function error(err, req, res, next) {
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json(response.format(
            409, "Conflict", null
        ));
    }

    console.error(err);

    return res.status(500).json(response.format(
        500, "Internal Server Error", null
    ));
}

module.exports = error;
