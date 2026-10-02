# 🏋️ AI-Powered Fitness Platform

> A production-deployed fitness platform built with Spring Boot Microservices, React, Keycloak, RabbitMQ, PostgreSQL, MongoDB, Docker, Azure, and Cloudflare.

🌐 **Live Application:** https://purnafitnes.me  
🔗 **API:** https://api.purnafitnes.me

## 📌 Overview

The AI-Powered Fitness Platform started as a backend project and evolved into a complete production-deployed distributed application.

The platform uses a microservices architecture with centralized configuration, service discovery, API routing, authentication, messaging, multiple databases, a React frontend, containerization, and cloud deployment.

### Main components

- Spring Cloud Config Server
- Eureka Service Discovery
- Spring Cloud Gateway
- User Service
- Activity Service
- AI Service
- Keycloak authentication
- RabbitMQ messaging
- PostgreSQL
- MongoDB Atlas
- React + Vite frontend
- Docker
- Azure Container Registry
- Azure Container Instances
- Cloudflare

---

# 🏗️ System Architecture

```mermaid
flowchart TB
    U[User / Browser]
    CF[Cloudflare]
    FE[React Frontend]
    KC[Keycloak]
    GW[Spring Cloud Gateway]
    EU[Eureka Server]
    CS[Config Server]
    US[User Service]
    AS[Activity Service]
    AI[AI Service]
    PG[(Azure PostgreSQL)]
    MG[(MongoDB Atlas)]
    RMQ[RabbitMQ]

    U --> CF
    CF --> FE
    CF --> GW
    CF --> KC

    FE --> GW
    FE --> KC

    GW --> EU
    GW --> US
    GW --> AS
    GW --> AI

    CS --> US
    CS --> AS
    CS --> AI
    CS --> GW

    US --> EU
    AS --> EU
    AI --> EU

    US --> PG
    AS --> MG
    AI --> MG

    US <--> RMQ
    AS <--> RMQ
    AI <--> RMQ
```

---

# 🔄 Request Flow

```text
Browser
   ↓
https://purnafitnes.me
   ↓
Cloudflare
   ↓
https://api.purnafitnes.me
   ↓
Spring Cloud Gateway :8080
   ↓
Eureka Service Discovery
   ├── User Service :8081
   ├── Activity Service :8082
   └── AI Service :8083
```

The Gateway provides a single public API entry point instead of exposing every microservice directly to the frontend.

---

# 🧩 Microservices

| Service | Port | Responsibility |
|---|---:|---|
| Config Server | 8888 | Centralized configuration |
| Eureka Server | 8761 | Service discovery |
| API Gateway | 8080 | Routing, security and CORS |
| User Service | 8081 | User-related operations |
| Activity Service | 8082 | Fitness activity operations |
| AI Service | 8083 | AI/recommendation functionality |
| Keycloak | 8443 | Authentication and authorization |
| RabbitMQ | 5672 | Message broker |

---

# ⚙️ Config Server

Spring Cloud Config Server provides centralized configuration for the microservices.

```text
                 Config Server
                      │
          ┌───────────┼───────────┐
          ↓           ↓           ↓
     User Service Activity Service AI Service
```

This avoids maintaining duplicated configuration across every service.

---

# 🔎 Eureka Service Discovery

Eureka provides service registration and discovery.

```text
User Service ─────┐
Activity Service ─┼──→ Eureka Server
AI Service ───────┘
                       ↑
                       │
                 API Gateway
```

This removes the need to hardcode service locations throughout the application.

---

# 🚪 API Gateway

The Spring Cloud Gateway acts as the main entry point for backend requests.

Current route structure:

```text
/api/users/**           → User Service
/api/activities/**      → Activity Service
/api/recommendations/** → AI Service
```

The Gateway also provides:

- JWT validation
- CORS handling
- Request routing
- Service discovery integration

---

# 🔐 Authentication & Security

Authentication is implemented using **Keycloak** with OAuth2 Authorization Code Flow and PKCE.

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Keycloak
    participant Gateway
    participant Service

    User->>Frontend: Open application
    Frontend->>Keycloak: Login + PKCE
    Keycloak-->>Frontend: Authorization code
    Frontend->>Keycloak: Exchange code for tokens
    Keycloak-->>Frontend: Access token
    Frontend->>Gateway: API request + Bearer token
    Gateway->>Gateway: Validate JWT
    Gateway->>Service: Forward authenticated request
    Service-->>Gateway: Response
    Gateway-->>Frontend: API response
```

### Security technologies

- Keycloak
- OAuth2
- PKCE
- JWT
- Spring Security

---

# 📨 RabbitMQ

RabbitMQ provides a messaging layer for asynchronous communication.

```text
Producer
   ↓
RabbitMQ
   ↓
Consumer
```

Using a message broker allows components to communicate without requiring every interaction to be a direct synchronous HTTP request.

---

# 🗄️ Database Architecture

### PostgreSQL

Used for relational user-service data.

```text
User Service
     ↓
Azure PostgreSQL
```

### MongoDB Atlas

Used for document-oriented activity and AI-related data.

```text
Activity Service ──→ MongoDB Atlas
AI Service        ──→ MongoDB Atlas
```

---

# 🎨 Frontend

The frontend is built using:

- React
- Vite
- JavaScript
- HTML/CSS
- REST API integration
- Keycloak authentication

The production frontend is served through Nginx inside a Docker container.

---

# 🐳 Docker

The application components are containerized.

```text
Source Code
    ↓
Docker Build
    ↓
Container Image
    ↓
Azure Container Registry
    ↓
