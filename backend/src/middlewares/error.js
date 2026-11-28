const response = require("../utils/response");

async function error(err, req, res, next) {
    if (err) {
        console.error(err);
    }

    return res.status(500).json(
        response(500, "Internal Server Error", null)
    );
}

module.exports = error;
