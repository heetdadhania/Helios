# Helios — Complete Project Architecture & AI Context Guide

> **Purpose:** This document provides a complete, structured map of the **Helios** codebase, technology stacks, module connections, database schemas, APIs, frontend routes, and execution flows so any AI assistant or engineer can understand and work on the project immediately.

---

## 1. Project Overview & Domain Terminology

**Helios** is a multi-tenant Enterprise Data Warehouse and Business Intelligence platform built for Indian Small and Medium Businesses (SMBs) in e-commerce and supply chain analytics. It ingests raw CSV/Excel files (and optional external database sources), infers schemas, enforces a human-in-the-loop review gate, cleanses/standardizes data into Indian Rupees (`₹`, formatted in Lakhs/Crores), models dimensional star schemas in Databricks Unity Catalog (Bronze → Silver → Gold Medallion architecture), and serves role-based analytics dashboards.

### Terminology Mapping (UI vs. Codebase)

| User-Facing UI Term | Codebase / Database Term | Description |
| :--- | :--- | :--- |
| **Organization** | `tenant` (`tenant_id`, `platform.tenants`) | An onboarded business entity (e.g., Kaveri Textiles & Crafts). |
| **Organization Owner** | `smb_owner` | Read-only business owner strictly scoped to a single `tenant_id`. |
| **Operations Team Member** | `team_member` | Internal operator managing uploads, schema review, data quality, and support for assigned tenants (`platform.team_assignments`). |
| **System Administrator** | `admin` | Global platform operator with full cross-tenant governance, user/team management, oversight, and audit access. |

---

## 2. Technology Stack

| Layer | Technologies & Versions | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | React `^18.3.1`, TypeScript `~5.6.2`, Vite `^6.0.3` | Component UI, strict typing, fast dev server & Rollup production build. |
| **Frontend Routing & Forms** | React Router DOM `^6.28.0`, React Hook Form `^7.54.2`, Zod `^3.24.1`, `@hookform/resolvers` `^3.9.0` | Role-based route guards, lazy-loaded views, schema-validated forms. |
| **Frontend UI & Charts** | Tailwind CSS `^3.4.16`, Recharts `^2.15.0`, Lucide React `^0.468.0`, `clsx`, `tailwind-merge` | Responsive dark/light theme system, 8 analytical widgets, iconography. |
| **Frontend HTTP** | Axios `^1.7.9` | REST client (`apiClient.ts`) with JWT Bearer & `X-Tenant-ID` interceptors. |
| **Backend Web Framework** | FastAPI `>=0.111.0`, Uvicorn `>=0.30.0`, Pydantic `>=2.7.0`, Pydantic Settings `>=2.2.0` | Async REST API, OpenAPI docs (`/docs`, `/redoc`), environment config. |
| **Backend Security** | `pyjwt[crypto]>=2.8.0`, `passlib[bcrypt]>=1.7.4`, `bcrypt==4.0.1`, `cryptography>=42.0.0` | HS256 JWT auth, password hashing, Fernet encryption for DB credentials. |
| **Data & Lakehouse** | Databricks Unity Catalog & Delta Lake, `databricks-sql-connector>=3.1.0`, `databricks-sdk>=0.141.0`, `sqlalchemy>=2.0.30` | Pooled SQL Warehouse queries (`DatabricksConnectionPool`), Lakeflow jobs, SQL stored procedures. |
| **ETL, Matching & Export** | `pandas>=2.0.0`, `pyarrow>=14.0.0`, `openpyxl>=3.1.2`, `rapidfuzz>=3.0.0`, `reportlab>=4.0.0` | CSV/XLSX parsing, fuzzy column matching, Silver data cleaning, PDF/CSV report generation. |
| **External DB Connectors** | `psycopg2-binary>=2.9.0`, `mysql-connector-python>=8.0.0`, `pymssql>=2.2.0` | Optional live ingestion from PostgreSQL, MySQL, and SQL Server (feature-flagged). |
| **Containerization & Ops** | Docker, Docker Compose, Databricks Asset Bundles (`databricks.yml`) | Local full-stack + demo DBs (`postgres:15-alpine`, `mysql:8.0`) & Databricks deployment. |

---

## 3. Repository Structure

