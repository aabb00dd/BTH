const axios = require("axios");

async function isValidUrl(url) {
    try {
        const response = await axios.head(url, { timeout: 5000, maxRedirects: 0 });
        return response.status >= 200 && response.status < 300;
    } catch {
        return false;
    }
}

module.exports = { isValidUrl };
