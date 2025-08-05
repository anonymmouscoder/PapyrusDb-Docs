## Chapitre 2 : Le Serveur PapyrusDb (Le Backend)

Dans le [Chapitre 1](docks/data-models.md), tu as découvert l’**anatomie** d’une note et d’une catégorie. Mais savoir *à quoi ressemblent* tes données n’est que le début.
La vraie question est maintenant : **où vivent ces données ?** Et surtout, **comment les garder à l’abri tout en y accédant depuis tous tes appareils** ?

C’est là qu’entre en jeu le **serveur PapyrusDb** — le moteur central de tout ce système.

---

## Ton coffre-fort numérique personnel

Imagine que tu possèdes un journal ultra personnel. Tu veux le garder en sécurité, mais aussi pouvoir le lire depuis ton téléphone, ta tablette, ou ton ordi. Tu ne confierais pas ça à n’importe qui, non ?

PapyrusDb, c’est **ton gestionnaire de coffre-fort numérique privé**.
C’est un petit serveur que tu peux faire tourner chez toi, sur **ta propre machine**. Son job :

1. 🔒 **Stocker** tes notes et catégories en toute sécurité
2. 🔎 **Retrouver** rapidement les données que tu demandes
3. 🔁 **Synchroniser** ces données entre tous tes appareils autorisés

Contrairement à d'autres services où tes notes vivent sur des serveurs que tu ne contrôles pas, ici **tout est entre tes mains**. Tu héberges ton serveur, tu gères l’accès, tu es le seul maître à bord.
C’est le **centre névralgique** de ton système de notes.

---

## Comment fonctionne le serveur PapyrusDb

Pense au serveur comme à un **bibliothécaire ultra-organisé**.
Quand ton application Papyrus veut créer, modifier ou récupérer une note, elle ne le fait pas seule. Elle demande gentiment au serveur de s’en occuper.

Voici ce qui se passe quand tu enregistres une nouvelle note :

```mermaid
sequenceDiagram
    participant Appli Papyrus
    participant Serveur PapyrusDb
    participant Coffre-fort (Fichiers sur ton ordi)

    Appli Papyrus->Serveur PapyrusDb: "Voici une nouvelle note à enregistrer !"
    Note over Serveur PapyrusDb: Il vérifie que la note respecte le modèle.
    Serveur PapyrusDb->Coffre-fort: "Enregistre cette note proprement."
    Coffre-fort-->Serveur PapyrusDb: "C’est fait !"
    Serveur PapyrusDb-->Appli Papyrus: "Note enregistrée avec succès !"
```

Tous tes appareils synchronisés utilisent **le même serveur central**, ce qui garantit que **tout reste à jour partout**.

---

## Démarrer ton propre serveur PapyrusDb

Faire tourner ton serveur ? Rien de plus simple.

Il suffit de lancer une commande dans ton terminal :

```bash
npm build dev
```

Cela exécute le fichier `bin/promp_install.js`, qui :

* charge ta configuration,
* installe ses systèmes internes,
* et commence à écouter les demandes de ton app.

Tu verras quelque chose comme ceci :

```
🎉 PapyrusDb est en ligne ! Accédez à son API via http://0.0.0.0:3000
🔑 Votre clé serveur : aGVsbG90aGV3b3JsZA== (Gardez-la SECRÈTE !)
```

> 🟡 Ne partage *jamais* ta clé serveur : c’est le **mot de passe magique** de ton coffre.
> On en parle en détail dans le [Chapitre 3](03_server_key__authentication__.md).

---

## Sous le capot du serveur

Le serveur PapyrusDb est écrit en JavaScript, avec Node.js. Jetons un œil à quelques pièces essentielles de son code dans `server.js` :

### 1. **Express : le cadre du serveur**

`express` est le **cerveau logistique** : il reçoit les requêtes, les trie, et décide quoi faire.

```javascript
const express = require('express');
const app = express();
```

Plus bas, Express te permet de créer des *routes* (ex. : `/save-note`, `/get-notes`) qui déclenchent des actions.

---

### 2. **body-parser : comprendre les messages**

Quand ton app envoie des données (ex. : une note), il faut les "décoder".
C’est là que `body-parser` intervient :

```javascript
const bodyParser = require('body-parser');
app.use(bodyParser.json());
```

Il dit au serveur : "Attends-toi à recevoir du JSON, et décode-le correctement."

---

### 3. **CORS : autoriser la communication**

Ton app peut tourner sur un autre appareil, voire un autre domaine.
Le serveur doit lui dire : “Oui, tu peux me parler.”

```javascript
const cors = require('cors');
if (config.cors === true) {
  app.use(cors());
}
```

---

### 4. **LitejsonDB : ton coffre-fort de données**

PapyrusDb utilise une base **simple et efficace** : des fichiers `.json`.
C’est léger, lisible, portable.

```javascript
const LitejsonDB = require('litejsondb');
let db = new LitejsonDB({ dbDir: config.json.dbDir, filename: config.json.dbFile });

if (!db.has('notes')) db.set('notes', {});
if (!db.has('categories')) db.set('categories', {});
```

C’est cette "DB" qui gère l’enregistrement et la lecture des notes/catégories.

---

### 5. **Middleware d’authentification : le garde à l’entrée**

Chaque requête doit présenter la bonne **clé serveur**. Sinon ?
→ 🛑 Rejet immédiat.

```javascript
app.use((req, res, next) => {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: "Authentification requise." });
  }
  const token = auth.split(' ')[1];
  if (token === config.serverKey) return next();
  return res.status(403).json({ ok: false, error: "Clé serveur invalide." });
});
```

Simple, mais **ultra efficace** : aucune action sans la bonne clé.
Tu découvriras tous les détails dans le chapitre suivant.

