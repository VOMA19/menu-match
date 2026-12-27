const express = require("express");
const cors = require("cors");
const swagger_ui_express = require("swagger-ui-express");

const env = require("./env");

const db = require("./db");

const response = require("./utils/response");

const app = express();

app.use(cors())
   .use(express.json())
   .use(express.urlencoded({ extended: true, }))
   .set(express.static("public"));

app.use("/api/v1/hello", async (req, res, next) => {
    return res.status(200).json(
        response.format(200, "OK", null)
    );
});

const userRoutes = require("./routes/user.route");
const authRoutes = require("./routes/auth.route");
const meRoutes   = require("./routes/me.route");

app.use("/api/v1", userRoutes);
app.use("/api/v1", authRoutes);
app.use("/api/v1", meRoutes);

app.use("/api/v1/*splat", async (req, res, next) => {
    return res.status(404).json(
        response.format(404, "Not Found", null)
    );
});

app.use("*splat", async (req, res, next) => {
    return res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>404 - Not Found</title>
        </head>
        <body>
            <h1>404 - Not Found</h1>
        </body>
        </html>
    `);
});

const errorMiddleware = require("./middlewares/error");

app.use(errorMiddleware);

const server = app.listen(env.APP_PORT, env.APP_HOSTNAME);

server.on("listening", () => {
    console.log(`http://${env.APP_HOSTNAME}:${env.APP_PORT}`);
});

server.on("error", (err) => {
    console.error(err);
});
