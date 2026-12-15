
# SpendWise – Smart Expense & Budget Management System

![Status](https://img.shields.io/badge/Status-Under%20Development-orange)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## Overview

SpendWise is a full-stack personal finance management application designed to help users manage their income and expenses.

The project focuses on RESTful API development, database integration, input validation, financial data accuracy, and backend engineering fundamentals.

It is currently under active development, with authentication, budget management, financial analytics, and smart spending insights planned for upcoming releases.

## Current Features

- Create, view, update, and delete transactions.
- Manage income and expense records.
- Categorize transactions.
- Store transaction dates and optional descriptions.
- Dynamically update transaction history without full-page reloads.
- Edit existing transactions with cancel functionality.
- Confirm transactions before deletion.
- Perform server-side input validation.
- Handle API errors using appropriate HTTP status codes.
- Store monetary values as integer paise to reduce floating-point precision issues.
- Persist transaction data using MongoDB.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | REST API, Fetch API |
| Version Control | Git, GitHub |
| API Testing | Postman |

## System Architecture

```mermaid
flowchart TD
    A["Client / Browser<br/>HTML and Vanilla JavaScript"]
    B["Express.js Server<br/>RESTful APIs"]
    C["Input Validation and Error Handling"]
    D["Mongoose<br/>Transaction Model"]
    E[("MongoDB Database")]

    A <-->|HTTP Requests / JSON Responses| B
    B <--> C
    C <--> D
    D <--> E
```

The frontend communicates with the Express.js backend through REST APIs. The backend validates incoming requests and interacts with MongoDB using Mongoose.

## Project Structure

```text
SpendWise/
├── models/
│   └── Transaction.js
├── public/
│   ├── index.html
│   ├── index.js
│   └── style.css
├── .gitignore
├── app.js
├── package.json
├── package-lock.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| POST | `/api/transactions` | Create a transaction |
| GET | `/api/transactions` | Retrieve all transactions |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |

### Example Request

**POST /api/transactions**

```json
{
    "title": "Lunch",
    "amount": 150.50,
    "type": "expense",
    "category": "food",
    "date": "2026-12-15",
    "description": "College canteen"
}
```

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Transaction created successfully |
| 400 | Invalid request or input |
| 404 | Transaction not found |
| 500 | Internal server error |

## Technical Design Decisions

### Integer-Based Monetary Storage

Transaction amounts are accepted in rupees and converted into integer paise before being stored in MongoDB.

For example:

| Input Amount | Stored Amount |
|---|---|
| ₹100.00 | 10000 paise |
| ₹150.50 | 15050 paise |
| ₹0.01 | 1 paisa |

This approach reduces floating-point precision issues when performing financial calculations.

### Reusable Input Validation

A centralized validation function is used by the transaction creation and update APIs to reduce code duplication and maintain consistent validation rules.

### Dynamic Frontend Updates

The Fetch API is used for asynchronous communication with the backend. Transaction history is refreshed dynamically after successful operations without reloading the entire page.

### Database Validation

Mongoose schema validation provides an additional layer of data integrity alongside application-level validation.

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Community Server
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/ankit766890/SpendWise.git
```

2. Navigate to the project directory:

```bash
cd SpendWise
```

3. Install dependencies:

```bash
npm install
```

4. Make sure the local MongoDB service is running.

The application currently uses the following local database connection:

```text
mongodb://127.0.0.1:27017/spendwise
```

5. Start the server:

```bash
node app.js
```

6. Open the application in your browser:

```text
http://localhost:5000
```

## Testing

The transaction APIs have been manually tested using Postman, browser-based testing, and MongoDB Compass.

Test scenarios include:

- Successful CRUD operations.
- Invalid transaction IDs.
- Non-existent transactions.
- Invalid transaction amounts.
- Invalid categories and transaction types.
- Invalid transaction dates.
- Transaction editing and cancellation.
- Data persistence after page refresh.
- Frontend error handling.

Automated testing is planned for a future development phase.

## Development Roadmap

- [x] Project initialization
- [x] Express.js server setup
- [x] MongoDB integration
- [x] Transaction schema and model
- [x] RESTful CRUD APIs
- [x] Server-side input validation
- [x] Frontend transaction management
- [x] Manual API and frontend testing
- [ ] User registration and login
- [ ] Authentication and authorization
- [ ] User-specific transaction management
- [ ] Monthly budget management
- [ ] Transaction filtering and pagination
- [ ] Financial dashboard and analytics
- [ ] Smart spending insights
- [ ] Modular backend architecture
- [ ] Responsive user interface
- [ ] Automated testing
- [ ] Security improvements
- [ ] Cloud deployment

## Current Limitations

The application currently operates as a single-user system. Authentication and user-specific data isolation have not yet been implemented.

The current version is intended for local development and demonstration, not public production use.

## Author

**Ankit Yadav**

[![GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/ankit766890)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ankit-yadav-amazonsde/)

---

This project is actively being developed with a focus on backend engineering, clean code, security, scalability, and real-world software development practices.
