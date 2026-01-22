Based on a thorough analysis of the provided frontend (`sep490_g163`) and backend (`ExpressTicket_Server`) repositories, here is a comprehensive **Product Requirements Document (PRD)** for the **ExpressTicket** platform.

---

# Product Requirements Document: ExpressTicket

**Version:** 1.0
**Status:** In Development
**Document Language:** English

## 1. Executive Summary

**ExpressTicket** is a multi-tenant SaaS (Software as a Service) platform designed to bridge the gap between moviegoers and cinema operators. It functions as a centralized marketplace where:

* **End-Users** can browse movies, select seats in real-time, order concessions, and pay digitally.
* **Partners (Cinema Owners)** can register their venues, manage screen layouts, schedule showtimes, and track revenue.
* **Platform Managers** oversee content, contracts, and financial settlements.

The core technical differentiator is the **Real-Time Seat Locking System**, preventing double-bookings during high-traffic releases using WebSocket technology (SignalR).

---

## 2. User Personas & Roles

The system utilizes Role-Based Access Control (RBAC) defined in the Backend infrastructure.

### A. External Users

1. **Customer (End-User):**
* Browses movies, books tickets, manages VIP membership points.
* *Pain Point:* Hates queuing and double-booked seats.


2. **Partner (Cinema Owner):**
* Business entity registering a cinema chain.
* *Pain Point:* Lack of digital infrastructure to manage showtimes and revenue.


3. **Cashier/Staff (Partner Level):**
* Physical employee at the cinema counter.
* *Goal:* Validates tickets via QR code and sells tickets to walk-in guests.



### B. Internal Users

4. **System Manager:**
* Operational staff responsible for content moderation (Movie database), partner approval, and contract management.


5. **System Admin:**
* Technical administrator responsible for user management (banning users), viewing audit logs, and system configuration.



---

## 3. Detailed Functional Requirements

### 3.1. Customer Module (Frontend: `app/(root)`)

* **Authentication:**
* Login/Register via Email/Password and **Google OAuth**.
* Email verification for account activation.
* Password reset flow via email tokens.


* **Discovery:**
* **Movie Feed:** "Now Showing" and "Coming Soon" tabs.
* **Filtering:** Filter by Genre, Language, Date, and Cinema Location.
* **Movie Details:** Synopsis, Cast (Actors), Trailer, and Ratings/Reviews.


* **Booking Engine:**
* **Step 1: Selection:** Choose Cinema -> Choose Date -> Choose Showtime.
* **Step 2: Seat Map:**
* View visual representation of the cinema hall.
* **Real-time Concurrency:** If User A selects Seat E5, User B sees E5 as "Locked/Processing" instantly (via SignalR).
* Differentiate seat types (Standard, VIP, Couple).


* **Step 3: Concessions:** Add Popcorn/Drink combos.
* **Step 4: Payment:** Integration with **PayOS** for QR/ATM card payments. Support for internal Vouchers.


* **User Profile:**
* **My Tickets:** Digital ticket wallet with QR codes.
* **Order History:** View past transactions.
* **VIP Program:** Accumulate points based on spending; unlock tiers (e.g., Silver, Gold) for benefits.



### 3.2. Partner SaaS Portal (Frontend: `app/partner`)

This is a comprehensive dashboard for cinema operators.

* **Onboarding Workflow:**
* Sign up -> Upload legal documents (Business License, Cinema photos) -> Await Manager approval.
* **Digital Contracting:** Receive contract PDF, review, and digitally sign/acknowledge.


* **Cinema Infrastructure Management:**
* **Cinema Profile:** Manage name, address, description.
* **Screen Management:** Create screens (halls).
* **Seat Layout Editor:** A matrix-based tool to design custom seat layouts (rows/columns), define aisles, and assign seat types (Standard vs VIP) for each screen.


* **Operations:**
* **Showtime Scheduling:** Assign a centralized Movie to a specific Screen at a specific Time.
* **Pricing Strategies:** Set base prices for seat types.


* **Statistics:**
* Real-time dashboard showing Revenue, Ticket Sales, and Occupancy Rates.


* **Staff Management (Decentralization):**
* Create accounts for Cashiers and assign them to specific cinema branches.



### 3.3. Manager Dashboard (Frontend: `app/manager`)

