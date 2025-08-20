# AWS Deployment Guide (Backend + Frontend)

This project has a Django REST API backend and a Next.js frontend.

## What I fixed
- Added missing `online_judge/wsgi.py` and `online_judge/asgi.py` required by Gunicorn/ASGI servers.
- Added example Dockerfiles:
  - `Dockerfile.backend` for Django
  - `Dockerfile.frontend` for Next.js
- Added `docker-compose.prod.yml` to run both containers + Postgres locally.
  
> Your original `Dockerfile` and `docker-compose.yml` are still present. Prefer the new files for production.

## Recommended AWS Architecture
- **Backend (Django API):** ECS Fargate Service from `Dockerfile.backend` image.
- **Database:** Amazon RDS for PostgreSQL (managed). Do **not** run Postgres in a container for production.
- **Static/Media:** Whitenoise serves static files. For file uploads (MEDIA), configure S3 (django-storages) later.
- **Frontend (Next.js):** AWS Amplify Hosting OR another ECS service from `Dockerfile.frontend`.
- **Secrets:** Use AWS Secrets Manager (SECRET_KEY, DATABASE_URL, GEMINI_API_KEY).
- **Networking:** Application Load Balancer with two target groups (backend:8000, frontend:3000) or separate domains.

## Build & Push Images (ECR)
1. Create two ECR repos: `online-judge-backend`, `online-judge-frontend`.
2. Build and push:
   ```bash
   # Backend
   docker build -t online-judge-backend -f Dockerfile.backend .
   docker tag online-judge-backend:latest <AWS_ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/online-judge-backend:latest
   docker push <AWS_ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/online-judge-backend:latest

   # Frontend
   docker build -t online-judge-frontend -f Dockerfile.frontend .
   docker tag online-judge-frontend:latest <AWS_ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/online-judge-frontend:latest
   docker push <AWS_ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/online-judge-frontend:latest
   ```

## RDS (PostgreSQL)
- Create an RDS instance (Postgres 15+). Note hostname, username, password, database.
- Compose a `DATABASE_URL` like:
  `postgresql://<USER>:<PASS>@<HOSTNAME>:5432/<DBNAME>`

## ECS Fargate (Backend)
- Task definition (512MB/0.25vCPU is OK initially).
- Container image: ECR `online-judge-backend:latest`.
- Port mapping: 8000 -> target group.
- Env variables:
  - `DJANGO_DEBUG=False`
  - `DJANGO_SECRET_KEY` (from Secrets Manager)
  - `DATABASE_URL` (from Secrets Manager)
  - `GEMINI_API_KEY` (from Secrets Manager)
  - `CORS_ALLOW_ALL_ORIGINS=True` (or set allowed list)
- Health check: `/admin/login/` (HTTP 200/302 OK). Interval 30s, timeout 5s.
- Run one-off task once to initialize DB:
  ```bash
  python manage.py migrate
  python manage.py createsuperuser
  ```
  (You can also bake a startup script or run via `aws ecs execute-command`).

## ECS/Amplify (Frontend)
### Option A: Amplify Hosting
- Connect repo, set build command `npm ci && npm run build`, start `npm start`.
- Set `NEXT_PUBLIC_API_BASE_URL` to your backend ALB URL (e.g., `https://api.example.com`).

### Option B: ECS
- Task def from `Dockerfile.frontend`, port 3000.
- Env: `NEXT_PUBLIC_API_BASE_URL` to backend public URL.
- Attach to same ALB or a separate one.

## Domain & HTTPS
- Use Route 53 to create `api.example.com` -> ALB target for backend.
- `app.example.com` -> Amplify or frontend service.
- Enable ACM certificates and HTTPS listeners on ALB/Amplify.

## Logging/Monitoring
- Send container logs to CloudWatch Logs.
- Enable VPC Flow Logs if needed.
- Set up alarms on 5XX rates and CPU/memory.

## Post-deploy checklist
- Open `/admin/` and login.
- Test API endpoints from the frontend (`NEXT_PUBLIC_API_BASE_URL`).
- Verify CORS works.
- Check file uploads (if any).

## Known issues to address next
- Media uploads are stored locally by default. For production, switch to S3 with `django-storages`.
- Tighten `ALLOWED_HOSTS` instead of `*`.
- Consider using `ASGI` (uvicorn/gunicorn) if you add websockets in the future.
