## Chapitre 1 : Notes et Catégories (Modèle de données)

Imagine que tu ouvres un tout nouveau carnet numérique. Avant même d’écrire ton premier mot, une question se pose : **qu’est-ce qu’une "note"**, exactement ? Et surtout, **comment les organiser pour ne pas t’y perdre** ?

C’est précisément ce que ce chapitre explore : la structure de base de Papyrus, le plan technique sur lequel repose toute ton expérience de prise de notes. On peut le voir comme une **carte d’identité** pour chaque note ou catégorie : ce qu’elle doit contenir, comment elle est stockée, comment elle circule entre ton application Papyrus et le serveur PapyrusDb.

---

## Une Note, c’est quoi ?

Au fond, une **note**, c’est juste une information que tu veux retenir. Comme une page de carnet.
Mais dans Papyrus, chaque note suit une structure bien définie :

* **`id`** : un identifiant unique, comme un numéro de série, pour ne jamais confondre deux notes.
* **`title`** : un petit titre qui résume le contenu.
* **`content`** : le texte complet de ta note — idées, listes, réflexions, c’est ici que ça se passe.
* **`timestamp`** : la date de création ou de dernière modification.
* **`category`** : pour regrouper les notes par thème (on y revient juste après).
* **`pinned`** : une option pour "épingler" une note en haut de la liste.
* **`protected`** : si la note contient des infos sensibles, tu peux la marquer comme protégée.
* **`password`** : un mot de passe (chiffré **côté app**, bien sûr) pour déverrouiller les notes protégées.
* **`isDeleted`** : un drapeau caché qui indique si la note est "supprimée" (on parle ici de **suppression douce**).
* **`deleteSession`** : trace quel appareil a demandé cette suppression.

---

## Et une Catégorie ?

Si les **notes** sont des pages, alors les **catégories**, ce sont les intercalaires.
Elles servent à organiser ton carnet numérique, pour t’y retrouver facilement.

Chaque catégorie suit aussi un petit plan :

* **`name`** : le nom de la catégorie (ex. : "Travail", "Recettes").
* **`icon`** : une icône pour la reconnaître visuellement.
* **`color`** : une couleur d’arrière-plan pour les distinguer.
* **`userDefined`** : un indicateur pour savoir si tu l’as créée toi-même ou si elle vient par défaut.
* **`isDeleted`** et **`deleteSession`** : même logique que pour les notes.

---

## Pourquoi un "modèle de données" ?

Imagine que tu construis une maison. Tu ne vas pas poser les briques au hasard. Il te faut un **plan**.
Le modèle de données, c’est ce plan, mais pour l’information.

Il permet de répondre à des questions simples mais essentielles :

* Une note a-t-elle toujours besoin d’un titre ? d’une date ?
* Une catégorie peut-elle exister sans icône ?
* Que se passe-t-il si une info est manquante ?

Ce modèle garantit :

* ✅ **Cohérence** : toutes tes notes et catégories ont la même structure, quel que soit l’appareil.
* 💡 **Clarté** : ton application sait exactement quoi envoyer au serveur, et inversement.
* 🔐 **Fiabilité** : tes données ne se perdent pas dans des formats bancals ou mal construits.

---

## Comment PapyrusDb applique ce modèle

Voyons ce qui se passe quand tu crées une nouvelle note.

```mermaid
sequenceDiagram
    participant Utilisateur
    participant Application Papyrus
    participant Modèle de données (Blueprint)
    participant Serveur PapyrusDb

    Utilisateur->Application Papyrus: "Je veux créer une note !"
    Application Papyrus->Modèle de données (Blueprint): "À quoi doit ressembler une note ?"
    Modèle de données (Blueprint)-->Application Papyrus: "Une note doit avoir : Titre, Contenu, Catégorie, etc."
    Note over Application Papyrus: L'application prépare la note selon le modèle.
    Application Papyrus->Serveur PapyrusDb: "Enregistre cette note, elle est conforme."
    Serveur PapyrusDb-->Application Papyrus: "Note enregistrée !"
```

Comme tu peux le voir, le **modèle de données** guide ton application pour qu’elle envoie au serveur des informations bien formées.
Et le serveur, lui, **vérifie et complète** si besoin.

---

## Contrôle qualité côté serveur

Dans le code de `PapyrusDb` (fichier `server.js`), des fonctions de "normalisation" veillent au grain. Elles s’assurent qu’aucune note ou catégorie ne soit malformée.

Par exemple :

```javascript
// server.js
const normalizeNote = (note) => {
  const content = note.content || '';
  return {
    id: note.id,
    title: note.title || content.substring(0, 60).trim() + (content.length > 60 ? '...' : ''),
    content: content || 'Pas de contenu',
    timestamp: note.timestamp || new Date().toISOString(),
    category: note.category || 'Général',
    // ... autres champs traités de manière similaire
  };
};
```

Cette fonction **remplit automatiquement les champs manquants** : pas de titre ? Il en génère un depuis le contenu. Pas de date ? Il en crée une.
Résultat : tes données restent **propres et fiables**, même si l’appli oublie quelque chose.

Et pour les catégories :

```javascript
// server.js
const normalizeCategory = (cat) => ({
  name: cat.name,
  icon: cat.icon || 'ri-folder-line',
  color: cat.color || 'bg-gray-500',
  userDefined: typeof cat.userDefined === 'boolean' ? cat.userDefined : true,
  // ... idem pour isDeleted, deleteSession
});
```

Même principe : l’icône, la couleur, le statut sont toujours présents. Même si tu n’y penses pas.

---

## En résumé

Tu viens de découvrir les **briques de base** de PapyrusDb : les **Notes** et les **Catégories**.
Ce sont comme des pages et des intercalaires, mais numériques, structurés, solides.

Et tout repose sur un **modèle de données** bien pensé, qui garantit que chaque élément a la bonne forme, au bon moment, au bon endroit.
