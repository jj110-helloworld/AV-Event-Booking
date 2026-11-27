# AV-Event-Booking
AV Eventix: An Entertainment Event Booking and Online Ticket Management Information System

# AV Eventix: An Entertainment Event Booking and Online Ticket Management Information System

**AV Eventix** is an Entertainment Event Booking and Online Ticket Management Information System designed to provide a centralized platform for organizing entertainment events, managing ticket availability, processing customer bookings, and maintaining payment records. The system aims to simplify the process of discovering entertainment events and purchasing tickets while providing event administrators with an organized and efficient way to manage event-related operations.

The system allows customers to browse available entertainment events, view event descriptions, schedules, venues, ticket prices, and availability, and reserve or purchase tickets through an online booking process. Once a booking has been processed, the system records the transaction, updates the remaining ticket availability, and provides the customer with a booking confirmation.

For administrators, AV Eventix provides management capabilities for maintaining customer accounts, creating and updating event listings, managing venues, configuring ticket types and prices, monitoring bookings, and reviewing payment and sales records. Through its centralized database and organized information flow, the system helps minimize the difficulties associated with manual event and ticket management.

The project also incorporates an API-based architecture, authentication mechanisms, and role-based access control to support organized communication between the client application, application server, and database.

---

## Project Objectives

The primary objective of AV Eventix is to develop an information system that makes entertainment event booking and online ticket management more accessible, organized, and efficient.

Specifically, the system aims to:

- Provide a centralized platform where customers can discover and browse available entertainment events.
- Allow customers to view complete event information, including descriptions, schedules, venues, ticket prices, and availability.
- Enable customers to create accounts, securely log in, and manage their account information.
- Provide an online ticket reservation and booking process.
- Maintain accurate records of bookings, ticket quantities, and payment transactions.
- Automatically update ticket availability after successful booking transactions.
- Provide booking confirmations and event-related notifications to customers.
- Allow administrators to create, publish, update, and manage entertainment events.
- Provide administrators with access to booking information, payment records, and ticket sales reports.
- Improve the overall organization, accessibility, and efficiency of entertainment event management.

## Intended Users

AV Eventix is designed to accommodate three primary user roles:

### 1. Customers / Event Attendees

Customers are individuals who use the system to discover entertainment events and purchase tickets.

Their responsibilities and available functions include:

- Registering a customer account.
- Logging into the system.
- Browsing published entertainment events.
- Viewing event descriptions, schedules, venues, and ticket prices.
- Checking available ticket quantities.
- Selecting ticket types and quantities.
- Creating ticket bookings.
- Submitting payment records.
- Viewing booking details and booking statuses.
- Accessing payment information and transaction references.
- Receiving booking confirmations and event-related notifications.
- Updating permitted account profile information.

### 2. Event Organizers / Administrators

Event organizers and administrators are responsible for managing the information and activities within the system.

Their functions include:

- Creating and publishing entertainment events.
- Updating and maintaining event information.
- Managing event schedules and venues.
- Managing ticket categories, prices, quantities, and availability.
- Monitoring customer bookings and reservations.
- Reviewing payment records and transaction statuses.
- Monitoring ticket sales and event information.
- Accessing administrative reports.
- Maintaining accurate and updated event records.

### 3. System Administrator

The system administrator is responsible for managing user accounts, maintaining system information, monitoring system activities, and ensuring that access permissions are properly assigned.

Administrative responsibilities include:

- Managing customer and administrator accounts.
- Monitoring system activities.
- Maintaining account statuses.
- Managing access permissions and user roles.
- Ensuring that protected system resources are accessible only to authorized users.

---

## Major System Features

AV Eventix is designed around the following major functionalities:

### 1. User Registration and Authentication
Provides account registration and login functionalities for customers and administrators. The authentication process verifies user credentials before granting access to protected system resources.

### 2. Event Management
Allows authorized administrators to create, publish, update, and manage entertainment event information, including event names, descriptions, dates, times, venues, and event statuses.

### 3. Event Browsing
Allows customers to explore published entertainment events and view relevant information such as event descriptions, schedules, locations, and ticket prices.

### 4. Venue Management
Provides functionality for creating and maintaining venue information associated with entertainment events.

### 5. Ticket Management
Allows administrators to manage ticket types, prices, quantities, and availability. Customers can view the available ticket options for their selected events.

### 6. Online Ticket Booking and Reservation
Allows customers to select an event, choose their preferred ticket type and quantity, and submit a booking request through the system.

### 7. Booking Management
Records customer reservations and maintains booking information, including booking dates, ticket quantities, total amounts, and booking statuses.

### 8. Payment Management
Maintains payment records associated with customer bookings. Payment information includes payment dates, payment methods, amounts paid, payment statuses, and transaction references.

### 9. Booking Confirmation and Email Notifications
Provides customers with confirmation messages following successful ticket transactions and supports event-related email notifications.

### 10. Sales and Event Reports
Allows administrators to monitor ticket sales, review booking information, and access event-related records for management and monitoring purposes.

---

## System Architecture

AV Eventix follows a client-server architecture consisting of users, a client application, an application/web server, and supporting services.

