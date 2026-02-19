# Keycloak Microservices Authentication Demo

A production-ready demonstration of **OAuth 2.0 / OpenID Connect** authentication using **Keycloak** with multiple Node.js microservices.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Docker Network                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌─────────────┐     ┌─────────────┐     ┌─────────────┐      │
│   │  Keycloak   │     │  Service A  │     │  Service B  │      │
│   │   :8180     │────▶│   :8001     │     │   :8002     │      │
│   │             │     │             │     │             │      │
│   │ Identity &  │────▶│  Express.js │     │  Express.js │      │
│   │ Access Mgmt │     │  + JWT Auth │     │  + JWT Auth │      │
│   └─────────────┘     └─────────────┘     └─────────────┘      │
│         │                   ▲                   ▲               │
│         │                   │                   │               │
│         └───────────────────┴───────────────────┘               │
│                    JWKS Token Validation                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Features

- **Centralized Authentication**: Single Sign-On (SSO) with Keycloak
- **JWT Token Validation**: RS256 asymmetric key verification via JWKS
- **Multi-Service Architecture**: Demonstrates token sharing across microservices
- **Auto-Configured Realm**: Pre-configured realm with clients and users
- **Docker Compose**: One-command deployment

## Tech Stack

| Component | Technology |
|-----------|------------|
| Identity Provider | Keycloak 21.1.1 |
| Microservices | Node.js 20 + Express.js |
| Authentication | OpenID Connect / OAuth 2.0 |
| Token Format | JWT (RS256) |
| Token Validation | express-jwt + jwks-rsa |
| Containerization | Docker & Docker Compose |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- curl or Postman (for testing)

### 1. Clone and Run

```bash
git clone https://github.com/<your-username>/keycloak-demo.git
cd keycloak-demo
docker-compose up --build
```

### 2. Wait for Services

Wait until all services are healthy:
- **Keycloak**: http://localhost:8180
- **Service A**: http://localhost:8001
- **Service B**: http://localhost:8002

### 3. Get Access Token

```bash
# Get JWT token from Keycloak
TOKEN=$(curl -s -X POST "http://localhost:8180/realms/test-realm/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=service-a" \
  -d "client_secret=<YOUR_CLIENT_SECRET>" \
  -d "username=testuser" \
  -d "password=<YOUR_PASSWORD>" \
  -d "grant_type=password" | jq -r '.access_token')

echo $TOKEN
```

### 4. Test Endpoints

```bash
# Public endpoint (no auth required)
curl http://localhost:8001/public
# Response: {"service":"A","message":"Public endpoint"}

# Secure endpoint (requires valid JWT)
curl -H "Authorization: Bearer $TOKEN" http://localhost:8001/secure
# Response: {"service":"A","message":"Secure endpoint","user":"testuser"}

# Same token works on Service B!
curl -H "Authorization: Bearer $TOKEN" http://localhost:8002/secure
# Response: {"service":"B","message":"Secure endpoint","user":"testuser"}
```

## Project Structure

```
keycloak-demo/
├── docker-compose.yml          # Orchestration configuration
├── keycloak/
│   └── realm-export.json       # Pre-configured Keycloak realm
├── service-a/
│   ├── Dockerfile
│   ├── package.json
│   ├── index.js                # Express server with routes
│   └── auth.js                 # JWT validation middleware
└── service-b/
    ├── Dockerfile
    ├── package.json
    ├── index.js
    └── auth.js
```

## API Endpoints

### Service A (Port 8001)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public` | No | Public endpoint |
| GET | `/secure` | JWT | Protected endpoint |

### Service B (Port 8002)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/public` | No | Public endpoint |
| GET | `/secure` | JWT | Protected endpoint |

## Keycloak Admin Console

Access the admin console at http://localhost:8180

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `<ADMIN_PASSWORD>` |

## Configuration

### Environment Variables

| Variable | Service | Description |
|----------|---------|-------------|
| `KEYCLOAK_URL` | service-a, service-b | Keycloak server URL |
| `REALM` | service-a, service-b | Keycloak realm name |
| `KEYCLOAK_ADMIN` | keycloak | Admin username |
| `KEYCLOAK_ADMIN_PASSWORD` | keycloak | Admin password |

## How It Works

1. **User Authentication**: Client sends credentials to Keycloak's token endpoint
2. **Token Issuance**: Keycloak validates credentials and returns a signed JWT
3. **API Request**: Client includes JWT in `Authorization: Bearer <token>` header
4. **Token Validation**: Service fetches Keycloak's public keys via JWKS endpoint
5. **Access Granted**: If signature is valid, request proceeds to the handler

```
┌────────┐         ┌──────────┐         ┌───────────┐
│ Client │         │ Keycloak │         │  Service  │
└───┬────┘         └────┬─────┘         └─────┬─────┘
    │   1. Login        │                     │
    │──────────────────▶│                     │
    │   2. JWT Token    │                     │
    │◀──────────────────│                     │
    │                   │                     │
    │   3. Request + JWT Token                │
    │────────────────────────────────────────▶│
    │                   │   4. Fetch JWKS     │
    │                   │◀────────────────────│
    │                   │   5. Public Keys    │
    │                   │────────────────────▶│
    │                   │                     │
    │   6. Response (if token valid)          │
    │◀────────────────────────────────────────│
    │                   │                     │
```

## Security Considerations

> **Warning**: This demo uses simplified credentials for educational purposes. For production:

- [ ] Use strong, unique passwords
- [ ] Enable HTTPS/TLS for all services
- [ ] Restrict `redirectUris` in client configuration
- [ ] Enable token audience validation
- [ ] Implement token refresh mechanism
- [ ] Use secrets management (Vault, AWS Secrets Manager, etc.)

## Troubleshooting

### Token validation fails

Ensure the `issuer` in `auth.js` matches the URL used to obtain the token:
```javascript
// If token obtained via localhost:8180
issuer: 'http://localhost:8180/realms/test-realm'
```

### Services can't connect to Keycloak

Wait for Keycloak to fully start (may take 30-60 seconds). Check logs:
```bash
docker-compose logs keycloak-demo
```

### JWKS fetch errors

Verify Keycloak is accessible from service containers:
```bash
docker exec service-a curl http://keycloak-demo:8080/realms/test-realm/protocol/openid-connect/certs
```

## License

MIT License - feel free to use this demo for learning and development.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Made with love for the developer community**