```text
c:\Project\Helios\
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app factory, lifespan, CORS, feature-flag middleware, router mounts
│   │   ├── api/                    # Route handlers (/api/* and /api/v1/*)
│   │   │   ├── auth.py, audit.py, confirmations.py, dashboard.py, data_quality.py,
│   │   │   │   db_connections.py, export.py, history.py, notifications.py, oversight.py,
│   │   │   │   pipeline_health.py, profile.py, support.py, team.py, team_home.py, tenants.py, uploads.py
│   │   │   └── v1/                 # Versioned router aggregator (api.py) + v1/endpoints/{auth,datasets,health,tenants}.py
│   │   ├── core/                   # config.py, dependencies.py, exceptions.py, response.py,
│   │   │                           # secrets_manager.py, security.py, sorting.py, tenant_context.py
│   │   ├── db/base.py              # DatabricksConnectionPool (LIFO pool), PooledConnection, SQLAlchemy Base
│   │   ├── models/                 # SQLAlchemy entity models (base.py, dataset.py, tenant.py, user.py)
│   │   ├── repositories/           # SQL data-access layer (one repository per domain + base.py, query_repo.py)
│   │   ├── schemas/                # Pydantic request/response schemas
│   │   └── services/               # Business logic layer (auth, upload, schema_inference, duplicate_detector,
│   │                               # confirmation, cleaning, dashboard, oversight, export, audit, rbac, etc.)
│   ├── pipeline/                   # Legacy/mirrored copy of pipeline (see Gotchas in Section 10)
│   ├── scripts/                    # bootstrap_admin.py, load_test_login.py, measure_dashboard_timing.py
│   ├── tests/                      # Pytest suite (auth, bronze, silver, gold, dashboard, RBAC, pagination, etc.)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx                 # Root app providers (Auth, Theme, Toast, ErrorBoundary)
│   │   ├── routes/                 # index.tsx (all role-guarded routes), ProtectedRoute.tsx
│   │   ├── config/features.ts      # VITE_ENABLE_DB_CONNECTION feature flag
│   │   ├── hooks/                  # useAuth, useBasePath, useOrganizations, usePaginatedData, useTheme
│   │   ├── layouts/                # AdminLayout, AuthLayout, ClientLayout, TeamLayout
│   │   ├── pages/
│   │   │   ├── Login.tsx, auth/ChangePassword.tsx, profile/Profile.tsx
│   │   │   ├── client/             # ClientHome, Dashboard, SubmissionHistory, ExportDataPage, ClientSupport, ClientNotifications
│   │   │   ├── team/               # TeamHome, IngestUpload, IngestDatabaseConnection, TeamHistory, SupportInbox
│   │   │   └── admin/              # AdminHome, PendingUploads, ConfirmSchema, PipelineHealth, DataQualityLog,
│   │   │                           # Tenants, TeamMembers, TenantDashboardView, TenantHealth, TenantComparison,
│   │   │                           # UsageDashboard, AdminHistory, AuditTrail
│   │   ├── components/             # Sidebar, TopBar, HeliosLogo, ThemeToggle, dashboard/* (8 widgets),
│   │   │                           # admin/*, client/*, team/*, shared/*, ui/*
│   │   ├── services/               # apiClient.ts + domain service wrappers (auth, dashboard, upload, etc.)
│   │   ├── types/                  # TypeScript interfaces per domain
│   │   └── utils/                  # currency.ts (₹ Lakhs/Crores), formatters.ts, unwrapList.ts
│   ├── package.json
│   └── Dockerfile
├── pipeline/                       # Primary Medallion ETL package (added to sys.path by backend/app/main.py)
│   ├── runner.py                   # ThreadPoolExecutor (2 workers), run_batch(), cancel/stalled recovery
│   ├── submission.py               # Lakeflow job submission helpers
│   ├── helios_lakeflow_job.json    # Databricks Lakeflow job definition
│   ├── ingestion/                  # read_source.py, bronze_loader.py, run_bronze.py
│   ├── schema_inference/           # template_definitions.py, column_matcher.py, type_detector.py,
│   │                               # date_detector.py, inference_engine.py
│   └── cleaning/                   # dedup.py, null_handler.py, currency_cleaner.py, date_standardizer.py,
│                                   # silver_writer.py, run_silver.py
├── database/
│   ├── 00_catalog_setup.sql        # Creates `helios` catalog & 5 schemas (platform, meta, bronze, silver, gold)
│   ├── run_all.sql / run_all.py    # Schema & DDL deployment runners
│   ├── platform/                   # 01_tenants .. 18_backfill_new_columns + row_filters.sql
│   ├── meta/                       # 01_etl_audit_log, 02_data_quality_log, 03_audit_trail
│   ├── bronze/                     # 01_raw_orders, 02_raw_shipping
│   ├── silver/                     # 01_orders_clean, 02_shipping_clean
│   └── gold/                       # 01..05 dim tables, 06..08 fact/summary tables + procedures/01..09
├── demo-db/                        # Local Postgres & MySQL seed SQL for Docker Compose
├── resources/                      # Databricks Asset Bundle job YAML (helios_lakeflow_pipeline.job.yml)
├── scripts/
│   ├── data/helios_indian_data/    # Sample org01..org10 orders & shipping CSV/XLSX datasets
│   ├── maintenance/                # Schema migrations, reset scripts, gold procedure deployment, backfill
│   └── verify/                     # End-to-end verification, RBAC, tenant isolation, and performance scripts
├── databricks.yml                  # Databricks Asset Bundle config (dev/prod targets)
└── docker-compose.yml              # backend (8000), frontend (5173->80), demo-postgres (5433), demo-mysql (3307)
```

