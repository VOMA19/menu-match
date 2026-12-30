const crypto = require("node:crypto");

const db = require("../db");

async function getOne(id) {
    const sql = `
        SELECT *
        FROM   user u
        WHERE  u.id = ?;
    `;

    const [rows] = await db.execute(
        sql, [id]
    );

    return rows[0];
}

async function update(id, data) {
    const sql = `
        UPDATE user u
        SET    u.nickname   = ?,
               u.password   = ?,
               u.mail       = ?,
               u.updated_at = current_timestamp(1)
        WHERE  u.id = ?;
    `;

    const {
        nickname,
        password,
        mail,
    } = data;

    const [result] = await db.execute(
        sql, [
            nickname, password, mail, id
        ]
    );

    return result.affectedRows === 1 ? id : null;
}

async function remove(id) {
    const sql = `
        DELETE FROM user
        WHERE       id = ?;
    `;

    const [result] = await db.execute(
        sql, [id]
    );

    return result.affectedRows === 1 ? id : null;
}

module.exports = {
    getOne,
    update,
    remove,
};