* **Movie Database (Master Data):**
* Create and edit global movie metadata (Title, Director, Cast, Poster stored in **Cloudinary**).
* Partners pick from this database to schedule showtimes (ensures data consistency).


* **Partner Management:**
* Review submitted partner documents.
* **Contract Generation:** Generate PDF contracts using templates and Azure Blob Storage.
* Approve/Reject partner applications.


* **Voucher Management:**
* Create global promotional codes (Percentage off, Fixed amount).
* Distribute vouchers via Email to specific user groups.



### 3.4. Cashier/Check-in App (Frontend: `app/cashier`)

* **QR Scanner:** Uses the device camera to scan customer ticket QR codes.
* **Validation:** Checks if the ticket is valid, for the correct showtime, and hasn't been used yet.
* **Manual Booking:** Interface for selling tickets to customers without smartphones at the counter.

---

## 4. Technical Architecture

### 4.1. Backend (`.NET 8 Web API`)

The backend follows **Clean Architecture** principles:

* **Cinema.Api:** Entry point, Controllers, Filters (Auth/Audit).
* **Cinema.Application:** Business logic, Services (`BookingService`, `SeatLockService`), DTO mappings.
* **Cinema.Infrastructure:** Data access (EF Core), External integrations (Cloudinary, PayOS, SignalR, Azure Blob), Repositories.
* **Cinema.Contracts:** Shared Request/Response models.
* **Cinema.Domain:** Database Entities (`User`, `Movie`, `Booking`).

### 4.2. Database Design (SQL Server)

Key relationships:

* **One-to-Many:** `Partner` has many `Cinemas`. `Cinema` has many `Screens`. `Screen` has many `Showtimes`.
* **Many-to-Many:** `Bookings` contain multiple `Tickets`. `Movies` have multiple `Actors`.
* **Concurrency Handling:**
* `SeatLock` table/Redis-cache logic to hold a seat for 10-15 minutes during the payment phase.
* `AuditLog` table to track critical system changes (price changes, bans).



### 4.3. Real-Time Communication (SignalR)

* **Hub:** `ShowtimeSeatHub`.
* **Events:** `SeatLocked`, `SeatReleased`, `SeatSold`.
* **Logic:** When a user clicks a seat, a message is broadcast to the group ID corresponding to that `ShowtimeId`.

### 4.4. File Storage

* **Images (Posters, Avatars):** Stored in **Cloudinary**.
* **Documents (Contracts, Licenses):** Stored in **Azure Blob Storage**.

---

## 5. Non-Functional Requirements

1. **Data Integrity:** The system must strictly prevent "Race Conditions" (two users booking the same seat at the same millisecond).
* *Solution:* Optimistic locking in SQL + SignalR state management.


2. **Performance:**
* Seat map loading time < 2 seconds.
* Payment webhook processing < 3 seconds.


3. **Security:**
* **JWT (JSON Web Tokens)** for stateless authentication.
* **Authorization Filters:** Custom attributes (e.g., `[RequireVoucherPermission]`) to enforce granular permissions.
* Audit Logging for all Manager/Admin actions.


4. **Scalability:**
* The frontend uses **React Query** for efficient server-state caching to reduce API load.



---

## 6. User Flow Example: "The Booking Journey"

1. **Browse:** User opens app, sees "Deadpool & Wolverine". Clicks "Buy Ticket".
2. **Context:** Selects "CGV Aeon Mall", "19:00" Showtime.
3. **Seat Selection:**
* User sees seat F5 is green (Available).
* User clicks F5. FE emits `LockSeat` event.
* BE validates availability, creates a temporary lock, and broadcasts `SeatLocked(F5, UserA)` to all other users looking at this showtime.
* F5 turns Red (Unavailable) for everyone else.


4. **Checkout:** User confirms, adds a Popcorn combo.
5. **Payment:** User is redirected to PayOS gateway.
6. **Confirmation:**
* PayOS sends Webhook to BE.
* BE converts "Seat Lock" to "Confirmed Ticket".
* BE sends email with QR Code.
* FE redirects user to "Success" page.



---

## 7. Future Roadmap Recommendations

* **Mobile App:** Convert the responsive Next.js web app into a React Native app.
* **Dynamic Pricing:** Implement algorithm to increase ticket prices based on demand/occupancy.
* **Offline Mode:** Allow Cashiers to scan tickets even if internet connectivity is intermittent (sync later).