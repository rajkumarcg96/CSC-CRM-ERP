require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

// GAS needs data sent dynamically, plain text with JSON format works best when forwarding blindly.
// But we should parse JSON then stringify, or just pipe it as text.
app.use(express.text({ type: '*/*' }));

// Serve static files from the current directory
app.use(express.static(__dirname));

const forwardRequest = async (url, req, res) => {
    try {
        let bodyToForward = req.body;
        // In case body is parsed as object by some middleware, make sure it is a string
        if (typeof bodyToForward === 'object') {
            bodyToForward = JSON.stringify(bodyToForward);
        }

        const response = await fetch(url, {
            method: 'POST',
            // Google Apps Script usually expects text/plain to avoid CORS preflight,
            // though from node we don't have to worry about CORS, sending as text is safest.
            headers: {
                'Content-Type': 'text/plain',
            },
            body: bodyToForward
        });

        const text = await response.text();
        try {
            const data = JSON.parse(text);
            res.json(data);
        } catch (e) {
            console.error('Error parsing JSON from API:', text);
            res.status(500).json({ status: 'error', message: 'Invalid response from upstream server' });
        }
    } catch (error) {
        console.error('Error proxying to API:', error);
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};

// Proxy endpoint for main API
app.post('/api/main', async (req, res) => {
    await forwardRequest(process.env.API_URL_MAIN, req, res);
});

// Proxy endpoint for login API
app.post('/api/login', async (req, res) => {
    await forwardRequest(process.env.API_URL_LOGIN, req, res);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
