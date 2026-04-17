# 🚀 Todo API Conteneurisée — TP CI/CD

Une API RESTful de gestion de tâches développée en Node.js/Express, s'appuyant sur PostgreSQL pour la persistance des données et Redis pour la mise en cache. Ce projet démontre les bonnes pratiques de conteneurisation, d'orchestration et de CI/CD.

## 🏗️ Architecture

L'application est découpée en microservices orchestrés via Docker Compose :
- **api** : L'application Node.js (Express), construite avec une image multi-stage légère (< 100 Mo) et exécutée avec un utilisateur non-root.
- **db** : Une base de données PostgreSQL pour la persistance des tâches.
- **redis** : Un cache en mémoire servant à réduire la charge sur la base de données.
- **nginx** : Un reverse proxy redirigeant le trafic HTTP vers l'API.

## ✨ Fonctionnalités & DevOps

- **CRUD complet** sur des tâches (Todo list).
- **Mise en cache** automatique des requêtes de lecture avec invalidation lors des écritures (Redis).
- **Healthcheck complet** sur la route `/health` vérifiant la base de données et le cache.
- **Dockerfile optimisé** pour la production (Multi-stage build, cache des layers).
- **Sécurité et conformité** (vérification des vulnérabilités critiques via Trivy, exécution sécurisée non-root).
- **Pipeline CI/CD complet (GitHub Actions)** :
  - Linter et tests (Jest + Supertest).
  - Build automatique de l'image Docker.
  - Scan de sécurité **Trivy** bloquant en cas de CVE "High" ou "Critical".
  - Push de l'image prête pour la production sur **GHCR** (GitHub Container Registry).

## 🚀 Lancement Local (Développement)

### Prérequis
- [Docker](https://docs.docker.com/get-docker/) et [Docker Compose](https://docs.docker.com/compose/install/) installés.

### Installation

1. Cloner le dépôt :
   ```bash
   git clone <URL_DU_DEPOT>
   cd tp_docker
   ```

2. Configurer les variables d'environnement. Un fichier `.env.example` est fourni :
   ```bash
   cp .env.example .env
   ```
   *(Vous pouvez modifier les valeurs dans le fichier `.env` si nécessaire).*

3. Lancer les services :
   ```bash
   docker compose up --build -d
   ```

4. Tester l'application :
   - Reverse proxy Nginx : `http://localhost:8080`
   - Route de santé : `http://localhost:8080/health`

### Arrêt de l'infrastructure
```bash
docker compose down
```

## 🧪 Tests

Les tests unitaires et les tests d'intégration sont gérés par Jest. Ils testent la validité des endpoints tout en mockant l'accès aux bases de données pour la CI.

```bash
# Installer les dépendances localement
npm install

# Lancer la suite de test avec couverture
npm run test
```

## 📦 Pipeline CI/CD

Chaque Push ou Pull Request sur la branche `main` déclenche le workflow `.github/workflows/ci.yml`.
L'image Docker produite est poussée publiquement sur le GitHub Container Registry et peut être tirée (pulled) sur n'importe quel serveur avec :
```bash
docker pull ghcr.io/<votre_utilisateur_github>/tp_docker:latest
```

---
*Projet réalisé dans le cadre d'un module d'architecture et CI/CD (Master).*
