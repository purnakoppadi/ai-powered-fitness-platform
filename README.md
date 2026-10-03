<div align="center">

# ⚡ AI-Powered Fitness Platform
**A full-stack, cloud-native microservices platform for fitness tracking and AI-driven recommendations.**

<p align="center">
  <a href="https://purnafitnes.me/"><strong>Live Frontend</strong></a> · 
</p>

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-F2F4F9?style=for-the-badge&logo=spring-boot)](https://spring.io/projects/spring-boot)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)](https://www.rabbitmq.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Azure](https://img.shields.io/badge/Microsoft_Azure-0089D6?style=for-the-badge&logo=microsoft-azure&logoColor=white)](https://azure.microsoft.com/)

</div>

---

## 📖 Project Overview

This **AI-Powered Fitness Platform** is a distributed microservices system designed to track fitness activities and generate personalized health insights using Artificial Intelligence. 

It serves as a comprehensive portfolio project demonstrating real-world backend engineering, focusing on microservice decoupling, event-driven communication, distributed data management, and secure identity federation.

### ✨ Key Highlights

A quick summary of the technical depth demonstrated in this repository:
- **Microservices:** Decoupled architecture using Spring Cloud (Eureka, Config Server, API Gateway).
- **Frontend:** Single Page Application built with React 19 and Vite 8.
- **Event-Driven AI:** Asynchronous communication via RabbitMQ for non-blocking Google Gemini API integration.
- **Polyglot Persistence:** Utilizing both Relational (PostgreSQL) and NoSQL (MongoDB) databases.
- **Enterprise Security:** Stateless JWT authentication via Keycloak using OAuth2 Authorization Code flow + PKCE.
- **Cloud Deployment:** Containerized and deployed on Microsoft Azure Container Instances (ACI) with Cloudflare handling DNS and Edge HTTPS termination.

---

## 🏗️ System Architecture

The system is built on a loosely coupled microservices pattern. Requests are routed through a central API Gateway which validates JWTs before forwarding them to the appropriate domain service.

```mermaid
graph TD
    Client([React Frontend]) -->|HTTPS / REST API| Gateway[API Gateway]
    Gateway -->|Service Discovery| Eureka[Eureka Registry]
    
    subgraph Spring Boot Microservices
        UserService[User Service]
        ActivityService[Activity Service]
        AIService[AI Service]
    end
    
    Gateway -->|Routing / JWT Validation| UserService
    Gateway -->|Routing / JWT Validation| ActivityService
    Gateway -->|Routing / JWT Validation| AIService
    
    UserService -->|Read/Write| Postgres[(PostgreSQL)]
    ActivityService -->|Read/Write| MongoActivity[(MongoDB: Activity)]
    AIService -->|Read/Write| MongoAI[(MongoDB: AI)]
    
    ActivityService -->|Publish Activity Event| RabbitMQ{RabbitMQ}
    RabbitMQ -->|Consume Event| AIService
    
    AIService -->|Generate Insights| Gemini[Google Gemini API]
    
    Client -.->|OAuth2 / PKCE| Keycloak[Keycloak Auth Server]
    Keycloak -.->|Issue JWT| Client
```

---

## 🧩 Microservices Deep Dive

| Service | Port | Database | Responsibility |
|---------|------|----------|----------------|
| **Config Server** | `8888` | - | Centralized configuration management for all services (classpath-backed). |
| **Eureka** | `8761` | - | Service Registry for dynamic service discovery and load balancing. |
| **API Gateway** | `8080` | - | Central entry point, CORS management, routing, and stateless OAuth2 JWT validation. |
| **User Service** | `8081` | PostgreSQL | Manages user profiles, registration, and cross-service user validation. |
| **Activity Service** | `8082` | MongoDB | Records workout metrics (duration, calories). Publishes events to RabbitMQ. |
| **AI Service** | `8083` | MongoDB | Consumes activity events, requests insights from Gemini API, and stores recommendations. |

---

## 🔐 Authentication & Security

Security is handled via a dedicated **Keycloak** Identity and Access Management (IAM) server. The React frontend implements the **OAuth2 Authorization Code Flow with PKCE**, ensuring that tokens are securely exchanged without exposing client secrets in the browser.

```mermaid
sequenceDiagram
    participant User
    participant React as React Frontend
    participant Keycloak as Keycloak Server
    participant Gateway as API Gateway
    participant Microservice as Protected Service

    User->>React: Click "Login"
    React->>Keycloak: Redirect to Login (Auth Code + PKCE)
    Keycloak-->>User: Display Login Page
    User->>Keycloak: Enter Credentials
    Keycloak-->>React: Redirect with Authorization Code
    React->>Keycloak: Exchange Code + PKCE Verifier for Tokens
    Keycloak-->>React: Return Access Token (JWT)
    React->>Gateway: API Request + Bearer JWT
    Gateway->>Gateway: Validate JWT Signature (JWK Set URI)
    Gateway->>Microservice: Forward Authenticated Request
    Microservice-->>React: Return JSON Response
```

**Key Security Features:**
- **Stateless Verification:** The API Gateway validates tokens mathematically using Keycloak's public JWK set (`jwk-set-uri`), eliminating network latency to the auth server for every request.
- **CORS Protection:** The gateway enforces strict Cross-Origin Resource Sharing rules, only allowing requests from the verified frontend domain.

---

## ⚡ Event-Driven Architecture

To prevent long HTTP request times caused by external API latency, the AI recommendation generation is decoupled from the activity creation flow using **RabbitMQ**.

```mermaid
sequenceDiagram
    participant Frontend
    participant ActivityService
    participant RabbitMQ
    participant AIService
    participant GeminiAPI

    Frontend->>ActivityService: POST /api/activities
    ActivityService->>ActivityService: Save to MongoDB
    ActivityService->>RabbitMQ: Publish Event (fitness.exchange, key: activity.tracking)
    ActivityService-->>Frontend: HTTP 200 OK (Instant)
    
    RabbitMQ-->>AIService: Consume Event (activity.queue)
    AIService->>GeminiAPI: Send Prompt with Activity Data
    GeminiAPI-->>AIService: AI Fitness Recommendations
    AIService->>AIService: Save Insights to MongoDB
    
    Frontend->>AIService: GET /api/recommendations/...
    AIService-->>Frontend: Return Personalized Insights
```

---

## 🗄️ Database Architecture (Polyglot Persistence)

Different domain models require different storage strategies.

| Database | Used By | Purpose & Rationale |
|----------|---------|---------------------|
| **PostgreSQL** | User Service | Handles structured, relational user data where ACID compliance and strict schema enforcement are critical. |
| **MongoDB** | Activity Service | Stores unstructured/semi-structured workout metrics that vary heavily by activity type (e.g., swimming vs. weightlifting). |
| **MongoDB** | AI Service | Stores complex, nested JSON responses returned by the Gemini AI API, allowing for flexible schema evolution without migrations. |

---

## ☁️ Cloud Deployment Architecture

The application is containerized and deployed to **Microsoft Azure Container Instances (ACI)** for serverless container execution. Images are stored in **Azure Container Registry (ACR)**. **Cloudflare** sits in front of the infrastructure to provide DNS management and terminate Edge HTTPS.

```mermaid
graph TD
    Internet([Internet]) -->|HTTPS| Cloudflare[Cloudflare DNS & Edge SSL]
    
    Cloudflare -->|Port 80/443| FrontendACI[Frontend: Azure Container Instance]
    Cloudflare -->|Port 8080| GatewayACI[API Gateway: Azure Container Instance]
    Cloudflare -->|Port 8443| KeycloakACI[Keycloak: Azure Container Instance]
    
    subgraph Azure Cloud
        FrontendACI
        GatewayACI
        KeycloakACI
        
        GatewayACI -.->|Internal Routing| BackendMicroservices[Backend Services ACI]
        
        ACR[Azure Container Registry] -.->|Image Pull| FrontendACI
        ACR -.->|Image Pull| GatewayACI
        ACR -.->|Image Pull| KeycloakACI
    end
```

**Deployment Details:**
- **Origin SSL:** Custom Cloudflare origin certificates (`.pem` files) are mounted directly into the Azure containers via secure volume secrets.
- **PowerShell Automation:** Custom scripts (`deploy-aci.ps1`, `deploy-gateway.ps1`, `deploy-keycloak.ps1`) automate the retrieval of ACR credentials and the dynamic generation of ARM YAML definitions.

---

## 💻 Frontend Implementation

The frontend is a highly responsive Single Page Application (SPA) built with **React and Vite**.

- **State Management:** Redux Toolkit is used to manage global state (e.g., authenticated user details).
- **Authentication Handling:** Utilizes `react-oauth2-code-pkce` to manage the complex OAuth2 flow securely.
- **Dynamic Routing:** React Router DOM secures protected pages (`/dashboard`, `/activities`, `/insights`) and redirects unauthenticated users to the public landing page.

---

## 🛠️ Engineering Challenges & Solutions

### 1. Synchronous AI Bottlenecks
**Challenge:** Synchronous external API calls for AI insights blocked the main request thread, creating potential latency bottlenecks and risking request timeouts during activity logging.  
**Engineering Decision:** Implement an asynchronous, event-driven architecture using RabbitMQ.  
**Implementation:** The `ActivityService` instantly saves the workout to MongoDB and publishes an event to `fitness.exchange`. The `AIService` consumes this event from `activity.queue` in the background and processes the Google Gemini API request asynchronously.  
**Result:** Activity logging returns a rapid HTTP 200 OK to the client immediately, ensuring a highly responsive user experience without being coupled to the latency of external AI processing.  

### 2. Distributed Configuration Management
**Challenge:** Managing 6 different `application.yaml` files across different environments (local vs Azure) was error-prone and tedious.  
**Engineering Decision:** Centralize configuration management using Spring Cloud Config.  
**Implementation:** Deployed a dedicated Config Server that serves `.yaml` profiles from its classpath. Microservices fetch their properties centrally upon startup using the `spring-cloud-starter-config` client.  
**Result:** Configuration is managed in a single location, allowing environment variables injected via Docker Compose or Azure YAML to dynamically override local defaults seamlessly.  

### 3. Secure Cloudflare-to-Azure HTTPS
**Challenge:** Azure Container Instances do not have native managed HTTPS certificates like Azure App Service, making secure edge termination difficult.  
**Engineering Decision:** Utilize Cloudflare Origin CA certificates and securely mount them directly into the Azure containers.  
**Implementation:** Generated Cloudflare Origin CA `.pem` certificates and used custom PowerShell automation scripts (`deploy-aci.ps1`, `deploy-keycloak.ps1`) to securely mount them as volume secrets. The Keycloak and Frontend containers were configured to terminate SSL locally using these mounted certificates.  
**Result:** End-to-end encrypted HTTPS traffic from Cloudflare Edge to the Azure Container Instances, ensuring a secure production deployment without the need for an expensive application gateway.  

---

## 📦 Technology Stack

### **Frontend**
- React 19.2.8 / Vite 8.3.0
- Node.js 20+
- Redux Toolkit
- React Router DOM
- OAuth2 PKCE Client (`react-oauth2-code-pkce`)

### **Backend (Microservices)**
- Java 25
- Spring Boot 4.1.1
- Spring Cloud 2025.1.3 (Gateway, Config, Eureka)
- Spring Security (OAuth2 Resource Server)
- Spring AMQP (RabbitMQ)

### **Databases & Messaging**
- PostgreSQL (Relational)
- MongoDB (NoSQL Document)
- RabbitMQ (Message Broker)

### **Infrastructure & DevOps**
- Docker & Docker Compose
- Microsoft Azure (Container Instances, Container Registry)
- Cloudflare (DNS, HTTPS)
- Google Gemini AI API

---

## 📂 Project Structure

```text
AI-Powered Fitness Project/
├── activityservice/        # Spring Boot microservice (MongoDB, RabbitMQ producer)
├── aiservice/              # Spring Boot microservice (MongoDB, RabbitMQ consumer)
├── configserver/           # Spring Cloud Config Server
├── eureka/                 # Spring Cloud Eureka Service Registry
├── fitness-app-frontend/   # React 19 / Vite SPA
├── gateway/                # Spring Cloud API Gateway (OAuth2 Resource Server)
├── keycloak/               # IAM Configuration and Realm Export
├── userservice/            # Spring Boot microservice (PostgreSQL)
├── docker-compose.yml      # Local development infrastructure
├── deploy-aci.ps1          # Azure Container Instances deployment script
├── deploy-gateway.ps1      # Azure Gateway deployment script
├── deploy-keycloak.ps1     # Azure Keycloak deployment script
└── README.md
```

---

## 🚀 Local Development

### Prerequisites
- Java 25+
- Node.js 20+
- Docker & Docker Compose

### Running the Stack
1. Clone the repository.
2. Rename `.env.example` (or configure your `.env`) with your `GEMINI_API_KEY`, database passwords, and Keycloak credentials.
3. Start the entire infrastructure using Docker Compose:
   ```bash
   docker-compose up --build
   ```
4. Access the applications:
   - **Frontend:** `http://localhost:5173`
   - **Eureka Dashboard:** `http://localhost:8761`
   - **Keycloak Admin:** `http://localhost:8181`
   - **RabbitMQ Dashboard:** `http://localhost:15672` (if enabled in compose)

---

> Built and engineered by Purna Sai Koppadi as a major full-stack cloud-native project.

---

<div align="center">

## 👨‍💻 Author

### Purna Sai Koppadi

**B.Tech — Artificial Intelligence & Machine Learning**<br>
**SRKR Engineering College**

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/purnakoppadi)

</div>