---

## 4. End-to-End Data Pipeline & Module Flow

```mermaid
flowchart LR
    U["Upload CSV/XLSX\n(uploads.py / IngestUpload.tsx)"] --> B["Bronze Ingestion\n(pipeline/ingestion/)\nbronze.raw_orders / raw_shipping"]
    B --> SI["Schema Inference & SHA-256 Dedup\n(pipeline/schema_inference/\nduplicate_detector.py)"]
    SI -->|409 Conflict if duplicate| D["Duplicate Dialog\n(Override w/ >=5 char reason)"]
    SI --> P["Staged in Pending\n(platform.pending_uploads\nplatform.inferred_schema)"]
    D --> P
    P --> HR{"Human Review Gate\n(ConfirmSchema.tsx\nconfirmations.py)"}
    HR -->|Reject + Reason| REJ["Rejected + meta.audit_trail"]
    HR -->|Approve & Run| RUN["Background Runner\n(pipeline/runner.py\nThreadPoolExecutor)"]
    RUN --> SC["Silver Cleaning\n(pipeline/cleaning/run_silver.py)\nDedup, Nulls, INR ₹, ISO Dates"]
    SC -->|Valid Rows| SIL["silver.orders_clean\nsilver.shipping_clean"]
    SC -->|Malformed Rows| DQ["meta.data_quality_log\n(Downloadable CSV)"]
    SIL --> GOLD["Gold Stored Procedure\nCALL gold.sp_run_gold_pipeline\n(dims + facts + daily summary)"]
    GOLD --> BI["Owner Dashboard & Admin Oversight\n(8 Widgets in ₹ + Notifications)"]
```

### Concrete Execution Handoffs
1. **Upload & Bronze Landing:** `frontend/src/pages/team/IngestUpload.tsx` posts multipart file to `POST /api/uploads` (`backend/app/api/uploads.py` → `UploadService`). Team members are verified against `platform.team_assignments`. `DuplicateDetector` checks SHA-256 file hashes (raising `DuplicateSubmissionException` → HTTP `409` unless `override_duplicate=true` with a ≥5-character `override_reason`). Raw rows are written to `bronze.raw_orders` or `bronze.raw_shipping`.
2. **Schema Inference:** `pipeline/schema_inference/inference_engine.py` uses `rapidfuzz` (`column_matcher.py`), `type_detector.py`, and `date_detector.py` against `template_definitions.py` to map source headers to canonical columns, storing results in `platform.inferred_schema` and `platform.pending_uploads`.
3. **Human Review Gate:** Operators open `ConfirmSchema.tsx` (`/admin/confirm-schema/:batchId` or `/team/confirm-schema/:batchId`), inspect preview rows (`GET /api/uploads/{batch_id}/preview`), optionally adjust mappings, and call `POST /api/uploads/{batch_id}/confirm` (`confirmations.py` → `ConfirmationService`). Approving submits `pipeline.runner.run_batch(tenant_id, batch_id)` to the `ThreadPoolExecutor(max_workers=2)`.
4. **Silver Cleansing (`pipeline/cleaning/run_silver.py`):**
   - Updates `platform.pipeline_status` to `silver_running`.
   - Runs `dedup.py`, `null_handler.py`, `currency_cleaner.py` (standardizing `$`, `USD`, `Rs`, `INR` into `₹`), and `date_standardizer.py` (ISO 8601).
   - Writes clean rows to `silver.orders_clean` / `silver.shipping_clean` (`silver_writer.py`), quarantines bad rows to `meta.data_quality_log`, and logs metrics to `meta.etl_audit_log`.
   - Checks `cancel_requested` in `platform.pipeline_status` before/after Silver.
