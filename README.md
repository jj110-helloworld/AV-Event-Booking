# Entertainment Event Booking and Online Ticket Management Information System

ITEC 116 Final Project: Systems Integration Backend Prototype
Julesjen B. Samonte, BSIT 4E

A NestJS + TypeORM + MySQL REST API with JWT authentication. It implements the database design from Laboratory Activity 04, the API design from Laboratory Activity 05, and the authentication and security design from Laboratory Activity 06.

## Tech Stack

| Component | Technology |
|---|---|
| Backend Framework | NestJS 11 |
| ORM | TypeORM 0.3 |
| Database | MySQL / MariaDB (XAMPP) |
| Authentication | JWT (passport-jwt), bcrypt password hashing |
| Validation | class-validator / class-transformer |
| API Testing | Postman (`postman_collection.json`) |

## Setup (XAMPP)

1. Open the **XAMPP Control Panel** and start **MySQL**. Apache is not needed.
2. Install Node.js 18 or newer.
3. In the project folder, install the dependencies:
   ```bash
   npm install
   ```
4. Check `.env`. The defaults match a fresh XAMPP install (user `root`, empty password, port 3306):
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=
   DB_NAME=event_ticketing_db
   ```
   If you set a MySQL root password in XAMPP, put it in `DB_PASSWORD`.
5. Seed the database:
   ```bash
   npm run seed
   ```
   This creates the `event_ticketing_db` database if it does not exist, drops and recreates every table, adds the CHECK constraints, and inserts sample data. You do not need to create the database in phpMyAdmin first.
6. Start the API:
   ```bash
   npm run start:dev
   ```
   The API runs at `http://localhost:3000/api/v1`.

Run `npm run seed` again any time you want to reset the data to the starting state.

## Seeded Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@eventhub.com | Admin@123 |
| Customer | alex@example.com | Customer@123 |
| Customer | maria@example.com | Customer@123 |
| Customer | juan@example.com | Customer@123 |
| Customer (Disabled) | carlo@example.com | Customer@123 |

The seed also creates 4 venues, 8 events (Published, Draft, Completed and Cancelled), 14 ticket types, and 7 bookings with payments and issued tickets in different states.

## Testing with Postman

1. Run `npm run seed`, then start the API.
2. In Postman, choose **Import** and select `postman_collection.json`.
3. Run the requests in order, or use **Run collection**. The login requests save `adminToken` and `customerToken` automatically. Later requests save the IDs they create (event, ticket, booking, payment, ticket code).

The collection has 60 requests covering every endpoint, including the error cases (400, 401, 403, 404, 409). Reseed before you run it a second time, because some requests create records with unique values.

## Database Design

| Table | Purpose | Relationships |
|---|---|---|
| `users` | Customer and administrator accounts | 1:N events (admin creator), 1:N bookings |
| `venues` | Places where events are held | 1:N events |
| `events` | Entertainment events | N:1 venues, N:1 users, 1:N tickets |
| `tickets` | Ticket types per event (price, available quantity) | N:1 events, 1:N bookings |
| `bookings` | A customer's reservation of tickets | N:1 users, N:1 tickets, 1:N payments, 1:N issued_tickets |
| `payments` | Payment records for bookings | N:1 bookings |
| `issued_tickets` | Individual tickets with a unique `ticketCode` for check-in | N:1 bookings |

Notes on the design:
- **Normalization:** `TicketPrice` and `AvailableTickets` from the Lab 04 Event table were moved to the `tickets` table. One event can then have several ticket types (General Admission, VIP, Premium) without repeating event data. This follows the Lab 05 `/tickets` resource.
- **Issued tickets:** The Lab 04 Ticket entity (`TicketCode`, `TicketStatus`) is the `issued_tickets` table. One row is generated for each seat when a payment is verified as Paid.
- **Constraints:** Primary keys are AUTO_INCREMENT. Foreign keys use RESTRICT or CASCADE as appropriate. Email, venue name, ticket code and transaction reference are UNIQUE. Status columns are ENUM. The CHECK constraints from the Lab 04 data dictionary (price ≥ 0, quantity > 0, amount ≥ 0, capacity > 0) are added by the seed script, because TypeORM does not generate CHECK constraints for MySQL.

