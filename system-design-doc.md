# System Design – Concurrent Ticket Booking API

## Overview

This system provides a backend API for managing events and reserving tickets under concurrent user access. The primary engineering goal is to ensure accurate ticket allocation when multiple users attempt to reserve limited seats simultaneously.

The API follows a layered backend architecture and emphasizes transactional consistency, controlled resource updates, and scalable read performance.

---

## Functional Requirements

* Admin users can create, update, and delete events.
* Each event defines ticket pricing and maximum attendee capacity.
* Users can browse events and reserve tickets.
* A single user can reserve up to **5 tickets per event**.
* Successful reservations trigger email confirmation.
* The system must prevent ticket overselling during concurrent requests.

---

## High-Level Architecture

Client
→ API Layer (Express)
→ Controller Layer
→ Service Layer (Business Logic)
→ Database Transaction
→ Response

Key Components:

### API Layer

Handles routing, authentication, validation, and request authorization.

### Service Layer

Contains booking logic and concurrency-sensitive operations such as seat allocation.

### Database

PostgreSQL stores persistent data and enforces relational constraints.

### Cache Layer

Redis caches read-heavy endpoints such as event listings to reduce database load.

---

## Core System Entities

* Users
* Events
* Tickets

---

## Database Design

### Users Table

Stores both admin and standard users.

| Field    | Description       |
| -------- | ----------------- |
| id       | Primary key       |
| email    | Unique identifier |
| name     | User name         |
| role     | admin / user      |
| password | Hashed password   |

---

### Events Table

| Field                | Description      |
| -------------------- | ---------------- |
| id                   | Event identifier |
| event_name           | Name of event    |
| start_date           | Event start      |
| end_date             | Event end        |
| max_attendees        | Total capacity   |
| available_seats      | Remaining seats  |
| ticket_price_vip     | VIP pricing      |
| ticket_price_regular | Regular pricing  |

---

### Tickets Table

| Field            | Description              |
| ---------------- | ------------------------ |
| id               | Ticket identifier        |
| user_id          | Owner of ticket          |
| event_id         | Associated event         |
| seats_reserved   | Number of seats          |
| ticket_type      | VIP / Regular            |
| reservation_date | Booking timestamp        |
| ticket_serial    | Unique verification code |

---

## Concurrency Strategy

The most critical challenge in this system is preventing overselling when multiple booking requests occur simultaneously.

Booking operations follow this strategy:

1. Start database transaction.
2. Lock event row during seat validation.
3. Verify remaining seat availability.
4. Deduct seats atomically.
5. Create ticket record.
6. Commit transaction.

If any step fails, the transaction rolls back automatically.

This guarantees:

* No duplicate seat allocation
* Accurate seat counts
* Atomic booking execution

---

## API Structure

Main endpoint groups:

* `/auth` – authentication and authorization
* `/events` – event management
* `/tickets` – reservation and verification

---

## Performance Optimization

### Redis Caching

Event listing endpoints are cached because the system is read-heavy.

Flow:
Request → Cache Check → Database (if miss) → Cache Store → Response

Caching reduces database pressure and improves response latency.

---

## Design Tradeoffs

* Transactions increase safety but slightly reduce throughput.
* Cache invalidation is required after event updates.
* Strict seat locking prioritizes consistency over raw speed.

---

## Future Improvements

* Distributed locking using Redis
* Queue-based booking processing
* Booking timeout & automatic seat release
* Horizontal scaling with worker services
