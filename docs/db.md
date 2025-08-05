## Chapitre 5 : La couche base de données (Stockage JSON)

Dans le [Chapitre 4 : API Endpoints (Interface serveur)](docs/api.md), on a vu comment ton application Papyrus envoie des commandes au serveur PapyrusDb – par exemple `/addNote` ou `/getAll`. L’appli s’identifie avec ta `serverKey`, puis demande quelque chose au serveur.

Mais une fois que le serveur reçoit une commande comme « enregistre cette note », tu t’es déjà demandé **où** elle est vraiment stockée ? Et comment elle est sauvegardée même si le serveur redémarre ?

C’est là que la **couche base de données (JSON Storage)** entre en scène.

---

## Ton classeur numérique personnel

Imagine que le serveur PapyrusDb est un **bureau très bien organisé**. Les *API Endpoints*, c’est un peu comme donner des ordres aux employés :

> « Enregistre cette note »,
> « Récupère toutes les notes », etc.

Mais les notes, il faut bien les ranger quelque part, non ? On ne va pas juste les laisser flotter dans l’air !

La **base de données**, c’est le **classeur physique** dans ce bureau. C’est la partie du serveur qui s’occupe de *sauvegarder et charger* les notes et catégories dans le stockage de ton ordinateur. C’est leur maison permanente.

Actuellement, PapyrusDb utilise une méthode simple et efficace pour cela : le **stockage en JSON**.

---

## Le stockage JSON, c’est quoi ?

Le JSON (JavaScript Object Notation), c’est un format très répandu pour organiser les données de manière lisible, aussi bien par les humains que par les machines. On l’utilise souvent pour faire circuler des infos entre différents composants d’un système (comme entre ton appli et le serveur).

Quand on parle ici de "stockage JSON", ça veut dire que toutes tes notes et catégories sont sauvegardées sous forme de **fichiers texte `.json`** sur le disque dur du serveur.

Tu peux l’imaginer comme ça :

* chaque note est une petite fiche texte,
* chaque catégorie aussi,
* et toutes ces fiches sont rangées dans un ou plusieurs fichiers `.json`, comme dans un tiroir bien étiqueté.

Résultat : PapyrusDb est ultra léger, facile à gérer, et parfait pour l’auto-hébergement. Tu peux même ouvrir le fichier avec un éditeur de texte et voir tes données en clair (bon, si tu n’aimes pas lire du JSON, ça peut être un peu brutal).

---

## Pourquoi avoir choisi le JSON pour PapyrusDb ?

Voici un petit tableau comparatif :

| Fonctionnalité      | Stockage JSON (PapyrusDb)                                 | Bases de données complexes (ex. PostgreSQL, MongoDB)          |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| **Installation**    | Ultra simple : juste un fichier sur le disque.            | Nécessite d’installer et configurer un logiciel externe.      |
| **Performances**    | Très léger, consomme très peu de ressources.              | Plus lourd, adapté aux gros volumes.                          |
| **Portabilité**     | Facile à déplacer : copie les fichiers `.json`.           | Nécessite des sauvegardes, restaurations, outils spécialisés. |
| **Évolutivité**     | Idéal pour des données personnelles ou de taille moyenne. | Taillé pour du très gros volume et de la haute performance.   |
| **Contrôle direct** | Tu vois et manipules directement les fichiers.            | Accès indirect via le logiciel de BDD.                        |

En résumé : pour une appli de prise de notes auto-hébergée, **le JSON est parfait**. Tu gardes la maîtrise totale sans te noyer dans des technologies lourdes.

---

## Comment PapyrusDb gère le JSON

Voyons deux cas concrets avec les routes `/addNote` et `/getAll`.

---

### Cas 1 : Enregistrer une nouvelle note (`/addNote`)

Quand l’appli envoie une note :