```mermaid
erDiagram
    users ||--o{ events : manages
    users ||--o{ bookings : makes
    venues ||--o{ events : hosts
    events ||--o{ tickets : offers
    tickets ||--o{ bookings : "booked as"
    bookings ||--o{ payments : "paid by"
    bookings ||--o{ issued_tickets : contains
```

## REST API Endpoints (39)

Base URL: `http://localhost:3000/api/v1`
Access: **Public** = no token · **Auth** = any logged-in user · **Owner** = owner of the record or Admin · **Customer** / **Admin** = that role only

### Auth
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 1 | POST | `/auth/register` | Register a customer account | Public |
| 2 | POST | `/auth/login` | Log in and receive a JWT (rate limited: 10/min) | Public |
| 3 | GET | `/auth/me` | Get the logged-in user's details | Auth |
| 4 | POST | `/auth/logout` | Revoke the current token | Auth |

### Customers
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 5 | POST | `/customers` | Register a customer account | Public |
| 6 | GET | `/customers?role=&accountStatus=&search=&page=&limit=` | List accounts | Admin |
| 7 | GET | `/customers/{id}` | Get one account | Owner |
| 8 | PATCH | `/customers/{id}` | Update profile; only Admin can change `role` / `accountStatus` | Owner |
| 9 | DELETE | `/customers/{id}` | Delete an account with no bookings or events | Admin |

### Venues
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 10 | GET | `/venues?search=&page=&limit=` | List venues | Public |
| 11 | GET | `/venues/{id}` | Get one venue | Public |
| 12 | POST | `/venues` | Create a venue | Admin |
| 13 | PATCH | `/venues/{id}` | Update a venue | Admin |
| 14 | DELETE | `/venues/{id}` | Delete a venue with no events | Admin |

### Events
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 15 | GET | `/events?category=&status=&venueId=&search=&page=&limit=` | List or filter events (Drafts are hidden unless `status=Draft`) | Public |
| 16 | GET | `/events/{id}` | Get event details with venue and tickets | Public |
| 17 | GET | `/events/{id}/tickets` | List the event's ticket types | Public |
| 18 | POST | `/events` | Create an event | Admin |
| 19 | PUT | `/events/{id}` | Replace all event fields | Admin |
| 20 | PATCH | `/events/{id}` | Partially update an event | Admin |
| 21 | DELETE | `/events/{id}` | Delete an event with no bookings | Admin |

### Tickets
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 22 | GET | `/tickets?eventId=&page=&limit=` | List ticket types | Public |
| 23 | GET | `/tickets/{id}` | Get one ticket type | Public |
| 24 | POST | `/tickets` | Create a ticket type for an event | Admin |
| 25 | PATCH | `/tickets/{id}` | Update type, price, or quantity | Admin |
| 26 | DELETE | `/tickets/{id}` | Delete a ticket type with no bookings | Admin |

### Bookings
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 27 | POST | `/bookings` | Book tickets (deducts available quantity) | Customer |
| 28 | GET | `/bookings?status=&eventId=&customerId=&page=&limit=` | Customers see only their own bookings; Admin sees all | Auth |
| 29 | GET | `/bookings/{id}` | Booking with ticket, event, payments, and issued tickets | Owner |
| 30 | GET | `/bookings/{id}/issued-tickets` | Ticket codes for a booking | Owner |
| 31 | PATCH | `/bookings/{id}` | Customers can cancel or change quantity (while Pending); Admin can also confirm or complete | Owner |
| 32 | DELETE | `/bookings/{id}` | Delete a booking (restores stock) | Admin |

### Payments
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 33 | POST | `/payments` | Submit a payment for your Pending booking | Customer |
| 34 | GET | `/payments?status=&bookingId=&page=&limit=` | Customers see only their own payments; Admin sees all | Auth |
| 35 | GET | `/payments/{id}` | Get one payment | Owner |
| 36 | PATCH | `/payments/{id}` | Verify a payment: `Paid` (confirms booking, issues tickets), `Failed`, or `Refunded` (cancels booking) | Admin |
| 37 | DELETE | `/payments/{id}` | Delete a non-Paid payment | Admin |

