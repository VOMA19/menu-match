const mysql2 = require("mysql2");
const fs = require("node:fs");
const path = require("node:path");

const env = require("./env");

const pool = mysql2.createPool({
    host:     env.DB_HOST,
    user:     env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_DATABASE,

    multipleStatements: true,
}).promise();

pool.on("error", (err) => {
    if (err) {
        console.error(err)
    }
});

async function testDatabaseConnection() {
    try {
        const connection = await pool.getConnection();

        connection.release();

        console.log("Success!");
    } catch (error) {
        console.error(error);
    }
}

async function initDatabase() {
    const source = fs.readFileSync(
        path.join(__dirname, "../db/base.sql"), "utf8"
    );

    const db = await pool.getConnection();

    try {
        const [result] = await db.query(source);

        console.log(result);
    } catch (err) {
        console.error(err);
    } finally {
        db.release();
    }
}

initDatabase();

testDatabaseConnection();

module.exports = pool;
