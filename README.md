# Site web BOKA Mobility Service

Site gratuit de **BOKA Mobility Service** (gestion et audit de flotte automobile, Côte d'Ivoire).
Il s'affiche sur téléphone et ordinateur, il est hébergé gratuitement par **GitHub Pages** et reste en ligne 24h/24, 7j/7.

Adresse du site (après activation) : **https://bokamobilityservice-gif.github.io/boka-mobility-site/**
Espace privé : **https://bokamobilityservice-gif.github.io/boka-mobility-site/admin.html**

---

## 1. Mettre le site en ligne (une seule fois)

1. Sur GitHub, ouvrez le dépôt `boka-mobility-site`.
2. Cliquez sur **Settings** (Paramètres), en haut à droite.
3. Dans le menu de gauche, cliquez sur **Pages**.
4. Sous **Branch**, choisissez **main**, puis **/ (root)**, puis cliquez sur **Save**.
5. Attendez 2 à 5 minutes et rechargez la page : l'adresse du site apparaît en haut.

## 2. Mettre votre WhatsApp, votre Facebook et votre téléphone

Tout se change dans **un seul fichier : `config.js`**.

1. Sur GitHub, cliquez sur le fichier **config.js**.
2. Cliquez sur le **crayon ✏️** (Modifier).
3. Remplacez le texte entre guillemets :
   - `whatsapp` : votre numéro WhatsApp **sans + ni espace**. Exemple : `2250712345678`.
   - `facebook` : l'adresse de votre page Facebook (copiez-la depuis votre navigateur).
   - `telephone`, `email`, `adresse`, `horaires`, `annonce`.
4. Cliquez sur **Commit changes** (en vert). Le site se met à jour en 1 à 2 minutes.

## 3. L'espace privé (gestion)

- Ouvrez `admin.html` (lien « Espace BOKA » en bas du site).
- Mot de passe de départ : **`Boka2026!`** → **changez-le tout de suite** (onglet « Réglages »).
- Vous pouvez : suivre vos clients et demandes, noter vos rendez-vous, voir qui relancer,
  préparer des publications Facebook/WhatsApp, et exporter vos clients vers Excel.
- ⚠️ Les données sont gardées **dans le navigateur de l'appareil utilisé**. Faites une
  sauvegarde chaque semaine (onglet « Sauvegarde »). Pour passer sur un autre appareil :
  téléchargez la sauvegarde, puis « Restaurer » sur l'autre appareil.
- Le mot de passe empêche les visiteurs d'ouvrir l'espace, mais le site est gratuit et
  public : n'y mettez pas d'informations très sensibles (mots de passe bancaires, etc.).

## 4. Comment les clients vous contactent

- Bouton WhatsApp vert sur toutes les pages, formulaire de devis et simulateur d'économies :
  ils ouvrent WhatsApp avec le message **déjà écrit** vers votre numéro.
- Votre page Facebook s'affiche directement dans le site (partie Contact).

## Fichiers

| Fichier | Rôle |
|---|---|
| `config.js` | **Vos informations** (le seul fichier à modifier) |
| `index.html`, `style.css`, `app.js` | Le site public |
| `admin.html`, `admin.css`, `admin.js` | L'espace privé |
| `assets/` | Logo, images et vidéos BOKA 360 |
