## Chapitre 4 : Les endpoints API (L’interface avec le serveur)

Dans le [Chapitre 3 : Clé serveur (Authentification)](docs/auth.md), tu as découvert que ta `serverKey` fonctionne comme une clé maîtresse ultra-secrète. Elle permet uniquement à tes appareils de confiance de se connecter à ton serveur PapyrusDb personnel. En clair : tu as ton coffre-fort, et ton appli sait maintenant comment l’ouvrir.

Mais une fois que ton appli **est dans le coffre**, comment fait-elle pour **donner des ordres** au serveur ?
Comment lui dire "envoie-moi toutes mes notes" ou "tiens, sauvegarde celle-ci" ?

C’est là que les **endpoints API** entrent en scène. Imagine-les comme des **boutons bien définis** que ton appli Papyrus (ou tout outil personnalisé) peut utiliser pour parler à ton serveur. Chaque endpoint correspond à une action précise que le serveur comprend.

---

## Le menu des commandes du serveur

Imagine que ton serveur PapyrusDb est comme un bibliothécaire très serviable.
Et toi, avec ton appli, tu viens lui poser des demandes comme :

* « Donne-moi toutes mes notes. »
* « Voici une nouvelle note, range-la bien. »
* « Cette note est obsolète, supprime-la. »
* « Crée-moi une nouvelle catégorie. »

Mais tu ne peux pas juste crier des ordres au hasard. Il te faut un **langage clair et structuré**.
C’est exactement ce que proposent les endpoints API : un **menu standardisé de commandes**.

Chaque commande est en fait une URL bien précise que le serveur reconnaît. Par exemple :

* `/getAll` : pour récupérer toutes tes notes et catégories.
* `/addNote` : pour ajouter une nouvelle note.
* `/deleteNote` : pour supprimer une note spécifique.

Dès que ton appli veut faire quelque chose, elle envoie une requête à l’un de ces endpoints. Et le serveur répond.

---

## Zoom sur `/getAll` : récupérer toutes tes notes

Quand tu ouvres ton appli Papyrus, la première chose que tu veux voir ce sont… tes notes, évidemment.
Et pour ça, l’appli envoie une requête vers l’endpoint `/getAll`.

### Ce que l’appli envoie

Elle envoie simplement l’adresse du serveur (comme `http://mon-ip-serveur:3000`) suivie de `/getAll`, **plus** ta `serverKey` pour prouver que tu es autorisé.

Aucun besoin de données supplémentaires, pas de corps de requête complexe ici.

### Ce que le serveur répond

Si la `serverKey` est valide, le serveur rassemble toutes tes notes et catégories, puis les renvoie dans un format structuré : du JSON.

Voici un exemple simplifié :

```json
{
  "ok": true,
  "notes": [
    {
      "id": "12345_abc",
      "title": "Ma première note",
      "content": "Ceci est une note de test.",
      "category": "Général",
      "isDeleted": false
    }
  ],
  "categories": [
    {
      "name": "Général",
      "icon": "ri-folder-line",
      "isDeleted": false
    }
  ]
}
```

L’appli lit cette réponse, et l’affiche joliment pour toi.

---

## Zoom sur `/addNote` : ajouter une note

Maintenant, imagine que tu écris une nouvelle note brillante. Tu cliques sur **« Enregistrer »**.
Que se passe-t-il en coulisses ?

Ton appli Papyrus envoie une requête vers l’endpoint `/addNote`.

### Ce que l’appli envoie

Cette fois, il faut **envoyer les données de la nouvelle note**. Tout ça est empaqueté dans un objet JSON.

Exemple :

```json
{
  "title": "Ma liste de courses",
  "content": "Lait, œufs, pain",
  "category": "Courses"
}
```

### Ce que le serveur répond

Il vérifie la `serverKey`, puis :

1. Vérifie si la note respecte le bon format (cf. [Chapitre 1 : Modèle de données](01_notes_and_categories__data_model__.md)).
2. Génère un ID unique si besoin.
3. Enregistre la note.
4. Renvoie une confirmation.

Réponse typique :

```json
{
  "ok": true,
  "id": "67890_xyz",
  "message": "Note ID \"67890_xyz\" ajoutée/mise à jour."
}
```

Cet ID est crucial : c’est grâce à lui que ton appli saura modifier ou supprimer cette note plus tard.

---

## Dans les coulisses du serveur : comment ça marche ?

Regarde ce schéma. Il montre ce qui se passe quand l’appli envoie une commande comme `/addNote`.

```mermaid
sequenceDiagram
    participant Appli Papyrus
    participant Garde (Auth)
    participant Cuisine du serveur (Endpoints)
    participant Tes données (DB)

    Appli Papyrus->>Garde (Auth): "Je veux ajouter une note !" (envoie données + clé)
    Garde (Auth)->>Garde (Auth): Vérifie la clé
    alt Clé invalide
        Garde (Auth)-->>Appli Papyrus: "Accès refusé !" (403)
    else Clé valide
        Garde (Auth)-->>Cuisine du serveur: "C’est bon, passe la commande /addNote"
        Cuisine du serveur->>Tes données (DB): Enregistrer la note
        Tes données (DB)-->>Cuisine du serveur: "Note enregistrée !"
        Cuisine du serveur-->>Appli Papyrus: "C’est bon, note enregistrée !" (200 OK)
    end
```

---

## Comment sont définis les endpoints dans le code ?

Dans le fichier `server.js`, chaque endpoint est défini avec les fonctions `app.get`, `app.post`, `app.put` ou `app.delete` du framework **Express** (vu dans [le Chapitre 2](02_papyrusdb_server__the_backend__.md)).

Exemples simplifiés :

```js
// Récupérer toutes les notes et catégories
app.get('/getAll', (req, res) => {
  const notes = Object.values(db.get('notes') || {});
  const categories = Object.values(db.get('categories') || {});
  res.json({ ok: true, notes, categories });
});

// Ajouter une note
app.post('/addNote', (req, res) => {
  const noteData = req.body;
  const newNoteId = noteData.id || (Date.now() + '_' + Math.random().toString(36).substring(2, 6));
  db.set(`notes/${newNoteId}`, noteData);
  db.saveNow();
  res.json({ ok: true, id: newNoteId, message: `Note ID "${newNoteId}" ajoutée.` });
});
```
