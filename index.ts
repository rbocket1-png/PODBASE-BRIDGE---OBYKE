# Podbase Automation Bridge

Cette application connecte votre boutique Shopify à l'API Podbase pour automatiser la création de coques personnalisées.

## 🚀 Comment déployer cette application (Méthode Facile)

La méthode la plus simple et gratuite est d'utiliser **Vercel** ou **Netlify**.

### Pré-requis
1. Installez [Node.js](https://nodejs.org/) sur votre ordinateur.
2. Créez un compte sur [GitHub](https://github.com/).

### Étapes
1. **Téléchargez ce code** sur votre ordinateur dans un dossier.
2. Ouvrez un terminal dans ce dossier et lancez `npm install` pour installer les dépendances.
3. Créez un nouveau "Repository" sur GitHub et envoyez-y votre code.
4. Allez sur [Vercel.com](https://vercel.com), connectez-vous avec GitHub.
5. Cliquez sur "Add New Project", sélectionnez votre repository.
6. Cliquez sur "Deploy".
7. Vercel vous donnera une URL (ex: `https://mon-app-podbase.vercel.app`).

## 🔗 Intégration à Shopify

Pour que l'application fonctionne, vous devez créer une "Application personnalisée" dans Shopify.

1. Allez dans **Admin Shopify > Paramètres > Applications et canaux de vente**.
2. Cliquez sur **Développer des applications**.
3. Cliquez sur **Créer une application**. Nommez-la "Podbase Bridge".
4. Cliquez sur **Configurer les champs d'application de l'API Admin**.
5. Cochez les cases suivantes (accès en lecture) :
   - `read_orders` (pour voir les commandes)
   - `read_products` (pour voir les produits)
6. Cliquez sur **Sauvegarder**, puis **Installer l'application**.
7. Dans l'onglet **Identifiants de l'API**, copiez le **Jeton d'accès de l'API Admin** (il commence par `shpat_...`).

## ⚙️ Configuration de l'Application

1. Ouvrez l'URL de votre application déployée (ex: sur Vercel).
2. Allez dans l'onglet **Réglages**.
3. Entrez votre domaine Shopify (ex: `maboutique.myshopify.com`).
4. Collez le **Jeton d'accès** copié à l'étape précédente.
5. Collez votre **Clé API Podbase**.
6. Configurez le Mapping (Lien entre vos SKU Shopify et les ID Podbase).

## ⚠️ Note Technique Importante (CORS)

Comme cette application tourne dans le navigateur, Shopify peut bloquer la connexion directe (Erreur CORS).
Pour contourner cela sans serveur backend complexe :
- **Solution Rapide (Dev)** : Installez une extension Chrome "Allow CORS".
- **Solution Pro** : Il faudra héberger un petit proxy (serveur Node.js) qui fait l'intermédiaire entre cette app et Shopify.
