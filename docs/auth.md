## Chapitre 3 : Clé serveur (Authentification)

Dans le [Chapitre 2 : Le serveur PapyrusDb (le Backend)](docs/backend.md), tu as découvert le serveur PapyrusDb : ton coffre-fort numérique personnel, installé directement chez toi. Il stocke, organise et synchronise tes notes en toute autonomie.

Mais une question essentielle se pose : **comment s'assurer que seul *toi* (et tes appareils de confiance) puisses accéder à ce coffre, et personne d'autre ?**

C’est là qu’intervient la **clé serveur (serverKey)** !

---

## Ta clé secrète pour accéder au coffre

Imagine un coffre très spécial où tu ranges tous tes documents précieux. Tu ne laisserais pas n’importe qui l’ouvrir, pas vrai ? Il te faut une **clé secrète**, connue uniquement de toi et de tes appareils de confiance.

La `serverKey` dans PapyrusDb, c’est exactement ça : **ta clé maîtresse privée** pour accéder à ton serveur personnel.

### À quoi ça sert ?

Chaque fois que ton application Papyrus (sur téléphone ou tablette) veut interagir avec ton serveur (ajouter une note, récupérer les tiennes, etc.), elle doit prouver son identité. Et cette preuve, c’est la `serverKey`.

**Sans cette clé exacte, aucun appareil ne peut accéder à ton serveur.** C’est la barrière de sécurité qui garantit que personne d’autre ne pourra lire ou modifier tes données.

---

## Qu’est-ce qu’une clé serveur ?

La `serverKey`, c’est une **phrase secrète**, longue et aléatoire (par exemple `aGVsbG90aGV3b3JsZA==`), qui agit comme mot de passe maître pour ton serveur PapyrusDb.

Elle assure trois fonctions essentielles :

* 🔒 **Sécurité** : C’est le premier rempart contre les intrusions. Pas de clé = pas d’accès.
* 🕵️‍♂️ **Confidentialité** : Seuls *tes* appareils peuvent se connecter et synchroniser.
* 🎛️ **Contrôle** : Tu choisis à qui tu donnes cette clé. Personne d’autre ne peut l’inventer ou la deviner.

En résumé : la `serverKey` est la **pierre angulaire de ta sécurité**.

---

## Comment utiliser ta clé serveur

L’objectif ici est de connecter ton application Papyrus à ton propre serveur PapyrusDb auto-hébergé.

### 1. Trouver ta clé serveur

Quand tu lances ton serveur PapyrusDb pour la première fois, une clé unique est automatiquement générée. Elle s'affiche dans le terminal :

```bash
🎉 PapyrusDb est en ligne ! Accédez à son API via http://0.0.0.0:3000
🔑 Votre clé serveur : aGVsbG90aGV3b3JsZA== (Gardez-la SECRÈTE ! Elle permet la connexion à votre serveur)
```

> 💡 **Note** : cette clé est aussi stockée dans le fichier `config.js`, au cas où tu perds le message du terminal.

---

### 2. Configurer l’app Papyrus

Maintenant que tu as ta clé et l’adresse du serveur (`http://0.0.0.0:3000` par exemple), il faut les rentrer dans ton application Papyrus :

1. Ouvre les **paramètres**.
2. Cherche la partie "Sauvegarde distante".
3. Tu verras deux champs à remplir :

   * **URL du serveur** : entre l’adresse de ton serveur (par ex. `http://192.168.1.42:3000`)
   * **Clé serveur** : colle ici la `serverKey` récupérée plus tôt
4. Enregistre les paramètres.

L’app Papyrus peut maintenant trouver ton coffre… et elle a la clé pour l’ouvrir !

---

### 3. Connecter plusieurs appareils

Tu veux synchroniser entre ton téléphone, ta tablette, ton PC ? Facile.

**Utilise la *même* URL de serveur et la *même* `serverKey` sur chaque appareil**. Ils seront alors tous connectés à la même base de notes, de manière sécurisée et synchronisée.

---

## Comment fonctionne la clé serveur dans PapyrusDb (le videur du serveur)

Regardons un peu les coulisses : comment ton serveur vérifie que tu as la bonne clé ?

Imagine que la `serverKey` est un **badge d'accès**. À chaque requête de ton app, ce badge est présenté à l’entrée. Là, un "videur" vérifie que la clé est bonne avant de laisser passer la requête vers le cœur du serveur.

### Diagramme de séquence

```mermaid
sequenceDiagram
    participant Application Papyrus
    participant Videur (Middleware Auth)
    participant Noyau du serveur
    participant Coffre de données

    Application Papyrus->>Videur (Middleware Auth): "Voici ma requête... et ma clé serveur !"
    Videur (Middleware Auth)->>Videur (Middleware Auth): Vérifie si la clé correspond à celle attendue
    Videur (Middleware Auth)-->>Noyau du serveur: "Clé valide ! Laisse passer."
    Noyau du serveur->>Coffre de données: Effectue l'action demandée (ex : enregistrer une note)
    Coffre de données-->>Noyau du serveur: Réponse de l’action
    Noyau du serveur-->>Application Papyrus: Succès de la requête
```

Si la clé est incorrecte, le videur bloque immédiatement la requête avec un message "Accès refusé".

---

## Un peu de code pour les curieux

Dans le fichier `server.js`, cette vérification est réalisée via un *middleware Express* :

```javascript
// server.js (Vérification d’authentification)
app.use((req, res, next) => {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: "Authentication Required." });
  }
  const token = auth.split(' ')[1];
  if (token === config.serverKey) {
    return next(); // Clé correcte, on laisse passer
  }
  return res.status(403).json({ ok: false, error: "Invalid Server Key." });
});
```

📌 **Décryptage rapide** :

* `req.headers['authorization']` : récupère l’en-tête d’autorisation envoyé par ton app.
* Le format attendu est : `Bearer aGVsbG90aGV3b3JsZA==`
* Si l’en-tête est absent ou mal formé ➜ erreur 401 (non authentifié)
* Si la clé est mauvaise ➜ erreur 403 (accès interdit)
* Si la clé est bonne ➜ on appelle `next()` et la requête continue