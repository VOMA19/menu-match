module.exports = {
    APP_PORT    : process.env.APP_PORT     || "6767",
    APP_HOSTNAME: process.env.APP_HOSTNAME || "127.0.0.1",

    DB_HOST    : process.env.DB_HOST     || "127.0.0.1",
    DB_USER    : process.env.DB_USER     || "root",
    DB_PASSWORD: process.env.DB_PASSWORD || "",
    DB_DATABASE: process.env.DB_DATABASE || "menu_match",
};