5. **Gold Dimensional Modeling (`database/gold/procedures/09_sp_run_gold_pipeline.sql`):**
   - `runner.py` sets `status = 'gold_running'` and executes `CALL {catalog}.gold.sp_run_gold_pipeline(tenant_id, batch_id)`.
   - The SQL procedure sequentially runs: `sp_load_dim_date`, `sp_load_dim_product`, `sp_load_dim_customer`, `sp_load_dim_shipping_mode`, `sp_load_dim_delivery_status`, `sp_load_fact_orders`, `sp_load_fact_shipments`, and `sp_refresh_daily_summary`.
   - On completion, `platform.pipeline_status` transitions to `success`, dashboard cache is cleared, and `platform.notification_log` alerts the Organization Owner.
6. **Startup Recovery:** On FastAPI startup (`backend/app/main.py` lifespan), `mark_stalled_runs_on_startup()` in `pipeline/runner.py` marks interrupted in-flight runs as stalled/failed so the UI can retry or restart them.

---

## 5. Database & Unity Catalog Schema Map

Initialized via `database/00_catalog_setup.sql` under the `helios` (or configured `DATABRICKS_CATALOG`) Unity Catalog:

- **`platform` (Control Plane & Multi-Tenancy):**
  - `tenants`: Organization registry, metadata (address, 6-digit PIN, state, 15-char GSTIN), active status.
  - `users`: User accounts, bcrypt hashes, `role` (`smb_owner`, `team_member`, `admin`), `tenant_id`, `must_change_password`.
  - `team_assignments`: Maps `team_member` `user_id` ↔ `tenant_id`.
  - `pending_uploads`, `inferred_schema`: Staged batch metadata, column mappings, confidence scores, internal notes, review decisions.
  - `pipeline_status`: Batch lifecycle (`stage`, `status`, `cancel_requested`, `last_heartbeat_at`, `error_message`).
  - `db_connections`: Encrypted external DB connection configs.
  - `notification_log`, `support_messages`: In-app alerts and owner-to-ops ticketing.
- **`meta` (Observability & Governance):**
  - `etl_audit_log`: Per-stage row counts, status, and timestamps.
  - `data_quality_log`: Quarantined rows, rule violations, severity levels.
  - `audit_trail`: Immutable log of admin actions, schema approvals/rejections, duplicate overrides, cancellations, and password resets.
- **`bronze` (Raw Landing):** `raw_orders`, `raw_shipping`.
- **`silver` (Cleansed Domain Tables):** `orders_clean`, `shipping_clean`.
- **`gold` (Star Schema & Rollups):**
  - Dimensions: `dim_date`, `dim_product`, `dim_customer`, `dim_shipping_mode`, `dim_delivery_status`.
  - Facts & Aggregates: `fact_orders`, `fact_shipments`, `fact_orders_daily_summary`.
- **Row-Level Isolation:** `database/platform/row_filters.sql` defines Unity Catalog row filters, supplemented in application code by `TenantContext`.

---

## 6. Backend Architecture & API Map

### Layered Pattern
`API Router (backend/app/api/)` → `Dependencies (core/dependencies.py)` → `Service (app/services/)` → `Repository (app/repositories/)` → `DatabricksConnectionPool (app/db/base.py)`

- **Connection Pooling (`app/db/base.py`):** `DatabricksConnectionPool` maintains a thread-safe LIFO queue of warm `databricks-sql-connector` connections wrapped in `PooledConnection` (`.close()` returns the connection to the pool rather than tearing down TLS).
- **Auth & RBAC (`app/core/dependencies.py`):**
  - `get_current_user` validates HS256 JWT Bearer tokens and checks `is_active` in `platform.users`.
  - `require_role(*roles)` blocks users with `must_change_password=True` (HTTP `403`) and enforces role membership (`require_smb_owner`, `require_team_or_admin`, `require_admin`).
  - `get_tenant_context` returns `TenantContext` (`app/core/tenant_context.py`), which enforces `enforce_tenant_boundary()` so `smb_owner` can only query their own `tenant_id`.
