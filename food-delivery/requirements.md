# Food Delivery Platform — Phase 1: Requirements & Roles

> Status: Phase 1 | This document is the **single source of truth** for roles and the permission matrix (used by Phase 4 RLS design).

---

## 1. Project Type & Recommended Complexity

- **Project type:** Multi-role food delivery marketplace (web app: customer + restaurant owner + delivery partner + admin).
- **Recommended complexity:** **High** — role-based auth, order lifecycle state machine, real-time order status, RLS security model, concurrency on order assignments.

---

## 2. Problem Statement

Getting food delivered requires three parties to coordinate: a **customer** who wants to order and track their food, a **restaurant owner** who must receive and prepare orders, and a **delivery partner** who must pick up and deliver. Without a platform, coordination is manual (phone calls, paper tickets, guesswork), and neither side has visibility into the other. The Food Delivery Platform connects all four roles — customer, restaurant owner, delivery partner, and admin — in one system with a clear, permissioned order lifecycle from browsing a menu to "delivered".

---

## 3. Objectives

1. **O1 — Ordering:** Customers can browse restaurants and menus, place orders, and track order status end-to-end.
2. **O2 — Restaurant management:** Restaurant owners manage their restaurant/menu and accept, reject, and prepare incoming orders.
3. **O3 — Delivery:** Delivery partners see available deliveries, accept assignments, and update status (picked up / delivered).
4. **O4 — Oversight:** Admins manage users, restaurants, and disputes, and see platform-level analytics.
5. **O5 — Lifecycle integrity:** Orders move through a strict state machine with role-scoped transitions (nobody can transition an order they don't own).

---

## 4. Roles

| Role | Description |
|---|---|
| **Customer** | Signs up, browses restaurants & menus, places orders, tracks deliveries, leaves reviews. |
| **Restaurant Owner** | Owns one or more restaurants; manages the menu and incoming orders (accept/reject/prepare). |
| **Delivery Partner** | Accepts delivery assignments and updates status through to delivered. |
| **Admin** | Platform oversight: user/restaurant management, dispute resolution, analytics. |

---

## 5. Permission Matrix (role × action)

> **This matrix is the source of truth** that Phase 4 RLS policies are derived from. `✓` = allowed (scoped as noted); `—` = denied. RLS note after the table maps each row to a policy condition.

| # | Action | Customer | Restaurant Owner | Delivery Partner | Admin |
|---|---|---|---|---|---|
| 1 | Register / sign in | ✓ | ✓ | ✓ | ✓ (seeded) |
| 2 | Manage own profile | ✓ | ✓ | ✓ | ✓ |
| 3 | Browse restaurants & menus | ✓ | ✓ | ✓ | ✓ |
| 4 | Create order | ✓ (own) | — | — | — |
| 5 | Cancel own order (pre-acceptance) | ✓ (own) | — | — | ✓ (dispute) |
| 6 | Track own order status | ✓ (own) | ✓ (own restaurant) | ✓ (assigned) | ✓ |
| 7 | Manage own restaurant & menu | — | ✓ (own only) | — | ✓ (moderation) |
| 8 | Accept / reject incoming order | — | ✓ (own restaurant) | — | — |
| 9 | Mark order prepared | — | ✓ (own restaurant) | — | — |
| 10 | View available deliveries | — | — | ✓ | — |
| 11 | Accept delivery assignment | — | — | ✓ (self, once) | — |
| 12 | Update status: picked up / delivered | — | — | ✓ (assigned) | ✓ (dispute override) |
| 13 | Leave review / rating | ✓ (own completed order) | — | — | ✓ (moderate) |
| 14 | Manage users / ban or activate | — | — | — | ✓ |
| 15 | Manage restaurants (approve/disable) | — | — | — | ✓ |
| 16 | Resolve disputes / cancel & refund | — | — | — | ✓ (audited) |
| 17 | View analytics | — | ✓ (own restaurant) | ✓ (own deliveries) | ✓ (all) |

### RLS mapping (Phase 4 source of truth)

| Table / resource | Policy condition |
|---|---|
| Orders | `customer_id = auth.uid()` OR `restaurant.owner_id = auth.uid()` OR `delivery_partner_id = auth.uid()` OR admin bypass |
| Restaurants / menus | `owner_id = auth.uid()` OR admin bypass |
| Deliveries | `delivery_partner_id = auth.uid()` OR admin bypass |
| Reviews | `order.customer_id = auth.uid()` for write; public read for listing |
| Users / admin tables | admin-only bypass |

---

## 6. Functional Requirements

### 6.1 Authentication & Accounts
- **FR-1** Role-based signup (Customer / Restaurant Owner / Delivery Partner) and sign-in.
- **FR-2** Profile management (name, address, contact, payment methods for customer).
- **FR-3** Admin accounts seeded; no public admin signup.

### 6.2 Customer
- **FR-4** Browse restaurants; search/filter by cuisine, rating, availability, distance.
- **FR-5** View restaurant menu: items, descriptions, prices, availability.
- **FR-6** Cart: add/remove items, adjust quantity, and checkout with delivery address.
- **FR-7** Place order → enters **placed** state.
- **FR-8** Track own order through all statuses.
- **FR-9** Cancel own order while still in **placed** (pre-acceptance).
- **FR-10** Leave a review/rating only on **own, completed** orders.

### 6.3 Restaurant Owner
- **FR-11** Register and manage restaurant profile (name, address, hours, open/closed status).
- **FR-12** Menu CRUD: items, categories, prices, availability flags, images.
- **FR-13** Incoming-order inbox: **accept** or **reject** orders in **placed**.
- **FR-14** Mark order **prepared** after cooking.
- **FR-15** View own restaurant's orders, revenue, and basic sales stats.

### 6.4 Delivery Partner
- **FR-16** View list of **delivery-eligible** orders (accepted + prepared, unassigned).
- **FR-17** Accept an assignment → order becomes **out for delivery**, assigned to this partner (atomic, one claim only).
- **FR-18** Update status → **delivered** on arrival.
- **FR-19** View own delivery history.

### 6.5 Admin
- **FR-20** Manage users (ban / activate).
- **FR-21** Manage restaurants (approve / disable) and moderate menus/reviews.
- **FR-22** Resolve disputes: cancel orders, issue refunds (audited).
- **FR-23** Platform analytics: order volume, revenue, active users, top restaurants.

### 6.6 Cross-Cutting
- **FR-24** Order state machine: `placed → accepted → prepared → out_for_delivery → delivered`, plus `rejected` / `cancelled` — enforced with role-scoped transitions.
- **FR-25** Notifications to the customer on every status change (in-app; email/push deferred).

---

## 7. Non-Functional Requirements

| ID | Requirement |
|---|---|
| **NFR-1** | **Security:** role-based auth on every endpoint; **RLS row-level isolation** derived from §5 matrix. |
| **NFR-2** | **Integrity:** order transitions validated server-side; invalid transition → `409 conflict`. |
| **NFR-3** | **Concurrency:** a delivery-eligible order can be assigned to **exactly one** partner (atomic claim; no double-assign). |
| **NFR-4** | **Reliability:** orders placed exactly once (idempotency on payment/creation); no lost status updates. |
| **NFR-5** | **Performance:** menu/browse pages fast; status changes reflected promptly. |
| **NFR-6** | **Responsive:** mobile-first for customers & delivery partners, desktop for owner/admin consoles. |
| **NFR-7** | **Accessibility:** WCAG AA, keyboard-operable forms. |
| **NFR-8** | **Maintainability:** permission matrix is the single source of truth; all mutating endpoints validated. |
| **NFR-9** | **Auditability:** admin actions and all status transitions logged. |
| **NFR-10** | **Error shape:** `400` validation / `401-403` auth / `404` not-found / `409` conflict (Phase 7 contract). |

---

## 8. Business Rules

| ID | Rule |
|---|---|
| **BR-1** | Only an order's **owning customer** may create/cancel it (pre-acceptance). |
| **BR-2** | Only the **owning restaurant** may accept/reject/prepare its orders. |
| **BR-3** | Only the **assigned delivery partner** may mark picked up / delivered. |
| **BR-4** | An order in `accepted`/`prepared` is claimable by exactly one delivery partner (atomic claim). |
| **BR-5** | Status transitions follow the defined state machine; any other transition is rejected (`409`). |
| **BR-6** | Reviews allowed only for the customer's own completed orders. |
| **BR-7** | Admin may override any order state for dispute resolution; every override is audited. |

---

## 9. Out of Scope for v1

- Payments gateway integration (stubbed checkout / mock payment in v1).
- Real-time maps / live GPS tracking (status updates are manual).
- Email / push notifications.
- Subscription or loyalty programs.
