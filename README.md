# 🛒 E-Commerce App — Angular + Node.js + MongoDB on EKS

## Stack
| Layer    | Technology              |
|----------|-------------------------|
| Frontend | Angular 17 + Nginx      |
| Backend  | Node.js + Express       |
| Database | MongoDB 7 (StatefulSet) |
| Cluster  | Amazon EKS              |
| GitOps   | ArgoCD                  |
| Secrets  | AWS Secrets Manager + ESO |

---

## 📁 Project Structure

```
ecommerce/
├── frontend/                    # Angular app
│   ├── src/app/
│   │   ├── components/          # UI components
│   │   ├── services/            # HTTP services + interceptor
│   │   ├── models/              # TypeScript interfaces
│   │   └── app.routes.ts        # Routing
│   ├── nginx.conf               # Nginx config (proxies /api → backend)
│   └── Dockerfile
│
├── backend/                     # Node.js + Express API
│   ├── src/
│   │   ├── models/              # Mongoose models (Product, Order, User)
│   │   ├── routes/              # Express routes
│   │   ├── middleware/          # JWT auth middleware
│   │   └── server.js            # Entry point
│   └── Dockerfile
│
└── k8s/
    ├── app/                     # Kubernetes manifests
    │   ├── namespace.yaml
    │   ├── mongodb.yaml          # StatefulSet + Service
    │   ├── backend.yaml          # Deployment + Service
    │   └── frontend.yaml         # Deployment + Service + Ingress
    │
    ├── secrets/                  # ESO resources
    │   ├── iam-policy.json       # AWS IAM policy for ESO
    │   ├── secretstore.yaml      # ESO SecretStore
    │   ├── externalsecret-backend.yaml
    │   └── externalsecret-mongodb.yaml
    │
    └── argocd/                   # ArgoCD Applications
        ├── argocd-app-secrets.yaml
        └── argocd-app-main.yaml
```

---

## API Endpoints

| Method | Endpoint              | Auth | Description          |
|--------|-----------------------|------|----------------------|
| GET    | /health               | No   | Health check         |
| POST   | /api/users/register   | No   | Register user        |
| POST   | /api/users/login      | No   | Login + get JWT      |
| GET    | /api/users/me         | Yes  | My profile           |
| GET    | /api/products         | No   | List all products    |
| GET    | /api/products/:id     | No   | Get one product      |
| POST   | /api/products         | Yes  | Create product       |
| PUT    | /api/products/:id     | Yes  | Update product       |
| DELETE | /api/products/:id     | Yes  | Delete product       |
| GET    | /api/orders/my        | Yes  | My orders            |
| GET    | /api/orders           | Yes  | All orders (admin)   |
| POST   | /api/orders           | Yes  | Place order          |
| PATCH  | /api/orders/:id/status| Yes  | Update order status  |

---

## 🚀 Deployment Steps

### Step 1 — Create AWS Secrets

```bash
# Backend secrets (MongoDB URI + JWT secret)
aws secretsmanager create-secret \
  --name staging/ecommerce/backend \
  --secret-string '{
    "MONGO_URI": "mongodb://ecommerceadmin:password@mongodb:27017/ecommerce",
    "JWT_SECRET": "your-super-secret-jwt-key-here"
  }' \
  --tags '[
    {"Key":"Environment","Value":"staging"},
    {"Key":"Service","Value":"ecommerce"}
  ]'

# MongoDB credentials
aws secretsmanager create-secret \
  --name staging/ecommerce/mongodb \
  --secret-string '{
    "MONGO_USERNAME": "ecommerceadmin",
    "MONGO_PASSWORD": "your-secure-mongo-password"
  }' \
  --tags '[
    {"Key":"Environment","Value":"staging"},
    {"Key":"Service","Value":"ecommerce"}
  ]'
```

### Step 2 — Setup IAM + IRSA for ESO

```bash
# Create IAM policy
aws iam create-policy \
  --policy-name ESO-Ecommerce-Policy \
  --policy-document file://k8s/secrets/iam-policy.json

# Enable OIDC on EKS
eksctl utils associate-iam-oidc-provider \
  --cluster your-cluster-name --approve

# Create IRSA service account
eksctl create iamserviceaccount \
  --name external-secrets-sa \
  --namespace ecommerce \
  --cluster your-cluster-name \
  --attach-policy-arn arn:aws:iam::<account-id>:policy/ESO-Ecommerce-Policy \
  --approve
```

### Step 3 — Install ESO

```bash
helm repo add external-secrets https://charts.external-secrets.io
helm repo update
helm install external-secrets external-secrets/external-secrets \
  --namespace external-secrets \
  --create-namespace \
  --set serviceAccount.create=false \
  --set serviceAccount.name=external-secrets-sa
```

### Step 4 — Install ArgoCD

```bash
kubectl create namespace argocd
kubectl apply -n argocd -f \
  https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Get admin password
kubectl get secret argocd-initial-admin-secret \
  -n argocd -o jsonpath='{.data.password}' | base64 --decode
```

### Step 5 — Push to Git and Deploy via ArgoCD

```bash
# Push this entire repo to your GitHub
git init && git add . && git commit -m "feat: initial ecommerce app"
git push origin main

# Apply ArgoCD Applications (deploy secrets first, then app)
kubectl apply -f k8s/argocd/argocd-app-secrets.yaml
kubectl apply -f k8s/argocd/argocd-app-main.yaml
```

### Step 6 — Verify Everything

```bash
# Check ESO synced secrets
kubectl get externalsecret -n ecommerce
kubectl get secret backend-secrets -n ecommerce
kubectl get secret mongodb-credentials -n ecommerce

# Check all pods running
kubectl get pods -n ecommerce

# Check ArgoCD apps
argocd app list
```

---

## 🔄 How to Deploy a New Version

1. Update your code
2. Build and push Docker image with new tag
3. Update the image tag in `k8s/app/backend.yaml` or `frontend.yaml`
4. Commit and push to Git

```bash
git add k8s/app/backend.yaml
git commit -m "chore: bump backend to v2.0.0"
git push origin main
```

ArgoCD detects the change and deploys automatically. No kubectl needed!

---

## 🌐 Full Flow Diagram

```
Developer pushes to Git
        |
        v
   ArgoCD detects change
        |
        |── applies k8s/secrets/ ──> ESO SecretStore + ExternalSecret
        |                                   |
        |                                   v
        |                           AWS Secrets Manager
        |                                   |
        |                                   v
        |                           K8s Secrets created
        |
        |── applies k8s/app/ ─────> MongoDB StatefulSet
                                    Backend Deployment  (reads K8s secret)
                                    Frontend Deployment
                                    Ingress (exposes to internet)
```
