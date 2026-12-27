const crypto = require("node:crypto");

const db = require("../db");

async function signIn(data) {
    const sql = `
        SELECT *
        FROM   user u
        WHERE u.id       = ?
           OR u.nickname = ?
           OR u.mail     = ?
        LIMIT  1;
    `;

    const {
        identity, password,
    } = data;

    const [rows] = await db.execute(
        sql, [
            identity, identity, identity
        ]
    );

    return rows[0] ?? null;
}

async function signUp(data) {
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

async function getOneById(id) {
    const sql = `
        SELECT *
        FROM   user u
        WHERE  u.id = ?
        LIMIT  1;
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
        WHERE  u.nickname = ?
        LIMIT  1;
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
        WHERE  u.mail = ?
        LIMIT  1;
    `;

    const [rows] = await db.execute(
        sql, [mail]
    );

    return rows[0];
}

module.exports = {
    signIn,
    signUp,
    getOneById,
    getOneByNickname,
    getOneByMail,
};
