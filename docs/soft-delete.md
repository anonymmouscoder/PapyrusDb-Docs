## Chapitre 6 : Le mécanisme de synchronisation (suppression douce)

Dans le [chapitre précédent](05_database_layer__json_storage__.md), tu as découvert comment tes précieuses notes sont stockées dans ton serveur PapyrusDb, sous forme de simples fichiers JSON. Un peu comme un classeur personnel numérique, bien rangé, à toi seul.

Mais alors…
💭 *Que se passe-t-il quand tu décides de supprimer une note ?*
Est-ce qu’elle disparaît aussitôt du serveur, comme par magie ?
Et surtout : si tu utilises Papyrus sur plusieurs appareils (ton téléphone, ta tablette, ton ordi…) et que l’un d’eux est hors ligne au moment de la suppression, comment garder tout en ordre, sans rien perdre ?

C’est là que le système de **suppression douce (Soft Deletion)** entre en jeu. C’est une mécanique bien pensée, qui garantit que toutes tes données restent cohérentes **sur tous tes appareils**, même quand tu supprimes quelque chose.

---

## Le casse-tête de la suppression sur plusieurs appareils

Imaginons la situation suivante :

* Tu supprimes une note sur ton **téléphone** ;
* Ta **tablette** est hors ligne ;
* Ton **ordinateur** est en ligne et se synchronise aussitôt.

Si le serveur supprimait immédiatement la note pour de bon…
Quand ta tablette se reconnecterait, elle verrait encore cette note.
Pire : en se synchronisant, elle risquerait de l’envoyer **de nouveau** au serveur, la ressuscitant sans le vouloir ! Résultat : désordre, incohérence, et une bonne dose de frustration.

C’est un problème classique quand plusieurs appareils doivent rester en phase. Il faut donc une solution plus futée.

---

## La suppression douce : la salle d’attente des notes supprimées

Plutôt que de tout effacer sur le champ, PapyrusDb utilise ce qu’on appelle une **suppression douce**.

🪑 Imagine : au lieu de jeter une note à la corbeille, on la place temporairement dans une **salle d’attente** invisible. Voici comment ça fonctionne :

1. **Marquée comme supprimée** : La note reçoit un drapeau spécial : `isDeleted: true` ;
2. **Appareil à l’origine ?** : Le serveur enregistre *quel appareil* a demandé la suppression, via `deleteSession` (un identifiant de session unique) ;
3. **En attente de validation** : La note reste présente dans le fichier JSON du serveur, mais elle est masquée dans l’appli ;
4. **Synchronisation complète** : Ce n’est **qu’une fois que tous tes appareils connectés ont vu la note supprimée** que le serveur se permet de la retirer définitivement.

C’est un processus en deux étapes :
**D’abord on marque, puis on efface pour de bon**. Et c’est cette prudence qui évite les catastrophes.

---

## Pourquoi c’est indispensable ?

Voici les avantages concrets de ce mécanisme :

* ✅ **Pas de perte de données accidentelle** : Un appareil hors ligne ne rate pas l’info — il recevra la suppression à son retour ;
* 🔄 **Cohérence garantie** : Tous tes appareils finiront par être d’accord sur ce qui a été supprimé ou non ;
* 🛠️ **Récupération possible (manuelle)** : Même si Papyrus ne propose pas un bouton “Annuler la suppression”, un utilisateur expérimenté pourrait modifier `isDeleted: false` pour réactiver une note avant qu’elle ne disparaisse complètement ;
* 🌐 **Gestion fluide des appareils déconnectés** : Ton écosystème Papyrus reste robuste même avec des coupures de connexion.

---

## Visualisation complète : scénario réel

Voici un exemple très concret illustré en diagramme (Mermaid) :

