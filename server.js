const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('web-ui'));

app.post('/api/scrape', (req, res) => {
    const { query, target } = req.body;

    console.log(`🚀 Scraping ${target} results for: "${query}"`);

    const cmd = `npx playwright test --headed`;
    const env = { ...process.env, SEARCH_QUERY: query, TARGET_COUNT: target.toString() };

    exec(cmd, { env }, (error) => {
        if (error) {
            console.error(error);
            return res.status(500).json({ error: 'Scrape failed' });
        }

        const data = JSON.parse(fs.readFileSync('./data/results.json', 'utf8'));
        res.json(data);
    });
});

app.listen(3000, () => console.log('✅ Server running at http://localhost:3000'));