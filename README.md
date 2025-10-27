# 🚀 Payroll Management System (PMS)

This repository contains the complete full-stack implementation of a **Payroll Management System**, built using:

- **Spring Boot** (Java 17+) for backend REST APIs  
- **React.js** for the frontend UI  

The system is secured using **JWT-based authentication**, providing role-based access control, automated employee payroll processing, attendance tracking, and salary calculation.

---

## 👥 Contributors
| Name |
|------|
| **Ganpat Kumar** |
| **Dishank Mahajan** |
| **Prathamesh Katre** |
| **Sakshi Bhor** |
| **Shubhangi Ahire** |

---

## 1. 🏗️ Project Structure & Technologies

| Directory | Key Technology | Core Functionality | Status |
|----------|---------------|-------------------|--------|
| `backend` | **Spring Boot (Java 17+)** | API services, JPA, JWT Security, Salary & Attendance logic, Analytics | ✅ Complete |
| `frontend` | **React.js / JavaScript** | UI Screens, API Integration, Routing, Employee Self-Service Portal | ✅ Complete |

---

## 2. 🛠️ Local Setup Guide (Full Stack)

To run the full application, set up **backend first**, then the **frontend**.

### 2.1 ✅ Prerequisites

- Java **17+**
- Maven
- Node.js & npm / yarn
- MySQL Server running on **localhost:3306**

---

### 2.2 ⚙️ Backend Setup (Start First)

```bash
# Navigate to backend
cd backend
```
Database Setup

Create database: payroll_db

Verify credentials & JWT key in:
backend/src/main/resources/application.properties

Run Backend

mvn clean install
mvn spring-boot:run


Server will run at: http://localhost:8080

2.3 🎨 Frontend Setup
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the UI
npm start


Frontend will open at: http://localhost:3000

3. 🔑 Key Access & Credentials (Default Admin)
| Field        | Value                                         |
| ------------ | --------------------------------------------- |
| **Role**     | ADMIN                                         |
| **Username** | `admin@payroll.com`                           |
| **Password** | `adminpass`                                   |
| **Note**     | Created automatically for first-time testing. |

```
Returns:

{
  "accessToken": "<JWT_TOKEN>"
}
```

4. 🔒 Primary API Endpoints (By Role Access)
   
| Feature / Endpoint        | Method                                         | Authorization | Description                               |
| ------------------------- | ---------------------------------------------- | ------------- | ----------------------------------------- |
| Register Employee         | POST `/api/admin/employees`                    | ADMIN         | Creates employee + user login record      |
| Get Employee List         | GET `/api/admin/employees`                     | ADMIN         | Global list view with pagination          |
| Employee Self View        | GET `/api/admin/employees/{id}`                | BOTH          | Employee can only view **their own** data |
| Daily Attendance Check-In | POST `/api/attendance/check-in`                | BOTH          | Records check-in time                     |
| Get Own Payslip Data      | GET `/api/admin/payroll/employee/payslip/self` | BOTH          | Employee self-service payslip             |
| Monthly Salary Analytics  | GET `/api/admin/analytics/salary-summary`      | ADMIN         | Used to display Admin dashboard charts    |

Same for Others also, check in backend branch

✅ All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```