The system architecture is organized into the following components:

| Component | Description |
|---|---|
| Users | Customers, event organizers, and system administrators who interact with the system. |
| Client Application | Web browser or mobile application used to access the system. |
| Application / Web Server | Processes client requests, executes business logic, manages event and ticket operations, and coordinates booking and payment processes. |
| Database Server | Stores user accounts, event details, venues, tickets, bookings, payments, and transaction records. |
| Authentication Service | Handles login credentials, user verification, and authentication token validation. |
| Email Notification Service | Supports sending booking confirmations and event-related notifications. |

### System Communication Flow

1. Users access AV Eventix through a web browser or mobile application.
2. The client application sends requests to the application/web server through HTTPS.
3. The application server processes requests and communicates with the database server to retrieve or update information.
4. The authentication service verifies user credentials and validates access permissions when necessary.
5. The application server executes the appropriate business logic for event management, ticket management, bookings, and payment processing.
6. The email notification service sends booking confirmations and relevant notifications.
7. The application server returns the processed information to the client application.
8. Users receive the requested information or transaction results through the interface.

---

## Ticket Booking and Information Flow

The ticket booking process follows a structured information flow to maintain accurate booking records and ticket availability.

**Booking Process:**

1. The customer opens the AV Eventix web or mobile application.
2. The customer browses available entertainment events.
3. The customer selects an event to view its details, schedule, venue, ticket types, and prices.
4. The client application sends the customer's request to the application/web server.
5. The application server retrieves the corresponding event and ticket information from the database server.
6. The system displays the available ticket options to the customer.
7. If the customer decides to purchase tickets, the system verifies the customer's account through the authentication service.
8. The application server processes the booking request and checks ticket availability in the database.
9. If tickets are available, the system records the booking and associated transaction information.
10. The database updates the remaining ticket availability.
11. The email notification service sends a booking confirmation to the customer.
12. The application server returns the transaction result to the client application.
13. The customer can view the confirmation and booking details.

**Simplified Information Flow:**

`Customer → Client Application → Application/Web Server → Database Server`

Supporting services:

- Authentication Service – verifies user credentials and access permissions.
- Email Notification Service – sends booking confirmations and event-related notifications.

---

## Database Structure

The database design of AV Eventix is organized around the following primary entities:

### 1. User

Stores customer and administrator account information.

| Attribute | Description |
|---|---|
| UserID | Unique identifier for each user. |
| FirstName | User's first name. |
| LastName | User's last name. |
| Email | User's email address. |
| Password | User's securely stored password information. |
| PhoneNumber | User's contact number. |
| UserRole | Identifies the user's assigned role. |

### 2. Event

Stores information about entertainment events.

| Attribute | Description |
|---|---|
| EventID | Unique identifier for each event. |
| UserID | Identifies the administrator responsible for the event. |
| EventName | Name of the entertainment event. |
| EventDescription | Description and other relevant event information. |
| EventDate | Scheduled date of the event. |
| EventTime | Scheduled time of the event. |
| Venue | Location where the event will take place. |
| TicketPrice | Price of the event ticket. |
| AvailableTickets | Number of remaining available tickets. |
| EventStatus | Current status of the event. |

### 3. Booking

Stores customer ticket reservations and booking transactions.

| Attribute | Description |
|---|---|
| BookingID | Unique identifier for each booking. |
| UserID | Identifies the customer who made the booking. |
| EventID | Identifies the event being booked. |
| BookingDate | Date and time when the booking was created. |
| Quantity | Number of tickets requested. |
| TotalAmount | Total cost of the booked tickets. |
| BookingStatus | Current booking status. |

### 4. Ticket

Stores individual ticket information associated with bookings.

| Attribute | Description |
|---|---|
| TicketID | Unique identifier for each ticket. |
| BookingID | Identifies the associated booking. |
| TicketCode | Unique code used for ticket identification and verification. |
| TicketType | Category or type of ticket. |
| TicketStatus | Current ticket status. |

### 5. Payment

Stores payment information and transaction records associated with customer bookings.

| Attribute | Description |
|---|---|
| PaymentID | Unique identifier for each payment. |
| BookingID | Identifies the associated booking. |
| PaymentDate | Date and time of payment. |
| PaymentMethod | Method used for the payment. |
| AmountPaid | Amount paid by the customer. |
| PaymentStatus | Current payment status. |
| TransactionReference | Unique reference associated with the transaction. |

**Database Relationships:**

- A user can create multiple entertainment events.
- A user can make multiple bookings.
- An event can have multiple bookings.
- A booking can contain multiple tickets.
- A booking can have an associated payment record.
- Each event is associated with the administrator responsible for managing it.

The database uses primary keys and foreign keys to establish relationships and maintain data consistency between related records.

---

## API Design and Resources

AV Eventix uses a RESTful API design to organize communication between the client application and the application server.

The API provides resources for managing events, venues, tickets, bookings, payments, customers, and authentication.

### Main API Resources

