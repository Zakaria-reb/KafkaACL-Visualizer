# KafkaACL Visualizer

## Démo

<video src="https://github.com/user-attachments/assets/1ee0efaf-e765-499f-9e9b-33a69dd12031" controls autoplay loop muted width="100%"></video>

Interface web pour visualiser, analyser et surveiller les ACL Apache Kafka.

**Stack** : React (Vite) + Flask + confluent-kafka + Docker

---

## Architecture

```
React (Vite) + Nginx  →  Flask REST API  →  Kafka AdminClient  →  Kafka Cluster
     :3000                   :5000                                    :9092 / :29092
```

---

## Structure du projet

```
KafkaACLVisualizer/
│
├── docker-compose.yml          ← orchestration complète
├── seed_acls.sh                ← script demo (topics + ACL)
│
├── backend/
│   ├── app.py                  ← Flask API (routes)
│   ├── kafka_service.py        ← AdminClient, ACL, Topics, Alertes
│   ├── requirements.txt
│   └── Dockerfile
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── .env                    ← VITE_API_URL
    ├── nginx.conf
    ├── Dockerfile
    └── src/
        ├── main.jsx
        ├── App.jsx             ← navigation tabs
        ├── hooks/
        │   └── useFetch.js     ← hook générique
        ├── services/
        │   └── api.js          ← toutes les fonctions API
        └── components/
            ├── SummaryCards.jsx
            ├── ACLTable.jsx    ← tableau filtrable
            ├── AlertsPanel.jsx ← alertes sécurité
            ├── TopicsPanel.jsx ← liste + création topics
            └── ACLGraph.jsx    ← graphe ReactFlow
```

---

## Prérequis

| Outil | Version |
|-------|---------|
| Docker Desktop | 4.x+ |
| Node.js | 18+ (dev local seulement) |
| Python | 3.11+ (dev local seulement) |

---

## Démarrage rapide (Docker)

```bash
# 1. Cloner / créer le projet
cd KafkaACLVisualizer

# 2. Lancer toute la stack
docker compose up --build

# 3. Attendre que Kafka soit prêt (~30s), puis seeder des données demo
bash seed_acls.sh

# 4. Ouvrir l'interface
open http://localhost:3000
```

URLs :

| Service | URL |
|---------|-----|
| Frontend React | http://localhost:3000 |
| Backend Flask  | http://localhost:5000 |
| Kafka (interne)| kafka:9092 |
| Kafka (externe)| localhost:29092 |

---

## Développement local (sans Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Kafka doit tourner dans Docker
docker compose up zookeeper kafka -d

export KAFKA_BOOTSTRAP_SERVERS=localhost:29092
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## API Flask

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | /health | Santé du service |
| GET | /api/acls | Toutes les ACL |
| GET | /api/topics | Liste des topics |
| POST | /api/topics | Créer un topic |
| GET | /api/alerts | Alertes sécurité |
| GET | /api/summary | Dashboard résumé |

### Exemple réponse `/api/acls`

```json
[
  {
    "principal":     "User:alice",
    "host":          "*",
    "operation":     "READ",
    "permission":    "ALLOW",
    "resource_type": "TOPIC",
    "resource_name": "orders",
    "pattern_type":  "LITERAL"
  }
]
```

### Exemple réponse `/api/alerts`

```json
[
  {
    "severity": "CRITICAL",
    "rule":     "WILDCARD_PRINCIPAL",
    "message":  "Wildcard principal 'User:*' has ALL on TOPIC 'orders'",
    "acl":      { ... }
  }
]
```

### Créer un topic

```bash
curl -X POST http://localhost:5000/api/topics \
  -H "Content-Type: application/json" \
  -d '{"name": "my-topic", "partitions": 3}'
```

---

## Ajouter des ACL manuellement

```bash
# Entrer dans le container Kafka
docker exec -it kafka bash

# Ajouter une règle
kafka-acls \
  --bootstrap-server localhost:9092 \
  --add \
  --allow-principal User:alice \
  --operation READ \
  --topic orders

# Voir toutes les règles
kafka-acls \
  --bootstrap-server localhost:9092 \
  --list

# Supprimer une règle
kafka-acls \
  --bootstrap-server localhost:9092 \
  --remove \
  --allow-principal User:alice \
  --operation READ \
  --topic orders
```

---

## Pourquoi deux listeners Kafka ?

Kafka dans Docker a deux adresses réseau :

```
PLAINTEXT://kafka:9092       ← réseau interne Docker (Flask → Kafka)
PLAINTEXT_HOST://localhost:29092 ← réseau externe (ton PC → Kafka)
```

Sans les deux, soit Flask ne peut pas joindre Kafka, soit les outils externes (kafkacat, etc.) ne peuvent pas se connecter.

---

## Pourquoi AdminClient et pas subprocess ?

| subprocess kafka-acls | AdminClient confluent-kafka |
|----------------------|----------------------------|
| Commande CLI — absente dans Flask | API Python officielle |
| Parse du texte fragile | Objets Python typés |
| Pas d'erreurs structurées | Exceptions KafkaException |
| Dépend de la version du CLI | Compatibilité garantie |

---

## Alertes sécurité

Le système détecte automatiquement :

| Règle | Sévérité | Description |
|-------|----------|-------------|
| WILDCARD_PRINCIPAL | CRITICAL | `User:*` — accès pour tout le monde |
| ALL_OPERATIONS | HIGH | Permission `ALL` — accès total |
| EXPLICIT_DENY | MEDIUM | Règle DENY explicite à vérifier |
| HOST_RESTRICTED | LOW | ACL limitée à un host spécifique |

---

## Variables d'environnement

### Backend

| Variable | Défaut | Description |
|----------|--------|-------------|
| KAFKA_BOOTSTRAP_SERVERS | localhost:29092 | Adresse Kafka |
| FLASK_ENV | production | Mode Flask |

### Frontend

| Variable | Défaut | Description |
|----------|--------|-------------|
| VITE_API_URL | http://localhost:5000 | URL de l'API Flask |

Pour Docker avec une URL différente :

```bash
docker build --build-arg VITE_API_URL=http://mon-api.com ./frontend
```

---

## Fonctionnalités

- ✅ Tableau ACL filtrable (principal, opération, permission)
- ✅ Graphe de visualisation principal → topic (ReactFlow)
- ✅ Alertes sécurité automatiques (CRITICAL / HIGH / MEDIUM / LOW)
- ✅ Liste des topics avec nombre de partitions
- ✅ Création de topics depuis l'interface
- ✅ Dashboard résumé (total ACL, topics, alertes, principals)
- ✅ Retry automatique si Kafka démarre lentement
- ✅ Gestion d'erreurs complète (backend + frontend)

---

## Pour aller plus loin

- [ ] Auth JWT (protéger l'API admin)
- [ ] WebSocket pour mises à jour temps réel
- [ ] Export PDF des rapports d'audit
- [ ] Historique des ACL (comparer avant/après)
- [ ] Support SASL/SSL pour Kafka sécurisé
- [ ] Cache Redis pour éviter trop de requêtes Kafka
- [ ] Pagination pour les gros clusters
