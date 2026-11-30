const express = require("express");
const { resolve } = require("node:path");
const questionsRoutes = require("./routes/questionRoutes");
const courseRoutes = require('./routes/courseRoutes');
const unitRoutes = require('./routes/unitsRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const QtypeRoutes = require('./routes/qtypeRoutes');
const feedbackRoutes = require("./routes/feedbackRoutes");
const answerHistoryRoutes = require("./routes/answerHistoryRoutes");
const commonRoutes = require("./routes/commonRoutes");

const app = express();

app.disable("x-powered-by");
const loopbackHosts = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

function isLoopbackOrigin(origin) {
    if (origin === undefined) return true;
    try {
        const { protocol, hostname } = new URL(origin);
        return (protocol === "http:" || protocol === "https:") && loopbackHosts.has(hostname);
    } catch {
        return false;
    }
}

app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (!loopbackHosts.has(req.hostname) || !isLoopbackOrigin(req.get("Origin"))) {
        return res.status(403).json({ success: false, message: "The coursework API is for local use." });
    }
    return next();
});
app.use(express.json({ limit: "100kb" }));

app.use("/api/question", questionsRoutes);
app.use('/api/course', courseRoutes);
app.use('/api/unit', unitRoutes);
app.use('/api/medicine', medicineRoutes);
app.use('/api/qtype', QtypeRoutes);
app.use("/api/answer/history", answerHistoryRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api", commonRoutes);

if (process.env.BTH_WEB_ROOT) {
    const webRoot = resolve(process.env.BTH_WEB_ROOT);
    app.use(express.static(webRoot));
    app.get(["/", "/admin", "/student"], (req, res) => res.sendFile("index.html", { root: webRoot }));
}

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error(error);
    res.status(status).json({ success: false, message: status === 500 ? "Internal server error" : "Invalid request body" });
});

if (require.main === module) {
    const port = process.env.PORT || 5000;
    const host = process.env.BTH_HOST || "127.0.0.1";
    if (!["127.0.0.1", "::1"].includes(host)) {
        throw new Error("BTH_HOST must be a loopback address. This prototype does not implement API authorization.");
    }
    app.listen(port, host, () => console.log(`Listening on ${host}:${port}`));
}

module.exports = app;