| API Endpoint | Description |
|---|---|
| `/api/v1/events` | Retrieve, create, and manage entertainment events. |
| `/api/v1/venues` | Create and manage event venue information. |
| `/api/v1/tickets` | Manage ticket types, prices, quantities, and availability. |
| `/api/v1/bookings` | Create, retrieve, and manage customer bookings. |
| `/api/v1/payments` | Submit and retrieve payment records. |
| `/api/v1/customers` | Register customers and manage permitted customer profile information. |
| `/api/v1/auth/login` | Authenticate users and generate access tokens. |
| `/api/v1/auth/register` | Register new customer accounts. |
| `/api/v1/auth/me` | Retrieve the authenticated user's account information. |
| `/api/v1/auth/logout` | Log out the current authenticated user. |

### API Operations

The API follows standard HTTP methods:

- **GET** – Retrieves event, ticket, booking, payment, and customer information.
- **POST** – Creates new records, including events, bookings, payments, and customer accounts.
- **PATCH** – Updates permitted information, such as event details, ticket information, bookings, and customer profiles.
- **DELETE** – Reserved for resource deletion where supported by the system's implementation.

The API design also supports resource identification through path parameters and filtering through query parameters.

---

## Authentication and Security Design

AV Eventix incorporates authentication and security mechanisms to protect user accounts, booking information, payment records, and administrative resources.

The security design includes the following measures:

### 1. Password Hashing
Passwords are stored using secure password-hashing techniques rather than plain-text storage.

### 2. JSON Web Token (JWT) Authentication
The system uses JWT-based authentication to verify authenticated users and authorize access to protected API endpoints.

### 3. Role-Based Access Control (RBAC)
Access permissions are assigned according to user roles. Customers and administrators have different levels of access to system resources.

### 4. HTTPS Communication
HTTPS is used to protect information transmitted between the client application and the application server.

### 5. Input Validation
Submitted information is validated to ensure that required fields, formats, quantities, dates, and other values meet the system's requirements.

### 6. Ownership Verification
The system checks whether a customer is authorized to access or modify specific booking and payment records.

### 7. Rate Limiting
Login attempts and sensitive requests are subject to rate-limiting measures to help prevent brute-force attacks and excessive requests.

### 8. Data Privacy and Access Restrictions
Protected information is accessible only to authorized users based on their assigned permissions.

---

## Expected Benefits

The development of AV Eventix aims to provide the following benefits:

**For Customers**
- Convenient access to entertainment event information.
- Easier event discovery and ticket selection.
- Organized online booking and reservation processes.
- Accessible booking and payment records.
- Booking confirmation and event-related notifications.

**For Event Organizers and Administrators**
- Centralized event and venue management.
- More organized ticket availability monitoring.
- Easier tracking of customer bookings.
- Organized payment and transaction records.
- Improved monitoring of event information and ticket sales.

**For System Management**
- Structured database organization.
- Controlled user access and permissions.
- More efficient handling of event-related information.
- Improved consistency of booking and transaction records.

---

## Technology and Development Components

The system's documented architecture includes the following technical components:

| Component | Purpose |
|---|---|
| Client Application | Provides the user interface through a web browser or mobile application. |
| RESTful API | Handles communication between the client application and server. |
| Application Server | Processes requests and executes system business logic. |
| Database Server | Stores and manages system information and transactions. |
| JWT | Supports authenticated access to protected resources. |
| HTTPS | Protects data transmitted between the client and server. |
| Email Notification Service | Supports booking confirmations and event notifications. |

*Note: Specific programming languages, frameworks, database platforms, and third-party service providers are not identified in the referenced system documentation.*

---

## Project Information

| Information | Details |
|---|---|
| Project Name | AV Eventix |
| Full Title | AV Eventix: An Entertainment Event Booking and Online Ticket Management Information System |
| Project Type | Web-Based Information System |
| System Category | Entertainment Event Booking and Ticket Management |
| Primary Users | Customers, Event Organizers, and System Administrators |
| Architecture | Client-Server Architecture |
| API Design | RESTful API |
| Authentication | JSON Web Token (JWT) |
| Access Control | Role-Based Access Control (RBAC) |
| Database Design | Relational Database Structure |

## Project Scope

AV Eventix focuses on entertainment event management, event browsing, ticket availability, online booking, payment record management, customer account management, and administrative monitoring.

The system is intended to provide a centralized environment where customers can access event information and manage their ticket bookings while administrators maintain event listings, monitor ticket availability, and organize booking and payment records.

Its documented design includes authentication, API communication, database management, and email notification services to support the overall booking workflow.

## Future Enhancements

Potential enhancements that may be considered in future development include:

- QR-code-based electronic ticket generation and verification.
- Interactive seat selection and reservation.
- Integration with third-party online payment gateways.
- Real-time ticket availability updates.
- Advanced event analytics and sales dashboards.
- Automated reminders for upcoming events.
- Downloadable electronic tickets.
- Mobile application support.

These are proposed enhancements and are not necessarily part of the current system implementation.

---

## License

This project is developed for academic purposes. Licensing and redistribution terms may be specified by the project owner.

---

**AV Eventix – Making Entertainment Event Booking and Ticket Management More Convenient, Organized, and Efficient.**
