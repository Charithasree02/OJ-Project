# Online Judge — Ready-to-Run Package

This package contains:
- Django backend (API)
- Next.js frontend (UI)
- Dockerfiles for each service
- A production-like docker-compose for local use
- AWS deployment guide

## Quick Start (Local, Prod-like)
```bash
# Build and run db + backend + frontend
docker compose -f docker-compose.prod.yml up --build

# Services:
# - Backend (Django + Gunicorn): http://localhost:8000
# - Frontend (Next.js): http://localhost:3000
```

### Admin & Migrations
Open a new terminal:
```bash
# Enter the backend container (replace with actual container name if different)
docker ps  # find backend container id/name
docker exec -it <backend-container> python manage.py migrate
docker exec -it <backend-container> python manage.py createsuperuser
```

### Environment Variables
Copy and adapt these files as needed:
- `.env.backend.example` → (set in ECS / Secrets Manager)
- `.env.frontend.example` → (use in Amplify or ECS)

## AWS Deployment
See `README_AWS.md` for the full step-by-step guide (ECR + ECS Fargate + RDS + Amplify/ALB).
