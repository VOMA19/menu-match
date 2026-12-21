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

async function getOneByNickname(nickname) {
    const sql = `
        SELECT *
        FROM   user u
        WHERE  u.nickname = ?;
    `;

    const [rows] = await db.execute(
        sql, [nickname]
    );

    return rows[0];
}

async function getOneByMail(mail) {
    const sql = `
        SELECT *
        FROM   user u
        WHERE  u.mail = ?;
    `;

    const [rows] = await db.execute(
        sql, [mail]
    );

    return rows[0];
}

async function getAll(limit, offset) {
    const sql = `
        SELECT *
        FROM   user u
        LIMIT  ?
        OFFSET ?
    `;

    const [rows] = await db.execute(
        sql, [limit, offset]
    );

    return rows;
}

async function create(data) {
    const id = crypto.randomUUID();

    const sql = `
        INSERT INTO user (
            id,
            nickname,
            password,
            mail,
            created_at,
            updated_at
        )
        VALUES (
            ?,
            ?,
            ?,
            ?,
            current_timestamp(1),
            current_timestamp(1)
        );
    `;

    const {
        nickname, password, mail,
    } = data;

    const [result] = await db.execute(
        sql, [
            id, nickname, password, mail
        ]
    );

    return result.affectedRows === 1 ? id : null;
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
    getOneByNickname,
    getOneByMail,
    getAll,
    create,
    update,
    remove,
};