- **Global Exception Handlers (`app/main.py`):**
  - `HeliosException` → standardized JSON error payload (`success: false`, `message`, `detail`, `details`, `error_type`).
  - `DuplicateSubmissionException` → HTTP `409 Conflict` with overlap metrics.
- **Feature-Flag Middleware (`app/main.py`):** When `ENABLE_DB_CONNECTION` is `False`, all requests to `/api/db-connections*` and `/api/v1/db-connections*` return `404 Not Found` for all roles.

### Mounted API Routers (`app/main.py` & `app/api/v1/api.py`)
All core routers are mounted under `/api/<resource>` (in `main.py`) **and** `/api/v1/<resource>` (in `api/v1/api.py`):
- `/auth` (login, `/me`, password change)
- `/profile` (user & organization profile)
- `/tenants` (organization CRUD, owner assignment enforcing 1-active-owner-per-org, password reset)
- `/team-members` (staff onboarding, tenant assignments)
- `/team` (`team_home.py` — assigned orgs, pending counts, open tickets)
- `/uploads` (`uploads.py` + `confirmations.py` — upload, `/pending`, `/{batch_id}/preview`, `/{batch_id}/confirm`, reject)
- `/db-connections` (external Postgres/MySQL/MSSQL ingestion, gated by `ENABLE_DB_CONNECTION`)
- `/pipeline` (`pipeline_health.py` — stage telemetry, cancel, retry, restart)
- `/data-quality` & `/quality` (violation logs, severity filters, UTF-8 BOM CSV export)
- `/dashboard` (`/summary`, revenue trends, category/segment/shipping mode/late delivery/discount-vs-profit/top products, with `X-Timing-*` headers)
- `/export` (cleaned CSV & `reportlab` PDF executive summaries)
- `/history`, `/notifications`, `/support`, `/oversight` (admin cross-tenant health, comparison, usage, view-as dashboard), `/audit`
- `/v1/health`, `/v1/datasets` (additional v1 endpoints in `api/v1/endpoints/`).

---

## 7. Frontend Architecture & Routing

- **API Client (`frontend/src/services/apiClient.ts`):** Uses `VITE_API_BASE_URL` (default `/api/v1`). Request interceptor attaches `Authorization: Bearer <helios_token>` and `X-Tenant-ID`. Response interceptor clears storage and redirects to `/login` on `401`.
- **Route Guards (`frontend/src/routes/index.tsx`):**
  - `RootRedirect` routes authenticated users by role (`/client/home`, `/team/home`, `/admin/home`) or to `/change-password` if `must_change_password` is true.
  - `ProtectedRoute` enforces `allowedRoles`.
  - `AdminPrefixGuard` & `TeamPrefixGuard` dynamically redirect shared operational routes between `/admin/*` and `/team/*` while blocking `team_member` from admin-only prefixes (`/admin/team`, `/admin/oversight`, `/admin/tenant-health`, `/admin/tenant-compare`, `/admin/usage`, `/admin/audit`).
  - `smb_owner` routes to `/client/*` are strictly read-only; any ingestion/upload URLs under `/client/*` redirect to `/client/home`.

### Portals & Key Views
- **Organization Owner (`/client/*`, `ClientLayout`):** `ClientHome`, `Dashboard` (8 Recharts widgets: `RevenueTrendChart`, `MonthlyRevenueWidget`, `CategoryRevenueWidget`, `CustomerSegmentWidget`, `TopProductsWidget`, `ShippingModeWidget`, `LateDeliveryWidget`, `DiscountProfitWidget`), `SubmissionHistory`, `ExportDataPage`, `ClientSupport`, `ClientNotifications`, `Profile`.
- **Operations Team (`/team/*`, `AdminLayout`):** `TeamHome`, `IngestUpload`, `PendingUploads`, `ConfirmSchema`, `PipelineHealth`, `DataQualityLog`, `Tenants`, `TeamHistory`, `SupportInbox`, `Profile` (+ `IngestDatabaseConnection` if `VITE_ENABLE_DB_CONNECTION=true`).
- **Administrator (`/admin/*`, `AdminLayout`):** `AdminHome`, all operational views above, plus `TeamMembers`, `TenantHealth`, `TenantComparison`, `UsageDashboard`, `TenantDashboardView` (view-as any org), and `AuditTrail`.

