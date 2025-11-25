# Multi-Tenant SaaS POS Application

A robust Point of Sale (POS) application transformed into a **Multi-Tenant SaaS Platform**. It supports multiple stores, currency customization, and strict data isolation using a **Database-per-Tenant** architecture.

## 🚀 Key Features

### 🏢 Multi-Tenant SaaS
- **Multi-Store Management**: Users can create and manage multiple stores under a single account.
- **Store Switching**: Instantly switch between stores using the "Store Selector" in the navbar.
- **Currency Support**: Each store can have its own currency (USD, INR, EUR, etc.), reflected across the entire app.

### 🔒 Data Isolation (Database-per-Tenant)
- **Architecture**: 
  - **Main Database (`pos_main`)**: Stores global `Users` and `Stores`.
  - **Tenant Databases (`pos_store_<id>`)**: Each store gets its own isolated database for `Products`, `Customers`, and `Bills`.
- **Security**: Backend middleware automatically switches database connections based on the active store.

### 📊 Advanced Analytics
- **Dashboard**: Interactive charts (Area & Bar) visualizing sales trends.
- **Filtering**: View sales data by Year and Month.
- **Real-time Stats**: Daily, Weekly, Monthly, and Yearly sales summaries.

### 🛠️ Core POS Features
- **Product Management**: Add products, set prices, and manage stock.
- **Customer Management**: Add, edit, and search for customers.
- **Billing**: Create bills with date selection (supports historical data entry).
- **Dark Mode**: Fully supported dark/light theme.

---

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Recharts, Axios.
- **Backend**: Node.js, Express, Mongoose (Multi-DB support).
- **Database**: MongoDB.

---

## 🏁 How to Run

### Prerequisites
- Node.js installed.
- MongoDB installed and running locally (`mongodb://localhost:27017`).

### 1. Start the Backend
```bash
cd backend
npm install
npm start
```
*Runs on `http://localhost:5000`*

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
*Runs on `http://localhost:3000`*

---

## 🌱 Seeding Dummy Data (Optional)
To quickly test the app with 5 years of historical data:

1. Ensure MongoDB is running.
2. Run the seed script:
   ```bash
   cd backend
   node seed.js
   ```
3. This will create:
   - **User**: `admin` / `password`
   - **Store 1**: "Shopping Mall" (USD) with products & 5 years of sales.
   - **Store 2**: "Sweet Shop" (INR) with products & 5 years of sales.

---

## 📝 Usage Guide

1. **Login**: Use `admin` / `password` (if seeded) or register a new user.
2. **Create Store**: If new, click "Select Store" -> "Create New Store".
3. **Switch Context**: Use the dropdown in the navbar to switch between stores.
4. **Explore**: Check the Dashboard for analytics, add products, or create bills.
