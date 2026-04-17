# ============= STAGE 1 : Builder =============
FROM node:20-alpine AS builder

WORKDIR /app

# Optimisation du cache : on copie les fichiers package.json en premier
COPY package*.json ./

# On installe toutes les dépendances (y compris dev pour un éventuel lint/test/build)
RUN npm ci

# On copie tout le code source
COPY . .

# On supprime les dépendances de développement pour ne garder que la production
# Cela nous permettra de créer une image très légère après
RUN npm prune --production

# ============= STAGE 2 : Production =============
FROM node:20-alpine AS production

WORKDIR /app

# Suppression de npm, yarn et corepack pour éviter les CVE liées à ces outils
RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /opt/yarn* \
           /usr/local/bin/yarn* \
           /usr/local/bin/corepack \
           /usr/local/lib/node_modules/corepack

# Création d'un utilisateur non-root pour la sécurité
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copie des fichiers vitaux 
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src

# Ajustement des permissions 
RUN chown -R appuser:appgroup /app

# Variables d'environnement par défaut
ENV NODE_ENV=production
ENV PORT=3000

# On bascule sur l'utilisateur restreint
USER appuser

EXPOSE 3000

# Commande de démarrage
CMD ["node", "src/server.js"]
