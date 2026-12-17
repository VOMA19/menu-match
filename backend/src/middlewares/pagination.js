const response = require("../utils/response");

function toSafeIntegerConverter(value) {
    if (typeof value === "string") {
        if (value.trim() === "") {
            return null;
        }

        value = Number(value);
    }

    if (!Number.isSafeInteger(value)) {
        return null;
    }

    return value;
}

function testLimit(limit) {
    const safeLimit = toSafeIntegerConverter(limit);

    if (!Number.isInteger(safeLimit)) {
        return false;
    }

    if (safeLimit < 0) {
        return false;
    }

    return true;
}

function testOffset(offset) {
    const safeOffset = toSafeIntegerConverter(offset);

    if (!Number.isInteger(safeOffset)) {
        return false;
    }

    if (safeOffset < 0) {
        return false;
    }

    return true;
}

async function pagination(req, res, next) {
    const {
        limit  = 25,
        offset = 0,
    } = req.query;

    const isLimitValid  = testLimit  (limit);
    const isOffsetValid = testOffset(offset);

    if (!isLimitValid) {
        return res.status(400).json(response.format(
            400, "Bad Request", null
        ));
    }

    if (!isOffsetValid) {
        return res.status(400).json(response.format(
            400, "Bad Request", null
        ));
    }

    req.pagination = {
        limit:  limit,
        offset: offset,
    };

    next();
}

module.exports = pagination;
