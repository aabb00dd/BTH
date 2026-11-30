const { createHmac, randomBytes, timingSafeEqual } = require("node:crypto");

const key = randomBytes(32);
const lifetimeMs = 2 * 60 * 60 * 1000;

function signature(payload) {
    return createHmac("sha256", key).update(payload).digest();
}

function issuePracticeToken(question) {
    const payload = Buffer.from(JSON.stringify({ ...question, expiresAt: Date.now() + lifetimeMs })).toString("base64url");
    return `${payload}.${signature(payload).toString("base64url")}`;
}

function readPracticeToken(token) {
    if (typeof token !== "string" || token.length > 8192) return null;
    const match = /^([\w-]+)\.([\w-]{43})$/.exec(token);
    if (!match) return null;
    const [, payload, proof] = match;
    const provided = Buffer.from(proof, "base64url");
    if (provided.length !== 32 || !timingSafeEqual(provided, signature(payload))) return null;
    const contents = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Date.now() <= contents.expiresAt ? contents : null;
}

module.exports = { issuePracticeToken, readPracticeToken };