```mermaid
sequenceDiagram
    participant User
    participant Papyrus App (Phone)
    participant PapyrusDb Server
    participant Papyrus App (Tablet)
    participant Your Data Vault (JSON File)

    User->>Papyrus App (Phone): "Supprimer la note A"
    Papyrus App (Phone)->>PapyrusDb Server: Requête /deleteNote/A (avec session XYZ)
    PapyrusDb Server->>Your Data Vault (JSON File): Marque Note A : isDeleted=true, deleteSession=XYZ
    Your Data Vault (JSON File)-->>PapyrusDb Server: Note A marquée supprimée
    PapyrusDb Server-->>Papyrus App (Phone): Confirmation suppression douce

    Note over Papyrus App (Tablet): Tablette hors ligne, ne connaît pas encore la suppression.

    Papyrus App (Tablet)->>PapyrusDb Server: Synchronisation /getAll lors de la reconnexion
    PapyrusDb Server->>Your Data Vault: Retourne toutes les notes (dont A avec isDeleted=true)
    PapyrusDb Server-->>Papyrus App (Tablet): Envoie Note A marquée supprimée
    Note over Papyrus App (Tablet): La tablette supprime la note localement.

    Papyrus App (Phone)->>PapyrusDb Server: Re-synchronisation
    PapyrusDb Server->>Your Data Vault: Supprime définitivement Note A
    PapyrusDb Server-->>Papyrus App (Phone): Confirmation suppression permanente
```

En résumé : **tant que tous les appareils n’ont pas pris en compte la suppression, la note reste “vivante mais invisible”.**

---

## Plongée côté serveur : `/deleteNote/:id`

Voici un extrait de code simplifié du serveur, pour mieux comprendre comment tout cela est géré dans le backend :

```js
app.delete('/deleteNote/:id', (req, res) => {
  const { id } = req.params;
  const p = req.query.deleteforever === 'true'; // Suppression définitive ?
  const s = req.query.session; // ID de session

  if (!db.has(`notes/${id}`))
    return res.status(404).json({ ok: false, error: 'Note non trouvée.' });

  const n = db.get(`notes/${id}`);

  if (p) {
    if (s && n.deleteSession && s === n.deleteSession)
      return res.json({ ok: false, ignored: true, reason: 'Même session, action ignorée.' });

    db.delete(`notes/${id}`);
    db.saveNow();
    return res.json({ ok: true, deleted: 'permanent', message: `Note ID "${id}" supprimée.` });
  }

  n.isDeleted = true;
  n.deleteSession = s || null;
  db.set(`notes/${id}`, n);
  db.saveNow();
  res.json({ ok: true, deleted: 'soft', message: `Note ID "${id}" marquée supprimée.` });
});
```

🧠 Points clés à retenir :

* `isDeleted = true` → c’est **le cœur de la suppression douce** ;
* `deleteforever = true` → utilisé **seulement** lorsque tous les appareils ont validé la suppression ;
* `session` → identifie *quel appareil* a demandé la suppression, essentiel pour le suivi.

---

## Rôle de `normalizeNote` (rappel du chapitre 1)

Tu te souviens du chapitre 1 sur le modèle de données ? La fonction `normalizeNote` joue un rôle vital pour que chaque note ait toujours une structure complète et cohérente :

```js
const normalizeNote = (note) => {
  return {
    isDeleted: !!note.isDeleted,
    deleteSession: note.deleteSession || null
  };
};
```

Elle s’assure que `isDeleted` est toujours bien un booléen (`true` ou `false`), et que `deleteSession` est bien défini. C’est grâce à cette rigueur que le mécanisme de synchronisation reste fiable.

---

## En résumé

> PapyrusDb ne supprime jamais *tout de suite*.
> Il **attend que tout le monde soit au courant**.

C’est cette stratégie patiente, fiable et bien pensée qui fait toute la force du système de synchronisation. Elle te protège contre les oublis, les conflits, les suppressions trop rapides.
Et surtout, elle t’offre une tranquillité d’esprit : même quand un appareil est offline, **tu restes maître de tes données**.
