const express = require('express');
const path = require('path');
const serverless = require('serverless-http');

const app = express();

// 💡 __dirname en serverless => utilise process.cwd()
const rootPath = process.cwd();

// Servir les fichiers statiques du projet (HTML, CSS, JS, etc.)
app.use(express.static(rootPath));

// Redirection propre : /chapter/intro → /#docs/intro.md
app.get('/api/chapter/:name', (req, res) => {
    const chapterName = req.params.name;
    const originalUrl = `/#docs/${chapterName}.md`;
    res.redirect(originalUrl);
});

// Exporter la fonction serverless
module.exports.handler = serverless(app);