---

## 8. Local Development, Docker & Testing

- **Docker Compose (`docker-compose.yml`):**
  - `backend` on `:8000` (mounts `./backend/app` and `./pipeline`)
  - `frontend` on `:5173` (Nginx serving built Vite app on `:80`, proxying to `backend:8000`)
  - `demo-postgres` on `:5433` and `demo-mysql` on `:3307` (seeded from `demo-db/`)
- **Tests (`backend/tests/`):** Run with `pytest` from `backend/` (`pytest.ini` configured). Covers auth, tenant creation, bronze/silver/gold pipeline, dashboard date filters, pagination, sorting, export, RBAC, and audit trail.
- **Verification & Maintenance (`scripts/verify/`, `scripts/maintenance/`):** Contains standalone scripts for verifying tenant isolation, RBAC, Indian currency/number accuracy (`scripts/data/helios_indian_data/`), gold procedures, and schema migrations.

---

## 9. "Where to Edit" Quick Lookup Table

| Task | Files to Inspect / Edit |
| :--- | :--- |
| **Add a new API endpoint** | `backend/app/schemas/*.py` → `backend/app/repositories/*.py` → `backend/app/services/*.py` → `backend/app/api/*.py` (and register in `main.py` & `api/v1/api.py` if new router). |
| **Add or update a Dashboard widget** | `backend/app/repositories/dashboard_repository.py` → `services/dashboard_service.py` → `api/dashboard.py` → `frontend/src/services/dashboardService.ts` → `frontend/src/components/dashboard/*` → `pages/client/Dashboard.tsx`. |
| **Modify Silver data cleaning rules** | `pipeline/cleaning/` (`currency_cleaner.py`, `date_standardizer.py`, `dedup.py`, `null_handler.py`, `run_silver.py`). |
| **Modify Schema Inference matching** | `pipeline/schema_inference/` (`template_definitions.py`, `column_matcher.py`, `type_detector.py`, `inference_engine.py`). |
| **Modify Gold tables or KPI rollups** | `database/gold/*.sql` and `database/gold/procedures/*.sql` (deploy via `scripts/maintenance/deploy_gold_procedures.py`). |
| **Add a Frontend page / route** | `frontend/src/pages/...` → `frontend/src/routes/index.tsx` → `frontend/src/components/Sidebar.tsx`. |
| **Change RBAC or tenant isolation** | `backend/app/core/dependencies.py`, `backend/app/core/tenant_context.py`, `backend/app/services/rbac_service.py`, `frontend/src/routes/index.tsx`. |

---

## 10. Important Codebase Gotchas for AI Agents

1. **`pipeline/` vs `backend/pipeline/`:** `backend/app/main.py` prepends `REPO_ROOT` (`c:\Project\Helios`) to `sys.path`, and `docker-compose.yml` mounts `./pipeline:/app/pipeline`. Always verify changes against the root `pipeline/` package first (and keep `backend/pipeline/` in sync if running directly from `backend/` without `main.py` path injection).
2. **Dual API Mounts (`/api/*` and `/api/v1/*`):** Routers are mounted on both `/api/...` in `backend/app/main.py` and `/api/v1/...` in `backend/app/api/v1/api.py`. The frontend `apiClient.ts` defaults to `/api/v1`.
3. **Feature-Flagged DB Connections:** `ENABLE_DB_CONNECTION` (backend) and `VITE_ENABLE_DB_CONNECTION` (frontend) default to `false`. When `false`, `/db-connections` returns `404` via middleware and frontend routes redirect to `home`.
4. **Currency & Numbering:** All financial metrics are standardized to Indian Rupees (`₹`) and formatted on the frontend using Indian numbering (Lakhs/Crores) via `frontend/src/utils/currency.ts`.
5. **1-Active-Owner Constraint:** Each `tenant` can have at most **one** active `smb_owner` user; owner assignment/reassignment logic lives in `backend/app/services/owner_service.py` and `tenants.py`.
6. **Strict `smb_owner` Read-Only Scope:** Organization Owners cannot upload data, view pending batches, or access other tenants; always enforce `TenantContext` on new owner-facing queries.
