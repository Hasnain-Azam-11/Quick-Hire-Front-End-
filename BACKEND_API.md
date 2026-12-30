# QuickHire Team-First & Marketplace Fallback — Backend API Specification

This document specifies all Django REST Framework (DRF) endpoints required to replace the frontend's local mock store (`src/context/TeamContext.jsx`) with live persistence. The frontend API wrappers are already prepared in [`src/api/team.js`](src/api/team.js) and [`src/api/teamRequests.js`](src/api/teamRequests.js).

> **Base URL:** Same as existing API (`VITE_API_URL` or `/backend`).
> **Auth:** JWT Bearer token (`Authorization: Bearer <access>`). Admin routes require `IsAdminUser` (`user.is_staff = True`).
> **Categories:** Use existing backend slugs (`driving`, `moving`, `handyman`, `caregiving`, `event_staffing`, `cooking`, `construction`, `security`, `gardening`, `tutoring`, `beauty`, `cleaning`).
> **Price Units:** `hour`, `day`, `week`, `month`, `flat`.

---

## Suggested Django Models

1. **`TeamApplication`** — `user (FK)`, `cnic`, `age`, `years_of_experience`, `city`, `categories (JSONField)`, `subcategories (JSONField)`, `pay_model ('salary'|'task')`, `expected_salary (Decimal|null)`, `available_dates (JSONField of YYYY-MM-DD)`, `bio`, `status ('pending'|'approved'|'rejected')`, `admin_note`, `created_at`, `reviewed_at`
2. **`TeamMember`** — `user (OneToOne|null)`, `name`, `phone_number`, `email`, `city`, `categories (JSONField)`, `subcategories (JSONField)`, `pay_model ('salary'|'task')`, `monthly_salary (Decimal|null)`, `available_dates (JSONField)`, `status ('active'|'inactive'|'suspended')`, `years_of_experience`, `rating`, `completed_jobs`, `cnic_masked`, `joined_at`
3. **`FixedPriceRule`** — `category`, `service (blank=True for category default)`, `duration_unit`, `client_price (Decimal)`, `notes`, `updated_at` (unique together: `category, service, duration_unit`)
4. **`TeamRequest`** — `client (FK)`, `title`, `category`, `service`, `services (JSONField)`, `description`, `city`, `area`, `duration_type`, `duration_count`, `duration_unit`, `start_date`, `unit_price`, `fixed_price`, `status ('pending_match'|'assigned'|'in_progress'|'completed'|'no_team_available'|'escalated'|'cancelled')`, `primary_worker (FK TeamMember|null)`, `backup_worker (FK TeamMember|null)`, `backup_swapped (bool)`, `original_primary_worker (FK TeamMember|null)`, `task_pay (Decimal|null)`, `marketplace_job (FK JobPost|null)`, `waiting_in_admin_queue (bool)`, `queue_expires_at (DateTime|null)`, `review_rating`, `review_comment`, `created_at`, `updated_at`
5. **`TeamPenalty`** — `worker (FK TeamMember)`, `team_request (FK TeamRequest|null)`, `reason`, `amount (Decimal)`, `created_by (FK User)`, `created_at`

---

## 1. Team Onboarding & Applications

### `POST /team/applications/`
Worker submits an application to join the QuickHire Team.
- **Auth:** `IsAuthenticated`
- **Request Body:**
```json
{
  "name": "Sana Khalid",
  "phone_number": "03226655441",
  "email": "sana@example.com",
  "city": "Lahore",
  "cnic": "35202-4455667-2",
  "age": 27,
  "years_of_experience": 4,
  "categories": ["caregiving", "tutoring"],
  "subcategories": ["Full-time Nanny"],
  "pay_model": "salary",
  "expected_salary": 40000,
  "available_dates": ["2026-12-03", "2026-12-04", "2026-12-05"],
  "bio": "4 years of family references in DHA Lahore."
}
```
- **Response (`201 Created`):** Full `TeamApplication` object with `status: "pending"`.

### `GET /team/applications/me/`
Returns the authenticated user's latest `TeamApplication` (and `team_member` profile if approved), or `404` if none exists.
- **Auth:** `IsAuthenticated`

### `GET /admin/team/applications/`
Lists all team applications.
- **Auth:** `IsAdminUser`
- **Query params:** `?status=pending|approved|rejected`

### `PATCH /admin/team/applications/{id}/`
Admin approves or rejects a team application.
- **Auth:** `IsAdminUser`
- **Request Body (Approve):**
```json
{
  "status": "approved",
  "pay_model": "salary",
  "monthly_salary": 42000,
  "admin_note": "Welcome to the Lahore team!"
}
```
- **Side effect on `approved`:** Creates (or reactivates) a `TeamMember` record copying the applicant's categories, city, and `available_dates`, sets `verified = True`, and hides their public `WorkerService` listings from third-party search.
- **Request Body (Reject):**
```json
{
  "status": "rejected",
  "admin_note": "Lahore roster is full — you can still work independently on QuickHire."
}
```

