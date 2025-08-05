## PapyrusDb : un coffre-fort numérique, rien qu’à toi

```mermaid
flowchart TD
    subgraph "🧠 Serveur PapyrusDb"
        A1["🔐 Clé d'authentification\n(Générée à l'installation)"]
        A2["🗂️ Notes & catégories\n(Modèle de données structuré)"]
        A3["🔁 Synchronisation douce\n(Mise à jour sans perte)"]
        A4["💾 Stockage JSON\n(Format léger, clair et portable)"]
        A5["🌐 API REST\n(Pour interagir avec le serveur)"]
    end

    C1["📱 Appareil client (téléphone, navigateur...)"]
    C2["📲 Un autre appareil connecté"]
    C1 -- "Envoie une requête avec la clé" --> A5
    C2 -- "Fait la même chose" --> A5
    A5 --> A1
    A5 --> A2
    A5 --> A3
    A3 --> A4
```

---

## 👋 Bienvenue

PapyrusDb est une application open-source qui transforme ton ordinateur ou ton serveur en un **coffre-fort personnel pour tes notes**.
Contrairement aux solutions grand public, ici **tu héberges toi-même** le backend, ce qui signifie que **personne d'autre n’a accès à tes données.**

Tu veux consulter tes notes depuis ton téléphone, ton PC portable, ou même ton navigateur ?
**Pas de souci.** Grâce à un système de **synchronisation intelligente**, tous tes appareils restent à jour — de façon fluide, sécurisée, et surtout **privée**.

Et le meilleur ? C’est que tout est pensé pour être **simple à installer, léger à exécuter**, et **agréable à utiliser**.

---

## 🧭 Philosophie du projet

PapyrusDb repose sur trois convictions fondamentales :

### 1. 🔒 La souveraineté des données

Tu ne devrais pas avoir à faire confiance à une plateforme tierce pour stocker ce que tu écris.
**Tes notes t’appartiennent**, point final.

### 2. ⚙️ La simplicité technique

Pas de base de données compliquée à installer.
Tout repose sur des **fichiers JSON**, et une **API REST** documentée.

### 3. 🧘 La sécurité douce

Quand tu supprimes une note, elle n’est pas effacée immédiatement.
PapyrusDb utilise une stratégie dite de **"suppression douce"** : la note est marquée comme supprimée, mais toujours stockée en arrière-plan — juste au cas où.

---

## 🎯 À qui s’adresse PapyrusDb ?

### 🧑‍💻 Pour les développeurs

Tu cherches une **base de notes privée** à intégrer dans ton app ou projet personnel ?
PapyrusDb est modulaire, lisible et facile à connecter via son API.

### 🧠 Pour les curieux et bidouilleurs

Tu aimes héberger toi-même tes outils (Nextcloud, Home Assistant, etc.) ?
Ajoute PapyrusDb à ta collection : c’est léger, autonome, et **facile à déployer**.

### 🚫 Pour ceux qui en ont marre du cloud

Tu veux une alternative aux Evernote, Notion et Google Keep qui **ne te vole pas tes données** ?
Bienvenue chez PapyrusDb.

---

## En résumé

**PapyrusDb**, c’est :

* ✅ Une **appli de notes** puissante mais simple
* ✅ **Synchronisée** sur tous tes appareils
* ✅ **Auto-hébergée** en quelques minutes
* ✅ **Sécurisée** avec ta propre clé d’accès
* ✅ Basée sur des **fichiers JSON lisibles**
* ✅ Avec une **API REST** claire et extensible
