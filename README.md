🚀 Payroll Management System - Backend Documentation      

Project Overview      
This project is the backend service for a comprehensive Payroll Management System (PMS). It automates employee data management, attendance tracking, net salary calculation, payslip data generation, and provides secure role-based access for both Administrators and Employees.      

**Contributors**      
  Ganpat Kumar   
  Dishank Mahajan
  Prathamesh Katre
  Sakshi Bhor 
  Shubhangi Ahire 
  

## ⚙️ Tech Stack & Architecture

| Component | Technology | Purpose |
|------------|-------------|----------|
| Framework | **Spring Boot (Java)** | Provides RESTful API infrastructure. |
| Database | **MySQL** | Persistent storage for all entities (via XAMPP/Local). |
| ORM | **Spring Data JPA / Hibernate** | Manages database mapping and transactions. |
| Security | **JWT (JSON Web Tokens)** | Stateless authentication and authorization. |
| Reporting | **Apache POI** | Used to generate XLSX (Excel) reports *(Pending final implementation)*. |

## 📦 Setup and Local Development  

Follow these steps to get the service running locally:  

---

### 1. Prerequisites  
- **Java 17+ (JDK)**  
- **Maven** (for dependency management)  
- **MySQL Server** (running, e.g., via XAMPP or Docker)  

---

### 2. Database Configuration  
**I.** Create an empty database named `payroll_db` in your MySQL server.  
**II.** Update the connection details in `src/main/resources/application.properties`:  

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/payroll_db?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
spring.jpa.hibernate.ddl-auto=update     
```
###3. Security Setup

The application uses JWTs for security. You must configure the secret key.  
Steps:    
Generate a long, random Base64 string (at least 32 bytes).    
Paste it into application.properties:   
```application.properties
app.jwt-secret=YOUR_GENERATED_JWT_SECRET_KEY
app.jwt-expiration-milliseconds=604800000
```

###4. Running the Application

Build and run the Spring Boot application:
```bash
# Clean and compile the project
mvn clean install

# Run the application
mvn spring-boot:run
```
________________________________________

**🔑 Initial Access Credentials  ** 
Upon first launch, the InitialAdminConfig class will create a default user:   
 
| Field        | Value                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------- |
| **Role**     | `ADMIN`                                                                                  |
| **Username** | `admin@payroll.com`                                                                      |
| **Password** | `adminpass`                                                                              |
| **Note**     | This user is automatically linked to a dummy `Employee` record for API testing purposes. |

•	Note: This user is automatically linked to a dummy Employee record for API testing purposes.  

________________________________________
## 🔒 Key API Endpoints  

All management endpoints (`/api/admin/employees`, `/api/admin/payroll`, etc.) require a **JWT** in the  
`Authorization: Bearer <token>` header.  

<img width="733" height="461" alt="Screenshot 2025-10-22 075912" src="https://github.com/user-attachments/assets/7edbabcb-fed0-492e-993b-7ae0a1a9720c" />


<img width="737" height="234" alt="Screenshot 2025-10-22 075930" src="https://github.com/user-attachments/assets/15dac79d-2241-4b98-ba69-f7d4c7083105" />

---

### 1. Authentication (Login)

| Endpoint | Method | Security | Purpose |
|-----------|---------|-----------|----------|
| `/api/auth/login` | POST | PUBLIC | Authenticates the user and returns the JWT (`accessToken`). |

<img width="1013" height="267" alt="Screenshot 2025-10-22 080040" src="https://github.com/user-attachments/assets/13f84369-4194-452d-9529-e65e1b935923" />
<img width="1002" height="355" alt="Screenshot 2025-10-22 080056" src="https://github.com/user-attachments/assets/f49f8bbf-718b-47ca-a4a1-86cb5cedaf47" />

---

### 2. Employee Management (Admin Only)

| Endpoint | Method | Access | Purpose |
|-----------|---------|---------|----------|
| `/api/admin/employees` | POST | ADMIN | Registers a new employee (creates both Employee master data and User account). |
| `/api/admin/employees` | GET | ADMIN | Retrieves the list of all employee records (supports pagination/search). |
| `/api/admin/employees/{id}` | PUT | ADMIN | Updates employee CTC, name, or department. |

---

### 3. Payroll & Payslip

| Endpoint | Method | Access | Purpose |
|-----------|---------|---------|----------|
| `/api/admin/payroll/generate` | POST | ADMIN | Triggers calculation, saves the final payroll record, and prepares the user account. |
| `/api/admin/payroll/data` | GET | ADMIN | Fetches all payroll records for reporting. |
| `/api/admin/payroll/employee/payslip/self` | GET | BOTH | Self-Service: Employee retrieves their own payslip JSON using their authenticated token. |
| `/api/admin/analytics/salary-summary` | GET | ADMIN | Returns aggregated total net salary paid per month for analytics. |

---

### 4. Attendance

| Endpoint | Method | Access | Purpose |
|-----------|---------|---------|----------|
| `/api/attendance/check-in` | POST | BOTH | Records employee check-in time (requires authentication). |
| `/api/attendance/check-out` | POST | BOTH | Records employee check-out time. |

---

## 🔑 API Access Structure — Categorized by Role  

---

### 1. 🟢 Public Access (Unsecured Gate)
These endpoints are not protected and serve as the entry point for all users.  

- **Login / Token Retrieval:** `POST /api/auth/login`
  

---

### 2. 🔴 ADMIN Role Only (Full Management Access)
These endpoints handle creating, modifying, deleting, or viewing global company data.  
Only a valid **Admin Token** can access them.  

#### 🧑‍💼 Employee & Department Management (CRUD)
- Register Employee → `POST /api/admin/employees`  
- View All Employees → `GET /api/admin/employees` (supports pagination/reporting)  
- Update Employee → `PUT /api/admin/employees/{id}`  
- Delete Employee → `DELETE /api/admin/employees/{id}`  
- Manage Departments → `POST`, `GET`, `PUT`, `DELETE` on `/api/admin/departments/...`

#### 💰 Payroll & Reporting
- Trigger Calculation → `POST /api/admin/payroll/generate`  
- View All Payroll Records → `GET /api/admin/payroll/data`  
- View Employee History → `GET /api/attendance/admin/employee/{id}`  
- Monthly Analytics → `GET /api/admin/analytics/salary-summary?year=...`  
- Export Excel Report → `GET /api/admin/employees/export/excel`  

---

### 3. 🟡 BOTH Roles (Admin & Employee)
These endpoints allow access for **both Admin and Employee** roles.  
They’re used for **daily operations** or **self-service features**.  

#### ⏱️ Daily Attendance
- Check-In → `POST /api/attendance/check-in`  
- Check-Out → `POST /api/attendance/check-out`  

#### 📄 Self-Service Data Retrieval
- View Own Payslip Data → `GET /api/admin/payroll/employee/payslip/self`  
- View Own Master Record → `GET /api/admin/employees/{id}`  
  > ⚠️ **Note:** The code enforces ownership — an Employee can only access their own record.


