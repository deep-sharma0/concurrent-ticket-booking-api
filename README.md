# Concurrent Ticket Booking System API

A backend-focused ticket booking system designed to handle concurrent booking requests safely while maintaining database consistency.

This project simulates real-world event booking scenarios where multiple users attempt to reserve limited tickets simultaneously. The system ensures that ticket overselling does not occur through transactional database operations and controlled reservation logic.
Improved booking consistency by implementing row-level locking
and atomic transactions to prevent concurrent overselling.

---

## 🚀 Core Features

* User authentication (JWT-based login & registration)
* Concurrent ticket reservation handling
* Booking limit enforcement (max 5 tickets per user per event)
* PostgreSQL database with transactional integrity
* Redis caching layer
* Request validation middleware
* Email notifications using Resend
* RESTful API architecture

---

## 🧠 System Design Goals

The primary objective of this project is to address **race conditions** during ticket booking.

Key problems solved:

* Prevent multiple users from reserving the same ticket simultaneously
* Maintain accurate ticket availability under heavy request load
* Ensure atomic booking operations using database transactions

Booking flow:

Client Request
→ Route Layer
→ Controller
→ Service Layer
→ Database Transaction
→ Booking Confirmation

---

## ⚙️ Tech Stack

* Node.js
* Express.js
* PostgreSQL
* Sequelize ORM
* Redis
* JWT Authentication

---

## 📂 Project Structure

```
src/
 ├── controllers/
 ├── services/
 ├── models/
 ├── middleware/
 ├── routes/
 └── config/
```

---

## 🧪 Running Locally

1. Clone repository
2. Install dependencies

```
npm install
```

3. Configure environment variables

```
PORT=
DB_HOST=
DB_USER=
DB_PASSWORD=
REDIS_URL=
JWT_SECRET=
```

4. Start server

```
npm run dev
```

---

## 📌 Learning Focus

This project focuses on backend engineering concepts rather than UI development:

* Concurrency handling
* Transaction management
* Backend scalability patterns
* API architecture design

---

## 📄 Documentation

* Getting Started → `getting-started.md`
* System Design → `system-design-doc.md`
