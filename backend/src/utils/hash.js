const crypto = require("crypto");

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");

    const hash = crypto.createHash("sha256")
                       .update(salt + password)
                       .digest("hex");

    return `${salt}:${hash}`;
}

function verifyPassword(password, storedPassword) {
    const [
        storedSalt,
        storedHash,
    ] = storedPassword.split(":");

    if (!storedSalt || !storedHash) {
        return false;
    }

    const salt = storedSalt;

    const hash = crypto.createHash("sha256")
                       .update(salt + password)
                       .digest("hex");

    const storedHashBuffer = Buffer.from(storedHash,  "hex");
    const hashBuffer       = Buffer.from(hash,        "hex");

    if (storedHashBuffer.length !== hashBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(storedHashBuffer, hashBuffer);
}

module.exports = {
    hashPassword,
    verifyPassword,
};
