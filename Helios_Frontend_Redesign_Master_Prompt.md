# Helios — Complete Frontend Redesign Master Prompt

## 1. Role and primary objective

Act as a senior frontend engineer, enterprise product designer, and UI/UX implementation specialist. You are working on the **existing Helios repository**, not creating a new project.

Helios is a multi-tenant Enterprise Data Warehouse and Business Intelligence platform for Indian small and medium businesses in e-commerce and supply chain analytics. It already has working role-based portals, Databricks-backed analytics, data ingestion, schema inference and review, pipeline observability, data quality, exports, support, and administration.

Your assignment is to completely redesign the **frontend presentation layer** into a polished, cohesive, professional enterprise data intelligence application. Preserve every existing feature, business rule, workflow, live data integration, and authorization boundary.

**The result must be the same functional Helios application with a redesigned frontend, not a new application, a static prototype, or a feature expansion.**

Read this prompt and `PROJECT_CONTEXT.md` in full before editing code. Treat the actual repository and its existing contracts as the source of truth if the context document differs from implementation. Do not assume a described page, component, or endpoint exists until you inspect it. Report mismatches rather than making up functionality.

## 2. Visual reference and design target

Primary inspiration:
- [ERP Dashboard for Warehouse Portfolio Management — Shakuro (Matrix)](https://dribbble.com/shots/27327031-ERP-Dashboard-for-Warehouse-Portfolio-Management)
- The accompanying reference screenshots, if supplied: full dark layout, full light layout, profile dropdown and detailed chart close-up.

Examine the reference before implementation if accessible. Capture its **design principles**, not its brand assets or proprietary screen composition:
- Quiet, compact enterprise interface that emphasizes meaningful information.
- A persistent, unobtrusive sidebar; a slim global header; structured analytical work areas.
- Near-black and clean light surfaces, thin separators, limited elevation, careful use of color.
- Unboxed or lightly separated KPI clusters; substantial plotting area; compact secondary analysis.
- Thin lines, readable axes, subtle grids, small chart legends, precise interactive tooltips.
- Consistent typography and restrained spacing rather than oversized cards, gradients, or decorative illustrations.
- Compact menus and well-organized interactions.

Create a visually distinct Helios identity: use the existing Helios logo/branding, original design tokens, role-specific layouts, and charts suited to Helios data. Do not reproduce the Matrix logo, people, content, metrics, promotional panels, exact compositions, or visually indistinguishable screens. Do not add an AI upgrade card, fake alerts, CRM tabs, leasing/warehouse metrics, marketing content, or OS window chrome just because these appear in the reference.

If the reference URL is unavailable, use the screenshots and design specification below. The actual interface must remain Helios-specific.

## 3. Non-negotiable scope and safety boundaries

### Allowed
- Modify files **only inside `frontend/`** for the visual redesign, presentation components, layout composition, styling, accessibility, and frontend UI tests.
- Refactor presentation code into reusable components where it improves consistency without changing observable behavior.
- Reorganize the visual grouping of existing information and navigation while retaining every existing route and its accessibility/permission rules.
- Improve responsive behavior, focus states, keyboard navigation, dark/light consistency, and loading/empty/error presentation.
- Use the existing working actions and real API data with improved styling.

### Forbidden
- Do not modify `backend/`, `pipeline/`, `database/`, `resources/`, `scripts/`, demo databases, Databricks deployment configuration, Docker Compose, or root project configuration.
- Do not alter backend APIs, API contracts, request/response payloads, endpoint paths, database schema, SQL procedures, pipeline behavior, business logic, security, tenant isolation, encryption, authentication, permissions, feature flags, or validation semantics.
- Do not change backend-facing service wrappers, API-client interceptors, authentication/session handling, route guards, or authorization rules as part of styling. Keep existing data-fetching and mutation behavior intact. If a required presentation change appears to need an exception, stop that change and explain why; do not silently widen scope.
- Do not change React Router paths, redirects, deep links, default role landing destinations, or existing route availability.
- Do not create new features, APIs, dashboards, workflow steps, settings, filters, user actions, search services, widgets, permissions, or analytics calculations. Only redesign capabilities that already exist.
- Do not hardcode KPI values, chart points, counts, organization names, user names, status values, example records, dates, or dummy data into production views. Do not replace API integrations with temporary mocks. Test fixtures may be used solely in isolated frontend tests.
- Do not add new frameworks, libraries, UI kits, or dependencies, upgrade versions, or change package lockfiles unless the owner explicitly approves separately.
- Do not remove existing features, useful labels, accessible controls, error explanations, data columns, export behaviors, or workflow confirmations to make a page look simpler.
- Do not replace the application with a template, start a second frontend, generate unused demo pages, or rewrite all components into one massive file.
- Do not expose secrets, token values, connection credentials, internal-only information, or data from other organizations.
- Do not modify unrelated pre-existing changes. Do not delete work, revert user changes, force-push, commit, or push unless asked.

If a visual improvement cannot be achieved within these constraints, preserve the working functionality and document the limitation.

## 4. Existing frontend stack — retain

| Layer | Existing stack |
|---|---|
| Core | React ^18.3.1, TypeScript ~5.6.2, Vite ^6.0.3 |
| Styling | Tailwind CSS ^3.4.16, clsx, tailwind-merge |
| Charts | Recharts ^2.15.0 |
| Icons | Lucide React ^0.468.0 |
| Routing | React Router DOM ^6.28.0 |
| Forms | React Hook Form ^7.54.2, Zod ^3.24.1, @hookform/resolvers ^3.9.0 |
| HTTP | Axios ^1.7.9 |
| Global behavior | Existing Auth, Theme, Toast and ErrorBoundary providers |

Use the installed versions and existing tooling. Inspect existing font assets and use those if suitable; otherwise use a professional system sans-serif font stack. Do not introduce remote fonts or external runtime dependencies merely for visual styling.

## 5. Repository orientation and audit

Before editing:
1. Read repo instructions, `PROJECT_CONTEXT.md`, frontend package manifest, existing styling config, global CSS, and application entry points.
2. Inspect `git status --short` and current branch; preserve the user's uncommitted work. If starting a branch is appropriate and does not disrupt work, use `feature/frontend-redesign`. Do not switch away from existing in-progress work without checking with the owner.
3. Inventory every route in `frontend/src/routes/index.tsx`, including shared, nested, guarded, conditional, authentication and error routes. Verify the actual layout used by each role.
4. Inspect `App.tsx`, hooks, components, existing theme tokens, services, TypeScript domain types, and data/result state management.
5. Map every visible action and permission to existing functionality. Record which data supplies each KPI, chart, table, status, and filter. Capture current behavior before redesign where practical.
6. Locate all shared loading, empty, error, toast, dialog, table, form, pagination, and status styles. Identify duplicates and potential reuse.
7. Run existing frontend build/type checks/tests, if available, to establish a baseline. Document pre-existing failures and missing runtime prerequisites separately.
8. Produce a concise implementation plan and then implement it. Do not stop after a design proposal or request approval for routine in-scope styling decisions.

Likely areas:
```text
frontend/src/
├── App.tsx
├── routes/
├── config/features.ts
├── hooks/
├── layouts/                 # AdminLayout, AuthLayout, ClientLayout, TeamLayout
├── pages/                   # auth, profile, client, team, admin
├── components/              # Sidebar, TopBar, HeliosLogo, ThemeToggle
│   ├── dashboard/
│   ├── admin/
│   ├── client/
│   ├── team/
│   ├── shared/
│   └── ui/
├── services/                # preserve API behavior
├── types/                   # preserve domain contracts
└── utils/                   # preserve currency and formatting behavior
```

Existing actual filenames, route definitions and component ownership take precedence over this orientation.

## 6. Design system implementation

Centralize semantic theme tokens in the existing theme implementation and integrate them with Tailwind and Recharts. Do not scatter raw hexadecimal colors or arbitrary spacing throughout page files. Use CSS variables and existing theme machinery rather than a second theme system.

### Proposed Helios color system

These are initial engineering design tokens, not sampled Matrix colors. Adjust slightly for contrast and readability; retain a coherent identity.

| Semantic token | Dark | Light |
|---|---|---|
| App background | #101219 | #FFFFFF |
| Sidebar background | #0B0E15 | #F6F7F9 |
| Content surface | #141822 | #FFFFFF |
| Elevated/popover surface | #1A1E29 | #FFFFFF |
| Interactive hover surface | #242936 | #EEF1F5 |
| Subtle border/grid | #292E3A | #E5E7EB |
| Primary text | #F2F4F8 | #161B26 |
| Secondary text | #A4ACBC | #545F71 |
| Muted text | #8B94A6 | #687182 |
| Brand/action accent | #4388F5 | #245CC6 |
| Success | #25C58B | #087D55 |
| Warning | #F3B34B | #946000 |
| Error | #F07178 | #B42335 |
| Chart magenta | #ED4798 | #C52276 |
| Chart steel | #9CA9CD | #61739A |

Use chart blue, magenta, green, steel and amber judiciously. Keep semantic status colors separate from categorical series colors. Ensure colors remain readable in light mode; success/error/warning text and controls must not rely on color alone.

Use a subtle warm accent for the existing Helios identity if consistent with the logo. Avoid gratuitous gradients, glassmorphism, neon outlines and saturated full-surface backgrounds. Use shadows only where elevation is meaningful, such as menus and dialogs.

### Typography
- Use existing suitable font or system stack such as `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`; only reference Inter if already present or gracefully fall back.
- Page title: approximately 24–28px, medium/semibold.
- Section heading: 16–18px.
- Body and table text: 13–14px.
- Labels/metadata: 12–13px, not illegibly small.
- KPI values: 26–32px, tabular numbers where practical.
- Chart ticks and legends: 11–12px at desktop, adapt to narrower containers.
- Maintain readable line heights and avoid excessive all-caps.

### Spacing and geometry
- Use a 4px base scale (4, 8, 12, 16, 20, 24, 32px).
- Typical desktop content inset: 24px; tablet/mobile: 16px.
- Desktop sidebar: approximately 216–240px, adjusted to actual labels.
- Header: approximately 56–64px.
- Controls: 32–40px visual height on desktop; larger touch targets on mobile.
- Small radius (4–8px) for controls, 8–12px for elevated containers; prefer thin 1px separators to numerous rounded cards.
- Establish regular alignment of headings, labels, charts, table columns and page margins.
- Use motion sparingly (roughly 120–200ms), preserve reduced-motion preferences.

### Shared components
Audit and reuse the existing UI components; create or improve presentation abstractions only when repeated needs justify them:
- Application shell, sidebar/nav item/group, page header and toolbar.
- KPI group/value and section containers.
- Buttons, icon buttons, inputs, selects, date controls, labels, checkboxes, segmented controls where existing behavior supports them.
- Table, sortable header, filters, pagination, row actions and status label.
- Chart wrapper, legend, tooltip, axis formatting and responsive container.
- Dropdown/menu, modal, confirmation dialog, toast.
- Loading skeleton, empty state, error state.

Keep props explicit, typed and easy to understand. Prefer composition over complex generic abstraction. Preserve existing handlers and data flow. No dead code or redundant components.

## 7. Shared application shell and navigation

Implement a consistent visual shell for all authenticated portals, using their actual layouts.

- Existing Helios identity in the sidebar, clear active route styling, compact line icons, readable text and appropriate grouping.
- Distinct role-appropriate navigation; preserve existing targets, ordering where workflow-critical, feature gating, nested routes, and active state behavior. Never reveal hidden or unauthorized modules.
- Slim header with existing page context, theme controls, profile/account actions and any notification elements that already exist. Only show controls the app actually supports.
- Profile menu should use real account information and existing actions; do not add unsupported account/security/settings/help links.
- Maintain theme preferences using existing Theme provider and ThemeToggle, including initial theme, reload and chart colors.
- Use existing sidebar collapsing/drawer behavior if available. Where necessary for responsive presentation, implement a local accessible navigation drawer without changing routes or permissions.
- Use a search field or command shortcut only if existing functional search is available. Do not introduce an inert look-alike.
- Content should remain the main focus; do not insert decorative hero banners, marketing messages, AI cards or filler badges.
- Existing primary actions must remain prominent and discoverable.
- At mobile widths provide accessible nav, scrollable content, appropriate stacking and table overflow, not a miniature desktop screenshot.

## 8. Page-by-page redesign

All pages in the real route inventory are in scope, including those not listed here. These names are from PROJECT_CONTEXT.md and must be reconciled with the repository. Reuse shared operational views for team/admin; do not maintain unnecessary duplicate implementations.

### 8.1 Organization Owner — ClientLayout / /client/*
Role: `smb_owner`. Strictly read-only, single-organization scope. Do not expose ingestion, review, pipeline mutations or cross-organization navigation.

| Existing page | Visual implementation direction |
|---|---|
| ClientHome | Clear business summary using the existing metrics and actions; compact information groups and useful hierarchy, not invented KPIs. |
| Dashboard | Analytical canvas, existing date filters and KPI summaries if present, primary time-series chart, secondary analyses grouped by relationships. Keep all eight widgets and behaviors. |
| SubmissionHistory | Compact status-oriented history table; retain real columns, dates, pagination, sorting, filters and permitted actions. |
| ExportDataPage | Clear export choices and existing date/options forms; preserve the cleaned CSV/PDF behavior and feedback. |
| ClientSupport | Clean support layout with readable conversation/ticket information and existing submission flow. |
| ClientNotifications | Structured notification list, timestamps/state and only existing read/actions. |
| Profile | Organized read-only/editable sections according to existing permissions and fields. |

#### Business analytics: all eight existing widgets must remain

| Widget | Visual treatment (use existing series and data semantics) |
|---|---|
| RevenueTrendChart | Give the trend sufficient width and height; fine grid, clear ₹ ticks, tooltip and legend as applicable. |
| MonthlyRevenueWidget | Compact time-based comparison chart with legible periods and values. |
| CategoryRevenueWidget | Clear category comparison and labels; preserve complete data, sort and interaction semantics. |
| CustomerSegmentWidget | Compact segment visualization and corresponding values/legend. |
| TopProductsWidget | Ranked comparison of actual returned products and applicable values. |
| ShippingModeWidget | Readable mode comparison, accessible categories and units. |
| LateDeliveryWidget | Clearly communicate the actual late-delivery metrics and denominator/units when provided. |
| DiscountProfitWidget | Preserve the actual relationship and scale; use an informative chart with clearly labeled axes and tooltips. |

Use existing data formats and services, including `frontend/src/utils/currency.ts`. Preserve Indian rupees, Lakhs/Crores, date ranges, empty data, sorting, query parameters, and all available interaction behavior. Do not mix unrelated units on a single unlabeled scale; do not create normalized series, comparison periods, derived scores or change percentages unless already provided by existing application logic.

### 8.2 Operations Team — /team/*
Role: `team_member`. Access restricted to assigned organizations and existing operations; preserve actual shared AdminLayout/TeamLayout usage.

| Existing page | Visual implementation direction |
|---|---|
| TeamHome | Operational overview using existing assigned organizations, pending counts, support items and permitted actions. |
| IngestUpload | Clear upload workspace with current file selection, dataset/organization controls, constraints, progress and feedback; retain duplicate detection and override dialog. |
| IngestDatabaseConnection | Only when existing feature flag permits. Style connection forms, masked credential handling, existing test/ingest controls and error feedback; no connector changes or new controls. |
| PendingUploads | Review queue with existing batch metadata, statuses, filtering, pagination and review actions. |
| ConfirmSchema | Structured schema review: existing source-to-target mappings, preview rows, confidence indicators, adjustments, notes, approval/rejection and validation. Keep every field and meaningful warning visible. |
| PipelineHealth | Status-focused operational view, stage telemetry, errors, times and allowed actions. Use Bronze/Silver/Gold stage presentation only when grounded in existing status data. Preserve cancel/retry/restart confirmation and unavailable-action behavior. |
| DataQualityLog | Violation details, severity, existing filters and CSV export; legible long messages and row details. |
| Tenants | Assigned-organization views and existing permissions. |
| TeamHistory | Readable operational history and existing detail/actions. |
| SupportInbox | Existing conversation/ticket workflows and status feedback. |
| Profile | Existing account settings and permissions. |

Critical workflows: preserve upload multipart behavior; duplicate override reason validation; pending schema review, preview, approval and rejection; pipeline status monitoring and conditional controls; data-quality downloads. No backend or pipeline modifications. Do not invent progress percentages, elapsed estimates or stage record counts absent from current data.

### 8.3 System Administrator — AdminLayout / /admin/*
Role: `admin`. Preserve global visibility and existing restrictions; share the operational components described above wherever the existing code does so.

| Existing page | Visual implementation direction |
|---|---|
| AdminHome | Platform overview based only on existing cross-tenant metrics and actions. |
| PendingUploads / ConfirmSchema | Same coherent operational design, with existing admin permissions unchanged. |
| PipelineHealth / DataQualityLog | Shared operational patterns with existing admin filters and allowed controls. |
| Tenants | Organization management table and forms; preserve create/edit/status, owner assignment, password reset and all existing constraints. |
| TeamMembers | Staff management and organization assignment using existing workflows. |
| TenantDashboardView | Admin view-as organization dashboard; keep selected organization context explicit and reuse existing analytics components. |
| TenantHealth | Existing health metrics with readable statuses and comparison context. |
| TenantComparison | Align actual comparable metrics and label units; preserve selection and filters. |
| UsageDashboard | Make existing platform usage data legible and useful. |
| AdminHistory | Existing activity/history table and controls. |
| AuditTrail | Readable, filterable audit table with existing immutable record behavior and detail. |
| Shared upload, support and profile routes | Preserve their actual availability and design consistently. |

Do not change the one-active-owner-per-organization constraint, organization assignment behavior, password-reset security, role visibility, tenant scoping, or audit actions.

### 8.4 Authentication, profile and system states
Redesign Login, ChangePassword, AuthLayout, Profile, and actual fallback/error pages and dialogs. Keep authentication field names, validation, submit behavior, password requirements, forced change-password routing, session expiration, error messages, and redirect logic unchanged. Keep existing recovery capabilities only; do not add unsupported authentication options or registrations.

## 9. Charts and dashboard composition

Use Recharts already installed. Create consistent presentation configurations or lightweight wrappers where beneficial.
- Desktop: prefer an aligned grid with an appropriately prominent principal trend and smaller secondary visualizations below or beside it. Separate logically related modules with subtle rules or restrained surfaces, not redundant nested cards.
- Use one coherent page title and existing filters; no repeated titles or explanations that provide no information.
- Reserve sufficient plot area; avoid clipping titles, tooltips, axes, units, long categories and legends.
- Style axis/grid lines and chart labels to the theme. Use semantically consistent series colors across the application.
- Preserve exact data and aggregation semantics. Clearly label currencies, counts, percentages, dates, and other units.
- Keep existing tooltip values, filters, range selection, drill-through or click actions if present. Do not invent controls.
- Preserve accessible representations and provide meaningful chart name/summary where appropriate using actual data.
- Support no results, zero values, null/missing values, partial responses and loading gracefully; never fabricate a number for missing data.
- ResponsiveContainer or current equivalent must have an actual nonzero parent size; verify charts resize without warnings.
- Keep rendering efficient; don't introduce new requests or excessive recalculation just for styling.

## 10. Tables, forms, dialogs and feedback

### Tables
Retain columns and exact server/client pagination, filtering, sorting and action behavior. Align numeric values consistently, wrap long labels or provide accessible truncation/reveal, expose row actions only if allowed. Use compact headers, thin horizontal rules, readable row states, existing status text, keyboard-accessible controls, and horizontal overflow where needed on small screens.

### Forms
Preserve React Hook Form registrations, Zod schemas, default values, input types, submitted payloads, disabled/loading states, error mapping, required/optional behavior and validation timing. Group related inputs for clarity. Maintain associated labels and clear in-context errors. No hidden validation errors or new required fields.

### Dialogs and menus
Restyle existing confirmation, duplicate override, schema approval/rejection, cancellation/retry/restart and management dialogs. Preserve all consequences and existing buttons/handlers. Use focus management, Escape behavior where safe, accessible names, visible close/cancel controls and proper stacking; no accidental destructive action.

### Loading, empty, failure, success
Provide consistent skeletons or indicators, no arbitrary artificial delays. Keep retry actions only where already available and wired. Use concise existing error information without exposing credentials or internal stack traces. Maintain existing toast behavior. Disable duplicate submission only as already dictated by workflow state.

## 11. API, authorization and feature flag invariants

The redesign is not an opportunity to redesign these contracts. Preserve:
- Existing `VITE_API_BASE_URL`, default `/api/v1`, and actual request/response handling.
- `apiClient.ts` JWT Bearer and `X-Tenant-ID` interceptors, and 401 session cleanup/redirect.
- Auth provider and role names: `smb_owner`, `team_member`, `admin`.
- Role landing routes `/client/home`, `/team/home`, `/admin/home` and forced `/change-password` behavior.
- `ProtectedRoute`, root redirects, admin/team prefix guards, role-sensitive base paths and current route definitions.
- Tenant-scoped owner read-only access; assigned-tenant team access; admin cross-tenant access.
- `VITE_ENABLE_DB_CONNECTION` gating (default false) and existing disabled-route behavior.
- Existing upload/confirmation/history/pipeline/data quality/dashboard/export/support/notification/oversight/audit requests.
- Currency formatting, response unwrapping, sorting, date ranges, pagination and existing service contracts.

Do not expose an operation through a newly visible button which was previously restricted. CSS hiding does not substitute for route guards or existing permission checks.

## 12. Implementation sequence

Execute the work in manageable, reviewable phases; do not leave the application in a broken mixed-theme state.

1. **Audit and baseline:** route/action inventory, existing tests/build, actual UI components and known issues.
2. **Design foundation:** semantic tokens, typography, spacing, dark/light mapping and shared UI primitives within existing architecture.
3. **Application shell:** role layouts, sidebar, header, theme toggle, profile menu, mobile viewport behavior.
4. **Shared UI:** tables, form controls, dialogs, statuses, toasts, loading/empty/error states and Recharts styles.
5. **Owner portal:** ClientHome, Dashboard and all eight widgets, history, export, support, notifications and profile.
6. **Operations portal:** TeamHome, ingestion, queue, schema mapping, pipeline health, quality, organization view, history and support.
7. **Admin portal:** overview, organization management, team management, oversight, usage, dashboard view-as, history, audit, shared operations.
8. **Auth/system screens:** authentication layout, login, forced password change, profile and existing fallback pages.
9. **Integration verification:** compare behavior and genuine data against baseline in both themes and all roles.
10. **Cleanup:** remove superseded presentation code proven unused; inspect diff; run tests and build again.

Verify each phase before moving on so issues are easier to isolate. If the task exceeds a single coding session, document completed pages and exact remaining work rather than claiming completion.

## 13. Coding standards

- Write simple, maintainable, human-readable TypeScript and React.
- Favor small cohesive files; avoid giant components, nested condition overload, duplicate logic, excessive abstraction and unnecessary helper functions.
- Follow the repo's conventions; preserve existing aliases and imports.
- Strictly type props and preserve domain types; avoid introducing `any`, unsafe assertions or error suppression.
- Preserve component keys, state ownership and fetch/mutation lifecycles during visual extraction.
- Use readable class names and shared semantic tokens; avoid repeated inline styles or hardcoded visual constants outside the theme configuration except where justified.
- Keep only useful comments. Remove newly unused imports, styles and components after proving no references.
- Avoid unnecessary extra API calls, expensive effects, React key remounts, stale closures, or added bundle weight.
- Use existing Lucide icons consistently; icon-only controls require an accessible name and appropriate tooltip where helpful.
- Maintain keyboard navigation, visible focus, sufficient contrast (WCAG AA target), semantic labels and reduced motion.
- Do not use iconography, icons plus text, or badge-like elements for purely decorative repetition.

## 14. Verification and acceptance checklist

Test actual existing functionality rather than only inspecting screenshots.

### Scope
- [ ] Every changed tracked/untracked implementation file is under `frontend/` and changes are intentional.
- [ ] No backend, pipeline, database, infrastructure or root config changes.
- [ ] No new dependencies or unapproved lockfile/version changes.
- [ ] No new features, fake production data or removed workflows.
- [ ] Existing API integration, permissions and route mappings unchanged.

### Visual
- [ ] Every route in inventory uses the coherent redesign, including secondary and system screens.
- [ ] Dark and light modes both look complete; reload behavior preserved.
- [ ] Desktop (e.g. 1440px), laptop (1280px), tablet (768px) and mobile (375–390px) layouts inspected.
- [ ] No unintended clipping, overlaps, unwanted body scrolling, inaccessible dialogs or contrast failures.
- [ ] Chart legends/tooltips/axes and Indian currency formatting are readable; all eight owner widgets present.
- [ ] Empty, error, loading, disabled and long-content states remain useful.
- [ ] UI has a distinct Helios identity, no copied brand assets or irrelevant reference elements.

### Functional regression
Test only in an authorized local/test environment using test accounts and non-production data. Avoid destructive actions against real organizations. Where a workflow cannot be run safely, report that limitation. Preserve credentials and environment files.
- [ ] Login, logout, session expiration behavior, forced password change and profile.
- [ ] Route redirects, role permissions, direct URL access and tenant selection/scope.
- [ ] Business analytics: live data, all existing filters and widget interactions, export/downloads.
- [ ] Owner history, support and notifications.
- [ ] CSV/Excel upload, validation, duplicate conflict and override workflow.
- [ ] Pending schema preview, editing mappings/notes, approval and rejection.
- [ ] Pipeline status and authorized cancel/retry/restart, with confirmation.
- [ ] Data quality filters and downloads.
- [ ] Organization/owner/team management and assignments.
- [ ] Admin oversight, tenant health/comparison, usage and view-as dashboard.
- [ ] Audit and history screens, support inbox, shared actions.
- [ ] External DB connectors remain hidden when disabled; when enabled in a safe environment, existing connection workflow remains functional.
- [ ] Network requests match baseline in path, method, required headers, payload and semantics.
- [ ] No new console errors, React warnings, or failed requests caused by redesign.

### Build / quality gates
Inspect the actual scripts in `frontend/package.json` and use the existing package manager/lockfile. Run production build (normally `npm run build`), any existing typecheck, lint and frontend test scripts, and if needed the existing project's TypeScript compiler in no-emit mode without installing extra tooling. Do not invent missing script names or report unrun commands as passed.
- Review `git diff --check`, `git diff --stat`, `git status --short`, and the complete changed-file list against the baseline.
- Inspect diffs for accidental API, route logic, auth, feature flag or dependency changes and repair any redesign-introduced regression.
- If backend/Databricks or test credentials are not available, do not fake live results. Clearly distinguish build/static verification from verified end-to-end behavior.
- Fix all unintended UI issues discovered; rerun affected checks after corrections.

## 15. Final delivery report

When implementation is complete, provide a concise report containing:
1. Summary of the frontend redesign and design decisions.
2. All portals and pages redesigned, using the verified route inventory.
3. Shared components and theme changes.
4. Changed-file summary and confirmation of frontend-only scope based on Git diff.
5. Commands actually executed and their results, including pre-existing issues.
6. Manual/browser verification coverage for each role and theme, with untested cases and blockers clearly identified.
7. Any remaining limitations or decisions that require owner verification.
8. Current branch and suggested commit message: `feat(frontend): redesign Helios enterprise interface`.

Do not claim a complete redesign if any existing page remains unreviewed or essential workflow breaks. Do not commit or push unless requested.

**Final instruction:** Implement the complete frontend redesign in the existing repository, not just a concept, a screenshot or a plan. Keep the current Helios functionalities and all backend behavior unchanged. Prioritize professional quality, usability, real data and correctness over cosmetic shortcuts.