### Issued Tickets
| # | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| 38 | GET | `/issued-tickets/{code}` | Verify a ticket code at the entrance | Admin |
| 39 | PATCH | `/issued-tickets/{code}` | Mark a ticket as `Used` (check-in) or `Cancelled` | Admin |

### Business Rules
- A booking can only be made for a **Published** event and only when enough tickets remain (otherwise 409). Stock is locked in a database transaction, so two customers cannot buy the last ticket at the same time.
- `totalAmount` is calculated on the server as `price × quantity`. The client never sends it.
- A payment `amount` must equal the booking total (400). A booking can have only one Pending or Paid payment (409).
- Booking status flow: `Pending → Confirmed → Completed`, and `Pending/Confirmed → Cancelled`. Cancelling restores stock, cancels issued tickets, and refunds a Paid payment.
- Payment status flow: `Pending → Paid | Failed`, `Paid → Refunded`.

## Status Codes and Error Format

| Code | When |
|---|---|
| 200 OK | Successful GET / PUT / PATCH / logout |
| 201 Created | Successful POST that creates a record |
| 204 No Content | Successful DELETE |
| 400 Bad Request | Validation failed, invalid ID, or wrong payment amount |
| 401 Unauthorized | Missing, invalid, expired, or revoked token; wrong login credentials |
| 403 Forbidden | Logged in but wrong role, not the owner, or account disabled |
| 404 Not Found | Record does not exist |
| 409 Conflict | Duplicate value, not enough tickets, invalid status change, or record still in use |
| 429 Too Many Requests | Login rate limit exceeded |

Every error uses the format from Lab 05:
```json
{
  "success": false,
  "statusCode": 404,
  "message": "No event exists with ID 999",
  "errors": ["No event exists with ID 999"],
  "timestamp": "2026-11-27T13:33:03.696Z"
}
```

## Security Measures (from Lab 06)

| Measure | Implementation |
|---|---|
| Password hashing | bcrypt with salt (10 rounds). `passwordHash` is never returned in responses. |
| JWT authentication | `POST /auth/login` returns a signed token (`sub`, `email`, `role`, `iat`, `exp`). Protected routes require `Authorization: Bearer <token>`. |
| Role-based access control | The `@Roles()` decorator and `RolesGuard` limit routes to Admin or Customer. |
| Ownership checks | Customers can only read or change their own profile, bookings, and payments (prevents IDOR). |
| Input validation | A global `ValidationPipe` with whitelist rejects unknown fields and checks emails, dates, prices, quantities, and enums. |
| SQL injection protection | All queries go through TypeORM parameterized queries. |
| Rate limiting | Login is limited to 10 requests per minute per IP. Other routes are limited to 100 per minute. |
| Logout / token revocation | Logged-out tokens are added to a denylist until they expire. |
| Disabled accounts | Disabled accounts cannot log in, and their existing tokens are rejected. |

## Project Structure

```
src/
  auth/             login, register, me, logout, JWT strategy
  users/            User entity + /customers endpoints
  venues/           Venue entity + endpoints
  events/           Event entity + endpoints
  tickets/          Ticket type entity + endpoints
  bookings/         Booking entity + endpoints, booking lifecycle rules
  payments/         Payment entity + endpoints
  issued-tickets/   IssuedTicket entity + check-in endpoints
  common/           enums, guards, decorators, error filter, pagination
  config/           database configuration, auto-create database
  database/seed.ts  npm run seed
```

## Scripts

| Command | Description |
|---|---|
| `npm run seed` | Create the database if needed, reset all tables, and insert sample data |
| `npm run start:dev` | Start the API in watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run the compiled build |

## Troubleshooting

- **`ECONNREFUSED 127.0.0.1:3306`**: MySQL is not running. Start it in the XAMPP Control Panel.
- **`Access denied for user 'root'`**: Set `DB_PASSWORD` in `.env` to your XAMPP MySQL password.
- **Port 3306 is already in use**: Another MySQL server is running. Stop it, or change `DB_PORT` to match XAMPP's port.
- **`429 Too Many Requests` on login**: Wait one minute, or restart the API.
