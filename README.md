# College-Association-Activities-Management
# Department Association Activity Management Portal

A Role-Based Web Application for Managing College Department Association Activities and Maintaining Academic-Year-Wise Records.

## 1. About the Project

The **Department Association Activity Management Portal** is a web-based application developed to simplify and organize the activities of a college department association through a centralized platform.

In colleges, department associations organize various academic and non-academic events, workshops, seminars, guest lectures, and other activities every academic year. Managing information such as association members, event details, announcements, photographs, and financial records separately can make it difficult to maintain information in an organized manner.

Another common challenge is accessing previous academic-year association records. When a new batch of students takes responsibility for the association, retrieving information about events, committee members, and previous activities can become difficult.

To address these challenges, this project provides a centralized platform where association activities and records can be managed, stored, and accessed systematically.

The portal follows a role-based access system, providing different functionalities to administrators, association committee members, treasurers, and students according to their responsibilities.

## 2. Problem Statement

Traditional methods of managing department association activities often involve maintaining records in separate documents, spreadsheets, and other storage locations.

This can lead to:
- Difficulty in maintaining association records.
- Challenges in managing event information and committee member details.
- Difficulty in tracking event proposals and their approval status.
- Scattered event photographs and announcements.
- Problems in maintaining event-related financial records.
- Difficulty in accessing previous academic-year activities and information.

The proposed portal aims to overcome these challenges by bringing association activity management into a single web-based system.

## 3. Objectives

The main objectives of this project are:

- To develop a centralized platform for department association activity management.
- To maintain association records based on academic years.
- To simplify event and committee member management.
- To provide a systematic process for event proposal submission and approval tracking.
- To maintain event photographs and announcements in an organized manner.
- To manage event-related budgets, expenditures, and contribution details.
- To provide role-based access for different users.
- To preserve previous academic-year records for future reference.

## 4. User Roles

The portal provides different functionalities based on user roles.

### Admin
The Admin is responsible for managing the overall department association portal.

Responsibilities:
- Manage association information.
- Create and manage association committee member accounts.
- Manage events and event details.
- Manage announcements.
- Manage event gallery records.
- Review student registration requests.
- Approve or reject student accounts.
- Maintain academic-year-wise association records.

### Association Committee Member
Association committee members can access functionalities related to their association activities.

Responsibilities:
- Submit event proposals.
- Track the status of submitted event proposals.
- Upload event photographs.
- Access relevant association event information.

### Treasurer
The Treasurer is responsible for maintaining event-related financial information.

Responsibilities:
- Maintain event budget details.
- Record event expenditures.
- Maintain contribution details where applicable.
- Manage event-related financial records.

### Student
Students can register for an account and access the portal after admin approval.

Responsibilities:
- Register for a student account.
- Access the portal after account approval.
- View available association information, events, and announcements according to their access permissions.

## 5. Main Modules

### 5.1 User Authentication and Role-Based Access
Provides a login system for different categories of users. After successful authentication, users are directed to the dashboard associated with their roles.

### 5.2 Student Registration and Approval
Allows students to register by providing their required details. Newly registered accounts remain pending until the administrator reviews and approves or rejects the registration request.

### 5.3 Admin Management
Provides administrative functionalities to manage association activities, committee members, events, announcements, gallery records, and student registration requests.

### 5.4 Association Committee Member Management
Allows the administrator to maintain committee member information and assign association positions such as President, Vice President, Secretary, Joint Secretary, Treasurer, and Joint Treasurer.

### 5.5 Event Management
Maintains information about department association events, including:
- Event title
- Event date
- Venue
- Event description
- Guest or speaker details
- Guest designation and organization
- Event topic and topic description

### 5.6 Event Proposal Management
Allows association committee members to submit event proposals and track their approval status.

### 5.7 Announcements Management
Provides a facility to maintain and publish department association announcements so that relevant information can be communicated to students.

### 5.8 Event Gallery
Maintains photographs associated with department association events. Event photographs can be stored and accessed as part of the event records.

### 5.9 Finance Management
Provides facilities to maintain event-related financial information, including:
- Event budget
- Event expenditure
- Student contribution amount, where applicable
- Financial notes and records

This module focuses on maintaining financial records rather than processing online payments.

### 5.10 Academic-Year-Wise Record Management
One of the important features of this portal is maintaining association information separately for different academic years.

It helps preserve:
- Previous committee member details.
- Event information.
- Announcements.
- Event photographs.
- Financial records.

This allows future students and administrators to refer to previous association activities without losing historical information.

## 6. Technology Stack

The project is developed using the following technologies:

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| JavaScript | Application programming language |
| Node.js | Backend runtime environment |
| Express.js | Backend framework and API development |
| MySQL | Relational database management |
| mysql2 | Connecting Node.js with MySQL |
| HTML | Web page structure |
| CSS | Styling and layout |

## 7. System Architecture

The application follows a client-server architecture.

1. **Frontend:** React.js provides the user interface and dashboards.
2. **Backend:** Node.js and Express.js handle API requests and application logic.
3. **Database:** MySQL stores user information, association records, events, announcements, gallery information, and financial records.
4. **Communication:** The frontend communicates with the backend through APIs, and the backend interacts with the MySQL database.

### Application Flow

User → React.js Frontend → Express.js API → Node.js Backend → MySQL Database

The backend processes requests and returns the required responses to the frontend.

## 8. Database Management

MySQL is used to store and manage the application's structured information.

The database is designed to maintain different categories of association information, such as:

- User and account information.
- Academic-year information.
- Association committee member information.
- Event information.
- Announcement information.
- Event photograph information.
- Event-related financial information.

The database connection is handled using the `mysql2/promise` package in Node.js.

## 9. Security Features

The application uses role-based access to restrict functionalities according to user responsibilities.

Important security considerations include:

- User authentication.
- Role-based authorization.
- Admin approval for student registration.
- Password hashing.
- Backend validation of requests.
- Controlled access to management functionalities.

## 10. Benefits of the Project

- Centralized management of department association activities.
- Organized storage of academic-year-wise records.
- Easier access to previous association information.
- Simplified event and committee member management.
- Organized maintenance of event photographs and announcements.
- Better tracking of event-related financial records.
- Controlled access based on user roles.
- Reduced dependency on scattered manual records.

## 11. Future Enhancements

The application can be extended in the future with additional features such as:

- Advanced search and filtering.
- Downloadable annual activity reports.
- Event calendar integration.
- Improved analytics and dashboards.
- Notifications for important association activities.

## 12. Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MySQL Server
- MySQL Workbench
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the Project Folder

```bash
cd Department-Association-Portal
```

### Step 3: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the appropriate project directory and configure the required database settings.

Example:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=department_association_db
```

### Step 5: Install Frontend Dependencies

Open a separate terminal:

```bash
cd client
npm install
```

### Step 6: Start the Application

Start the backend using its configured development script:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

The frontend and backend will run according to the ports configured in the project.

**Note:** Create the MySQL database and configure the required tables before running the application. Never upload your actual `.env` file or database password to GitHub.

## 13. Project Information

**Project Title:** Department Association Activity Management Portal

**Project Type:** MCA Mini Project

**Development Approach:** Full-Stack Web Application

**Frontend:** React.js

**Backend:** Node.js and Express.js

**Database:** MySQL

---

## Conclusion

The Department Association Activity Management Portal provides a centralized and organized solution for managing college department association activities. By maintaining role-based access and academic-year-wise records, the application helps administrators, committee members, treasurers, and students manage and access relevant association information efficiently.

The portal also preserves historical association records, making it easier for future batches to understand and refer to the activities conducted by previous associations.
