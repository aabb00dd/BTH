const { constants, copyFileSync } = require("node:fs");
const path = require("node:path");

function getDatabasePath() {
    if (process.env.BTH_DB_PATH) return process.env.BTH_DB_PATH;
    const destination = path.join(__dirname, "question_data.local.db");
    try {
        copyFileSync(path.join(__dirname, "question_data.db"), destination, constants.COPYFILE_EXCL);
    } catch (error) {
        if (error.code !== "EEXIST") throw error;
    }
    return destination;
}

module.exports = getDatabasePath;
