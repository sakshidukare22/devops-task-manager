# 🐳 DevOps Task Manager

A **Dockerized Task Manager** web app with a full **CI/CD pipeline** — built as a DevOps portfolio project to demonstrate containerization, orchestration, and automation skills.

![Node.js](https://img.shields.io/badge/Node.js-18-green?logo=node.js)
![Docker](https://img.shields.io/badge/Docker-Containerized-blue?logo=docker)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-purple?logo=github-actions)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green?logo=mongodb)
![Nginx](https://img.shields.io/badge/Nginx-Reverse%20Proxy-009639?logo=nginx)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Running with Docker](#running-with-docker)
- [CI/CD Pipeline](#cicd-pipeline)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [DevOps Skills Demonstrated](#devops-skills-demonstrated)

---

## 🎯 Overview

A full-stack **Task Manager** (CRUD) application designed to showcase core DevOps competencies:

- ✅ **Containerization** — Multi-stage Docker build for optimized images
- ✅ **Orchestration** — Docker Compose managing 3 services (App + DB + Proxy)
- ✅ **CI/CD** — Automated pipeline with lint, test, build, and push stages
- ✅ **Reverse Proxy** — Nginx with gzip compression and security headers
- ✅ **Health Checks** — Application-level and container-level health monitoring
- ✅ **Automated Testing** — Jest + Supertest with in-memory MongoDB

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Docker Compose                    │
│                                                     │
│  ┌──────────┐    ┌──────────────┐    ┌───────────┐ │
│  │  Nginx   │───▶│   Node.js    │───▶│  MongoDB  │ │
│  │ (Port 80)│    │  Express API │    │  (6.0)    │ │
│  │          │    │  (Port 3001) │    │           │ │
│  └──────────┘    └──────────────┘    └───────────┘ │
│   Reverse         App Server          Database     │
│   Proxy           + Static Files      (Persisted)  │
└─────────────────────────────────────────────────────┘
        │
        ▼
   Client Browser
   (Port 80)
```

### CI/CD Pipeline Flow

```
Push to GitHub ──▶ Lint ──▶ Test ──▶ Build Image ──▶ Push to Docker Hub
                   🔍       🧪        🐳              🚀
```

---

## 🛠️ Tech Stack

| Layer       | Technology                     |
|-------------|--------------------------------|
| **Backend** | Node.js 18, Express.js         |
| **Database**| MongoDB 6.0 (Mongoose ODM)     |
| **Frontend**| HTML5, CSS3, Vanilla JavaScript |
| **Container**| Docker (Multi-stage build)     |
| **Orchestration** | Docker Compose           |
| **Proxy**   | Nginx (Alpine)                 |
| **CI/CD**   | GitHub Actions                 |
| **Testing** | Jest, Supertest, MongoDB Memory Server |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Local Development (without Docker)

```bash
# 1. Clone the repository
git clone https://github.com/your-username/devops-task-manager.git
cd devops-task-manager/app

# 2. Install dependencies
npm install

# 3. Start MongoDB locally (must be running)
# mongod --dbpath /data/db

# 4. Start the app
npm start

# 5. Open http://localhost:3001
```

### Run Tests

```bash
cd app
npm test
```

Tests use **MongoDB Memory Server** — no external database needed!

---

## 🐳 Running with Docker

### Build and run with Docker Compose (recommended)

```bash
# Start all services (app + mongodb + nginx)
docker-compose up -d

# View running containers
docker ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

Access the app at **http://localhost** (port 80 via Nginx).

### Build the Docker image standalone

```bash
docker build -t devops-task-manager .
docker run -p 3001:3001 -e MONGO_URI=mongodb://host:27017/taskmanager devops-task-manager
```

---

## ⚙️ CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci-cd.yml`) runs automatically on:
- **Push** to `main` branch
- **Pull Requests** to `main` branch

### Pipeline Stages

| Stage | Description | Trigger |
|-------|-------------|---------|
| 🔍 **Lint** | Runs code linter | Always |
| 🧪 **Test** | Runs Jest tests with in-memory MongoDB | After Lint |
| 🐳 **Build** | Builds Docker image | After Test |
| 🚀 **Push** | Pushes image to Docker Hub | Only on `main` push |

### Required GitHub Secrets

To enable Docker Hub push, add these secrets in your repo settings:

| Secret | Description |
|--------|-------------|
| `DOCKER_USERNAME` | Your Docker Hub username |
| `DOCKER_PASSWORD` | Your Docker Hub access token |

---

## 📡 API Documentation

### Base URL: `/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tasks` | List all tasks |
| `GET` | `/api/tasks?status=pending` | Filter tasks by status |
| `GET` | `/api/tasks/:id` | Get a single task |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/health` | Health check endpoint |

### Example Request

```bash
# Create a task
curl -X POST http://localhost/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Docker", "priority": "high"}'

# Get all tasks
curl http://localhost/api/tasks
```

---

## 📁 Project Structure

```
devops-task-manager/
├── app/
│   ├── server.js              # Express API server
│   ├── package.json           # Dependencies & scripts
│   ├── routes/
│   │   └── tasks.js           # Task CRUD routes
│   ├── models/
│   │   └── task.js            # Mongoose schema
│   ├── public/
│   │   ├── index.html         # Frontend UI
│   │   ├── style.css          # Styling (dark theme)
│   │   └── script.js          # Frontend logic
│   └── __tests__/
│       └── tasks.test.js      # API tests (Jest)
├── nginx/
│   └── default.conf           # Nginx proxy config
├── Dockerfile                 # Multi-stage Docker build
├── docker-compose.yml         # Multi-container setup
├── .dockerignore              # Docker ignore rules
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # CI/CD pipeline
└── README.md                  # This file
```

---

## 🎓 DevOps Skills Demonstrated

| Skill | How It's Used |
|-------|---------------|
| **Docker** | Multi-stage Dockerfile with non-root user, health checks, Alpine base |
| **Docker Compose** | 3-service orchestration with volumes, networks, and health checks |
| **CI/CD** | 4-stage GitHub Actions pipeline (lint → test → build → push) |
| **Nginx** | Reverse proxy with gzip, security headers, and upstream config |
| **Testing** | Automated API tests with Jest, Supertest, and in-memory MongoDB |
| **Security** | Non-root Docker user, security headers, input validation |
| **Networking** | Custom Docker bridge network, container DNS resolution |
| **Persistence** | Named Docker volumes for MongoDB data |

---

## 📝 License

MIT License — feel free to use this project for your own portfolio!

---

**Built with ❤️ by Sakshi Dukare** — as a DevOps learning project
