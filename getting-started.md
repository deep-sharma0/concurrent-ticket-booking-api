## 🚀 Getting Started

### 1. Clone Repository

```bash
git clone https://github.com/<your-username>/concurrent-ticket-booking-system.git
cd concurrent-ticket-booking-system
```

### 2. Install Dependencies

```bash
cd src
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside `/src`:

```
PORT=4000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=ticket_booking
JWT_SECRET=your_secret
REDIS_URL=redis://localhost:6379
```

### 4. Run Development Server

```bash
npm run dev
```

Server starts at:

```
http://localhost:4000
```

---

## 📡 API Overview

The API follows a layered architecture:

Client Request
→ Route Layer
→ Controller
→ Service Logic
→ Database Transaction
→ Response

All booking operations are executed through controlled service logic to prevent inconsistent ticket allocation.

---

## 🔐 Authentication

### Register User

**POST** `/v1/auth/signup`

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "password": "StrongPassword@123"
}
```

---

### Login

**POST** `/v1/auth/login`

Returns JWT token used for protected routes.

```json
{
  "email": "john@example.com",
  "password": "StrongPassword@123"
}
```

---

### Logout

**POST** `/v1/auth/logout`

Header:

```
Authorization: Bearer <token>
```

---

## 🎟 Event Management

### Get All Events

**GET** `/v1/events`

Returns available events with remaining seats.

---

### Create Event (Admin Only)

**POST** `/v1/events`

Header:

```
Authorization: Bearer <admin-token>
```

```json
{
  "event_name": "Tech Conference",
  "event_description": "Backend Engineering Event",
  "start_date": "2024-03-26T04:10:00.000Z",
  "end_date": "2024-03-29T04:14:00.000Z",
  "max_attendees": 100,
  "ticket_price_vip": 480,
  "ticket_price_regular": 130
}
```

---

## 🎫 Ticket Booking

### Reserve Tickets

**POST** `/v1/tickets`

This endpoint performs controlled reservation logic to avoid overselling when multiple users book simultaneously.

```json
{
  "event_id": 9,
  "seats_reserved": 2,
  "ticket_type": "regular"
}
```

Constraints:

* Maximum 5 tickets per user per event
* Reservation executed inside database transaction
* Booking fails automatically if seats unavailable

---

### Get User Tickets

**GET** `/v1/tickets`

Header:

```
Authorization: Bearer <token>
```

---

### Verify Ticket

**POST** `/v1/tickets/verify`

```json
{
  "ticket_serial": "ABC123XYZ"
}
```

---

## ⚠️ Concurrency Handling

Ticket booking operations are executed using transactional database logic to ensure:

* No duplicate seat allocation
* Accurate remaining seat count
* Atomic booking confirmation

If multiple requests attempt booking simultaneously, only valid transactions are committed.