Azure Container Instance
```

---

# ☁️ Azure Deployment

The production application is deployed using Microsoft Azure.

### Azure services

- Azure Container Registry
- Azure Container Instances
- Azure Database for PostgreSQL

The microservices and supporting components run as containers.

---

# 🌐 Custom Domain & HTTPS

Production domains:

| Purpose | Domain |
|---|---|
| Frontend | `https://purnafitnes.me` |
| API Gateway | `https://api.purnafitnes.me` |
| Keycloak | `https://auth.purnafitnes.me` |

Cloudflare is used for DNS, HTTPS, custom domains, and origin routing.

---

# 🛡️ CORS & Production Networking

The production frontend runs on:

```text
https://purnafitnes.me
```

and communicates with:

```text
https://api.purnafitnes.me
```

The Gateway is configured to handle browser preflight requests and allow the production frontend origin.

Example:

```text
OPTIONS /api/activities

Origin:
https://purnafitnes.me
```

---

# 🧠 Major Engineering Challenges & Solutions

| Challenge | Solution |
|---|---|
| Understanding microservice communication | Eureka + API Gateway |
| Centralized configuration | Spring Cloud Config |
| Routing multiple services | Spring Cloud Gateway |
| Authentication | Keycloak + OAuth2 + PKCE |
| Asynchronous messaging | RabbitMQ |
| Cloud deployment | Docker + Azure |
| HTTPS | Cloudflare + certificates |
| Browser CORS errors | Spring Security + Gateway CORS |
| Cloudflare 522 | Origin Rule routing API traffic to Gateway port 8080 |
| Production frontend variables | Corrected Docker/Vite production build configuration |
| Keycloak production redirect error | Added production redirect URI and web origin |

One of the most valuable parts of the project was debugging issues that only appeared after moving from local development to a real production environment.

---

# 🔧 Local Development

## Prerequisites

- Java
- Maven
- Node.js
- npm
- Docker
- PostgreSQL
- MongoDB
- RabbitMQ
- Keycloak
- Git

## Clone

```bash
git clone https://github.com/purnakoppadi/ai-powered-fitness-platform.git
cd ai-powered-fitness-platform
```

## Backend

Start each required Spring Boot service using its normal Maven workflow:

```bash
mvn spring-boot:run
```

Start infrastructure and dependencies required by your local configuration before dependent services.

## Frontend

```bash
cd fitness-app-frontend
npm install
npm run dev
```

---

# 🔑 Environment Variables

Secrets and credentials are intentionally not stored in this repository.

Typical configuration includes:

```env
DATABASE_URL=
MONGODB_URI=
KEYCLOAK_URL=
KEYCLOAK_JWK_URI=
FRONTEND_CORS_ORIGIN=
VITE_API_URL=
VITE_KEYCLOAK_AUTH_URL=
VITE_KEYCLOAK_TOKEN_URL=
VITE_REDIRECT_URI=
```

> Never commit passwords, private keys, access tokens, database credentials, or cloud credentials to GitHub.

---

# 📂 Project Structure

```text
AI-Powered Fitness Project/
│
├── configserver/
├── eureka/
├── gateway/
├── userservice/
├── activityservice/
├── aiservice/
├── keycloak/
├── fitness-app-frontend/
│
├── .gitignore
└── README.md
```

---

# 🚀 Production Deployment Flow

```text
Developer
   ↓
GitHub
   ↓
Docker Build
   ↓
Azure Container Registry
   ↓
Azure Container Instances
   ↓
Cloudflare
   ├── purnafitnes.me
   ├── api.purnafitnes.me
   └── auth.purnafitnes.me
```

---

# 📸 Screenshots

Recommended screenshots to add later:

```text
screenshots/
├── dashboard.png
├── login.png
├── activity.png
└── recommendations.png
```

Then reference them like:

```markdown
![Dashboard](./screenshots/dashboard.png)
```

---

# 📊 What I Learned

This project gave me practical experience with:

- Microservice architecture
- Service discovery
- Centralized configuration
- API Gateway patterns
- Inter-service communication
- REST APIs
- Event-driven messaging
- OAuth2 and PKCE
- JWT security
- Docker containerization
- Azure deployment
- DNS and custom domains
- HTTPS and certificates
- CORS
- Cloudflare routing
- Production debugging
- Distributed-system troubleshooting

The project began as a backend idea and evolved into a complete production-deployed application.

---

# 🔮 Future Improvements

- GitHub Actions CI/CD
- Kubernetes deployment
- Centralized logging
- Distributed tracing
- Health monitoring and alerts
- Azure Key Vault for secrets
- API Gateway rate limiting
- Automated database migrations
- Expanded AI recommendations
- More automated tests
- Improved scalability and resilience

---

# 🛠️ Technology Stack

### Backend
Java · Spring Boot · Spring Security · Spring Cloud · Spring Cloud Gateway · Spring Cloud Config · Eureka · Maven

### Frontend
React · Vite · JavaScript · HTML · CSS

### Security
Keycloak · OAuth2 · PKCE · JWT

### Messaging
RabbitMQ

### Databases
PostgreSQL · MongoDB Atlas

### DevOps / Cloud
Docker · Azure Container Registry · Azure Container Instances · Azure Database for PostgreSQL · Cloudflare · GitHub

---

# 👨‍💻 Author

**Purna Koppadi**

B.Tech — Artificial Intelligence & Machine Learning  
SRKR Engineering College | Class of 2028

---

## ⭐ Project Highlight

> **Built from a backend project idea into a production-deployed microservices application, including service discovery, centralized configuration, API Gateway, authentication, messaging, databases, containerization, Azure deployment, HTTPS, and Cloudflare networking.**
