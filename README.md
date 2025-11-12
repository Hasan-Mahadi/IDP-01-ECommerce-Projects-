# Role-Based E-Commerce Web Application

A complete e-commerce platform with role-based access control (Admin, Seller, Customer, Service) built with Node.js backend and vanilla JavaScript frontend.

## Features

- **Multi-role System**: Admin, Seller, Customer, Service roles with different permissions
- **Product Management**: CRUD operations for products with inventory tracking
- **Order Workflow**: Complete order lifecycle from placement to delivery
- **Communication System**: Secure messaging between roles (all messages go through Service)
- **Responsive Design**: Mobile-friendly interface
- **Security**: JWT authentication, input validation, SQL injection prevention

## Tech Stack

- **Backend**: Node.js (native HTTP), Oracle Database
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Authentication**: JWT tokens
- **Database**: Oracle (with node-oracledb)

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- Oracle Database (XE or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-app