---

## 2. Team Member Roster & Availability

### `GET /admin/team/members/`
Lists all QuickHire Team members with penalty count and upcoming availability.
- **Auth:** `IsAdminUser`
- **Query params:** `?city=Karachi&pay_model=salary|task&status=active|inactive&category=cleaning`

### `POST /admin/team/members/`
Admin adds a team member directly without requiring an application.
- **Auth:** `IsAdminUser`
- **Request Body:**
```json
{
  "name": "Bilal Siddiqui",
  "phone_number": "03001234567",
  "email": "bilal@quickhire.pk",
  "city": "Karachi",
  "categories": ["handyman"],
  "subcategories": ["Electrician", "AC Repair"],
  "pay_model": "task",
  "monthly_salary": null,
  "available_dates": ["2026-12-03", "2026-12-04"],
  "status": "active",
  "years_of_experience": 5
}
```

### `PATCH /admin/team/members/{id}/`
Updates pay model, monthly salary, categories, `available_dates`, or `status` (`active` / `inactive` / `suspended`).
- **Auth:** `IsAdminUser`

### `DELETE /admin/team/members/{id}/`
Removes a member from the QuickHire Team (prefer soft-deleting / setting `status='inactive'` if historical requests reference them).
- **Auth:** `IsAdminUser`

### `GET /team/availability/` & `PUT /team/availability/`
Allows an authenticated QuickHire Team worker to fetch and update their declared available dates.
- **Auth:** `IsAuthenticated` (must be an active `TeamMember`)
- **Validation on `PUT`:** Reject removing any date that already has an `assigned` or `in_progress` `TeamRequest` for this worker (`400 Bad Request`).
- **Request/Response Body:**
```json
{
  "available_dates": ["2026-12-03", "2026-12-04", "2026-12-06"]
}
```

---

## 3. Fixed Client Pricing

### `GET /admin/pricing/` · `POST /admin/pricing/` · `PATCH /admin/pricing/{id}/` · `DELETE /admin/pricing/{id}/`
Admin CRUD for fixed client prices.
- **Auth:** `IsAdminUser`
- **Payload:**
```json
{
  "category": "cleaning",
  "service": "Deep Cleaning",
  "duration_unit": "flat",
  "client_price": 5500,
  "notes": "Full kitchen, bathrooms & floors"
}
```
> Leave `"service": ""` to define a category-wide default price for that `duration_unit`.

### `GET /pricing/quote/`
Returns the fixed client price quote shown on `PostCustomJob` and `CategoryRequestForm`.
- **Auth:** `AllowAny`
- **Query params:** `?category=cleaning&service=Deep%20Cleaning&duration=flat&count=1`
- **Response (`200 OK`):**
```json
{
  "category": "cleaning",
  "service": "Deep Cleaning",
  "duration_unit": "flat",
  "unit_price": 5500,
  "total_price": 5500,
  "rule_id": 2
}
```

---

## 4. Client Team Requests & Auto-Matching

### `POST /team-requests/`
Client submits a task description, date, city, and duration. The server looks up the fixed price and **automatically matches a Primary + Standby Backup team worker**.
- **Auth:** `IsAuthenticated`
- **Request Body:**
```json
{
  "title": "Deep Kitchen Cleaning",
  "category": "cleaning",
  "service": "Deep Cleaning",
  "services": ["Deep Cleaning"],
  "description": "3-bedroom apartment in Gulberg...",
  "city": "Lahore",
  "area": "Gulberg III",
  "duration_type": "task",
  "duration_count": 1,
  "duration_unit": "flat",
  "start_date": "2026-12-04"
}
```
- **Server Auto-Matching Rules:**
  1. Filter `TeamMember` where `status='active'`, `category` in `categories`, `city` matches (case-insensitive), `start_date` in `available_dates`, and NOT already assigned as primary on `start_date` for an `assigned`/`in_progress` request.
  2. Order candidates by: fewest `TeamPenalty` rows → fewest active assignments → highest `rating`.
  3. Assign `candidates[0]` as `primary_worker` and `candidates[1]` (if present) as `backup_worker`, and set `status = 'assigned'`.
  4. If no candidate matches, set `status = 'no_team_available'`.
