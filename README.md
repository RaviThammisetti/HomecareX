
# 🏠 HomeCareX – On-Demand Home Services Marketplace

**HomeCareX** is a full-stack, on-demand home services marketplace that connects customers with verified service professionals. It provides a convenient platform to discover, book, track, and pay for home services through a seamless digital experience.

The platform consists of three major dashboards: Customer Dashboard, Partner Dashboard, and Admin Dashboard.

---

## 📌 Project Overview

HomeCareX simplifies the process of finding and booking trusted home service professionals. Customers can explore services, schedule appointments, make payments, and track their bookings in real time.

Service professionals can manage job requests, availability, earnings, and customer interactions, while administrators manage the complete marketplace operations.

**Project Type:** Full Stack Web Application  
**Domain:** On-Demand Home Services Marketplace  
**Development Company:** Speshway Solutions Pvt. Ltd.

---

## 🚀 Key Features

### 👤 1. Customer Dashboard
- User registration and login.
- Profile and address management.
- Browse and search home services.
- View service details and transparent pricing.
- Book services instantly or schedule appointments.
- Select add-on services and apply coupons.
- Multiple payment options.
- Live booking and partner tracking.
- Booking history and status management.
- Cancel and reschedule bookings.
- Ratings and reviews.
- Wallet and payment history.
- Customer support and referral program.

### 🛠️ 2. Partner Dashboard
- Partner registration and verification.
- Profile and document management.
- Online/offline availability management.
- Receive and accept/reject job requests.
- View customer booking details.
- Manage ongoing and completed jobs.
- Job start and completion verification.
- Earnings dashboard.
- Payout history.
- Customer ratings and reviews.
- Support tickets and SOS functionality.

### 🛡️ 3. Admin Dashboard
- Centralized dashboard and analytics.
- Customer and partner management.
- Partner verification and approval.
- Service category management.
- Service pricing and add-on management.
- Booking management and reassignment.
- Payment and transaction management.
- Refund approvals.
- Coupon and promotional management.
- Customer support and ticket management.
- Revenue and commission reports.
- Role-based access control.
- Administrative activity tracking.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| React Native | Mobile application development |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| MongoDB | Database |
| JavaScript / TypeScript | Programming |
| REST APIs | Frontend and backend communication |
| Socket.IO / WebSockets | Real-time communication |
| Git & GitHub | Version control and collaboration |

---

## 🏡 Service Categories

HomeCareX provides multiple home services, including:

- Home Cleaning
- Appliance Repair & Service
- Salon & Spa
- Electrical & Plumbing
- Painting & Waterproofing
- Pest Control
- Carpentry & Furniture Assembly

New service categories can be added through the Admin Dashboard.

---

## 🔄 Application Workflow

1. Customer registers or logs into the application.
2. Customer browses available service categories.
3. Customer selects a service and preferred time slot.
4. Customer confirms the address and makes payment.
5. The platform identifies an available service partner.
6. Partner accepts the booking.
7. Customer tracks the partner in real time.
8. Partner completes the assigned service.
9. Customer provides ratings and feedback.

---

## 💳 Payment Features

HomeCareX supports multiple payment methods:

- UPI
- Debit/Credit Cards
- Net Banking
- In-App Wallet
- Cash on Service

Additional payment features include:
- Digital invoices.
- Transaction history.
- Wallet management.
- Refund processing.
- Partner payouts.

---

## 📂 Project Structure

The project is organized into frontend and backend applications.

```text
HomeCareX/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   ├── package.json
│   ├── .env
│   └── ...
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

### 2. Navigate to the Project

```bash
cd HomeCareX
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Install Backend Dependencies

```bash
cd ../backend
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the backend directory.

Add the required environment variables provided by the project administrator.

**Important:** Never upload `.env` files, passwords, API keys, or sensitive credentials to GitHub.

### 6. Run the Backend

```bash
cd backend
npm run dev
```

### 7. Run the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

The frontend development server will be available at:

```text
http://localhost:5173
```

---

## 🔗 Git Collaboration Workflow

This project follows a branch-based Git workflow.

- `main` – Production-ready code.
- `develop` – Development integration branch.
- `feature/*` – New feature development.
- `fix/*` – Bug fixes.

### Basic Git Commands

```bash
# Get the latest development code
git checkout develop
git pull origin develop

# Create a new feature branch
git checkout -b feature/your-feature-name

# Check modified files
git status

# Stage changes
git add .

# Commit changes
git commit -m "feat: add new feature"

# Push your branch
git push -u origin feature/your-feature-name
```

Create a Pull Request targeting the `develop` branch. Do not push directly to `main` or `develop`.

---

## 🎯 Project Objectives

- Provide a convenient platform for booking home services.
- Connect customers with verified service professionals.
- Improve transparency in service pricing and payments.
- Enable real-time booking tracking.
- Simplify partner job and earnings management.
- Provide centralized administration and marketplace management.

---

## 🔮 Future Enhancements

- Multi-city and multi-region expansion.
- AI/ML-based partner matching.
- Multi-language support.
- Customer membership plans.
- Partner subscription plans.
- Loyalty and reward programs.
- Advanced analytics and demand forecasting.
- Dynamic pricing.

---

## 👨‍💻 Development

HomeCareX is developed as a collaborative full-stack application with separate frontend and backend modules.

The project follows structured development practices, including feature branches, regular commits, pull requests, code reviews, and testing.

---

## 📄 License

This project is developed for Speshway Solutions Pvt. Ltd.

All rights reserved.

---

**HomeCareX – Making Home Services Simple, Convenient, and Reliable! 🏠**
