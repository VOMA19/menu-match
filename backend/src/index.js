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
        response(200, "OK", null)
    );
});

app.use("*splat", async (req, res, next) => {
    return res.status(404).json(
        response(404, "Not Found", null)
    );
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