- **Privacy Rule for Client Serializer:**
  - Expose `primary_worker_name`, `primary_worker_avatar`, `verified_team: true`, and `backup_swapped`.
  - **Do NOT** return `backup_worker_id` or `backup_worker_name` to the client serializer (clients only see the replacement's name *after* a swap replaces `primary_worker`).
- **Response (`201 Created`):**
```json
{
  "id": 1001,
  "title": "Deep Kitchen Cleaning",
  "category": "cleaning",
  "service": "Deep Cleaning",
  "city": "Lahore",
  "area": "Gulberg III",
  "duration_type": "task",
  "duration_count": 1,
  "duration_unit": "flat",
  "start_date": "2026-12-04",
  "unit_price": 5500,
  "fixed_price": 5500,
  "status": "assigned",
  "primary_worker_name": "Shazia Parveen",
  "primary_worker_avatar": null,
  "verified_team": true,
  "backup_swapped": false,
  "marketplace_job_id": null,
  "created_at": "2026-12-02T06:00:00Z"
}
```

### `GET /team-requests/` & `GET /team-requests/{id}/`
Lists or retrieves the signed-in client's team requests (owner only).
- **Auth:** `IsAuthenticated`

### `POST /team-requests/{id}/escalate/`
Client clicks **"Look at outside workers"** when `status == 'no_team_available'`.
- **Auth:** `IsAuthenticated` (request owner or `IsAdminUser`)
- **Behavior:** Inside a DB transaction, creates an open `JobPost` (`/Client/jobs/`) with the request's details, links `marketplace_job_id`, and sets `status = 'escalated'`.
- **Response (`200 OK`):** Updated `TeamRequest` with `status: "escalated"` and `marketplace_job_id`.

### `POST /team-requests/{id}/cancel/`
Client cancels a `pending_match`, `assigned`, or `no_team_available` request. Releases the assigned worker's slot.
- **Auth:** `IsAuthenticated` (request owner)

### `POST /team-requests/{id}/review/` (optional)
Client submits a rating (1–5) and comment after `status == 'completed'`.

---

## 5. Worker Assignments (Team Workers Only)

### `GET /team/assignments/`
Returns all `TeamRequest` rows where the signed-in team member is either `primary_worker` (`assignment_role: "primary"`) or `backup_worker` (`assignment_role: "backup"`), along with `task_pay` (if `pay_model == 'task'`) and the worker's penalties.
- **Auth:** `IsAuthenticated` (active `TeamMember`)

### `POST /team/assignments/{id}/start/`
Primary worker marks an `assigned` job as `in_progress`.
- **Auth:** `IsAuthenticated` (assigned `primary_worker` only)

### `POST /team/assignments/{id}/complete/`
Primary worker marks an `in_progress` job as `completed` and increments `completed_jobs`.
- **Auth:** `IsAuthenticated` (assigned `primary_worker` only)

---

## 6. Admin Dispatch, No-Show Backup Swap, Penalties & Stats

### `GET /admin/team-requests/`
Lists all client `TeamRequest` records including **both** `primary_worker` and `backup_worker` details, `task_pay`, and `waiting_in_admin_queue`.
- **Auth:** `IsAdminUser`
- **Query params:** `?status=&city=&category=&q=`

### `PATCH /admin/team-requests/{id}/`
Admin overrides the auto-matched `primary_worker_id` or `backup_worker_id`, sets `task_pay` (for task-based workers), or updates `status`.
- **Auth:** `IsAdminUser`
- **Request Body:**
```json
{
  "primary_worker_id": 4,
  "backup_worker_id": 3,
  "task_pay": 1900,
  "status": "assigned"
}
```

### `POST /admin/team-requests/{id}/no-show/`
Marks the current `primary_worker` as a no-show inside an atomic transaction:
1. Creates a `TeamPenalty` for the absent worker with `reason` and `penalty_amount`.
2. Saves the absent worker into `original_primary_worker`.
3. Promotes `replacement_worker_id` (or the assigned `backup_worker`, or next auto-matched worker) to `primary_worker`, sets `backup_swapped = True`, and notifies the client + replacement worker.
4. If no replacement is available, sets `status = 'no_team_available'`.
- **Auth:** `IsAdminUser`
- **Request Body:**
```json
{
  "reason": "No-show on confirmed date without prior notice",
  "penalty_amount": 1000,
  "replacement_worker_id": 7
}
```

### `GET /admin/team/penalties/` & `POST /admin/team/penalties/`
Lists all penalties (filterable by `?worker_id=`) or creates a manual penalty record.
- **Auth:** `IsAdminUser`

### `GET /admin/stats/`
Returns dashboard metrics for `AdminDashboard`:
- **Auth:** `IsAdminUser`
- **Response (`200 OK`):**
```json
{
  "team_members_total": 9,
  "active_team_members": 9,
  "salaried_members": 5,
  "task_based_members": 4,
  "pending_applications_count": 2,
  "total_team_requests": 6,
  "team_fulfilled_count": 4,
  "escalated_count": 1,
  "unfulfilled_count": 1,
  "open_requests_count": 3,
  "marketplace_jobs_count": 4,
  "team_revenue": 18100,
  "completed_revenue": 9800,
  "fulfillment_rate": 67,
  "no_shows_count": 1,
  "total_penalties_amount": 1000
}
```

### Existing Endpoint Updates Needed
- **`GET /worker/browseworkers/`**: Exclude workers who have an active `TeamMember` record (`team_member__status='active'`) so QuickHire Team members stay private and only independent third-party workers appear in outside marketplace browsing.
- **`POST /admin/login/`**: Add a real Django staff token endpoint so `src/context/AdminAuthContext.jsx` can replace its placeholder demo credentials (`admin` / `quickhire2026`).
