process.loadEnvFile();

module.exports = {
    APP_PORT    : process.env.APP_PORT     || "6767",
    APP_HOSTNAME: process.env.APP_HOSTNAME || "127.0.0.1",

    DB_HOST    : process.env.DB_HOST     || "127.0.0.1",
    DB_USER    : process.env.DB_USER     || "root",
    DB_PASSWORD: process.env.DB_PASSWORD || "",
    DB_DATABASE: process.env.DB_DATABASE || "menu_match",

    JWT_SECRET    : process.env.JWT_SECRET,
    JWT_ISSUER    : process.env.JWT_ISSUER,
    JWT_AUDIENCE  : process.env.JWT_AUDIENCE,
    JWT_NOT_BEFORE: process.env.JWT_NOT_BEFORE,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
};