```mermaid
sequenceDiagram
    participant Application Papyrus
    participant Serveur PapyrusDb (API)
    participant Couche base de données (JSON)
    participant Disque dur

    Application Papyrus->>Serveur PapyrusDb: "Sauve cette note !" (/addNote)
    Serveur PapyrusDb->>Couche JSON: "Écris cette note dans le fichier."
    Note over Couche JSON: Convertit la note en JSON, l’ajoute aux données existantes.
    Couche JSON->>Disque dur: "Écris le fichier mis à jour."
    Disque dur-->>Couche JSON: "C’est bon, c’est sauvegardé !"
    Couche JSON-->>Serveur PapyrusDb: "Note enregistrée !"
    Serveur PapyrusDb-->>Application Papyrus: "Note bien sauvegardée !"
```

Tout est enregistré **physiquement** sur le disque dur. Ta note ne risque pas de disparaître au redémarrage du serveur.

---

### Cas 2 : Récupérer toutes les notes (`/getAll`)

Quand l’appli veut afficher toutes tes notes :

```mermaid
sequenceDiagram
    participant Application Papyrus
    participant Serveur PapyrusDb (API)
    participant Couche base de données (JSON)
    participant Disque dur

    Application Papyrus->>Serveur PapyrusDb: "Donne-moi toutes mes notes !" (/getAll)
    Serveur PapyrusDb->>Couche JSON: "Lis les notes et les catégories du fichier."
    Couche JSON->>Disque dur: "Lis le fichier JSON."
    Disque dur-->>Couche JSON: "Voici les données !"
    Note over Couche JSON: Transforme le JSON en objets utilisables.
    Couche JSON-->>Serveur PapyrusDb: "Voici toutes les notes et catégories."
    Serveur PapyrusDb-->>Application Papyrus: "Voilà tes données !"
```

Là aussi, tout passe par le fichier `.json` sur le disque. Simple, propre, efficace.

---

## Sous le capot : la librairie `LitejsonDB`

Dans `server.js`, PapyrusDb utilise une petite bibliothèque nommée `LitejsonDB`. C’est elle qui facilite toutes les opérations de lecture/écriture sur le fichier JSON.

Voici à quoi ressemble l’initialisation dans le code :

```js
const LitejsonDB = require('litejsondb');

let db;

if (config.dbType === 'json') {
  db = new LitejsonDB({ dbDir: config.json.dbDir, filename: config.json.dbFile });

  if (!db.has('notes')) db.set('notes', {});
  if (!db.has('categories')) db.set('categories', {});

  console.log(`🎉 JSON database loaded from: ${path.join(config.json.dbDir, config.json.dbFile)}`);
}
```

### Décryptons ça :

* `require('litejsondb')` : importe la bibliothèque.
* `new LitejsonDB(...)` : crée un objet base de données.

  * `dbDir` : dossier où les fichiers `.json` seront stockés.
  * `filename` : nom du fichier principal (souvent `papyrus.json`).
* `db.has(...)` + `db.set(...)` : si les sections "notes" ou "categories" n'existent pas encore, on les crée à vide.

---

### Lire et écrire avec `db.get` et `db.set`

Une fois la base initialisée, on interagit avec elle comme suit :

```js
// /getAll
app.get('/getAll', (_, res) => {
  const notes = Object.values(db.get('notes') || {});
  const categories = Object.values(db.get('categories') || {});
  res.json({ ok: true, notes, categories });
});

// /addNote
app.post('/addNote', (req, res) => {
  const noteData = req.body;
  const newNoteId = noteData.id || (Date.now() + '_' + Math.random().toString(36).substring(2,6));
  
  db.set(`notes/${newNoteId}`, noteData);
  db.saveNow();

  res.json({ ok: true, id: newNoteId, message: `Note ID "${newNoteId}" added.` });
});
```

* `db.get('notes')` : récupère toutes les notes.
* `db.set(...)` : sauvegarde une note avec un identifiant unique.
* `db.saveNow()` : **force** l’enregistrement immédiat dans le fichier `.json`.
