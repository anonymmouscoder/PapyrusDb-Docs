const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Servir tous les fichiers statiques depuis la racine du projet (__dirname)
app.use(express.static(__dirname));

// Quand une "jolie" URL est demandée, on redirige vers l'URL "d'origine" avec une ancre.
// Le script index.js prendra ensuite le relais pour embellir à nouveau l'URL.
app.get('/chapter/:name', (req, res) => {
    const chapterName = req.params.name;
    const originalUrl = `/#docs/${chapterName}.md`;
    res.redirect(originalUrl);
});


app.listen(port, () => {
    console.log(`🚀 Serveur lancé sur http://localhost:${port}`);
});
