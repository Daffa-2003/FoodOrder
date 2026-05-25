# FoodOrder Application

Aplikasi Pemesanan Makanan Berbasis REST API dengan implementasi Design Pattern **Singleton** dan **Facade** menggunakan Node.js dan Express.js.

## Design Patterns

### Singleton Pattern
- **Database.js** - Memastikan hanya ada satu instance koneksi database
- **ServiceManager.js** - Menyediakan akses unified ke semua service

### Facade Pattern
- **OrderFacade.js** - Menyederhanakan proses pemesanan kompleks menjadi satu method call

## Tech Stack

| Komponen     | Teknologi           |
|--------------|---------------------|
| Runtime      | Node.js v18+        |
| Framework    | Express.js          |
| Database     | MySQL 8.0           |
| ORM          | Sequelize           |
| Validation   | Joi                 |
| Testing      | Jest + Supertest    |
| Container    | Docker + Docker Compose |

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start MySQL and run app
npm start
```

### Docker

```bash
# Build and run all services
docker-compose -f docker/docker-compose.yml up -d
```

## API Endpoints

### Authentication
| Method | Endpoint              | Description        |
|--------|----------------------|--------------------|
| POST   | /api/auth/register   | Register customer  |
| POST   | /api/auth/login      | Login customer     |

### Menu (Public)
| Method | Endpoint           | Description       |
|--------|-------------------|-------------------|
| GET    | /api/menus        | List all menus    |
| GET    | /api/menus/:id    | Get menu detail   |

### Menu (Admin)
| Method | Endpoint           | Description       |
|--------|-------------------|-------------------|
| POST   | /api/menus        | Create menu       |
| PUT    | /api/menus/:id    | Update menu       |
| DELETE | /api/menus/:id    | Delete menu       |

### Order (Customer)
| Method | Endpoint                | Description        |
|--------|------------------------|--------------------|
| POST   | /api/orders            | Place order        |
| GET    | /api/orders            | List my orders     |
| GET    | /api/orders/:id        | Get order detail   |
| PATCH  | /api/orders/:id/cancel | Cancel order       |

### Balance (Customer)
| Method | Endpoint              | Description        |
|--------|----------------------|--------------------|
| GET    | /api/balance         | Get balance        |
| POST   | /api/balance/topup   | Top up balance     |

### Profile (Customer)
| Method | Endpoint           | Description       |
|--------|-------------------|-------------------|
| GET    | /api/profile      | Get profile      |
| PUT    | /api/profile      | Update profile   |

## Testing

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration
```

## Project Structure

```
foodorder/
├── src/
│   ├── config/database.js
│   ├── utils/
│   │   ├── Database.js          # Singleton
│   │   └── ServiceManager.js    # Singleton
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Menu.js
│   │   ├── Order.js
│   │   ├── OrderItem.js
│   │   ├── Transaction.js
│   │   └── index.js
│   ├── services/
│   │   ├── CustomerService.js
│   │   ├── MenuService.js
│   │   ├── OrderService.js
│   │   └── BalanceService.js
│   ├── facades/
│   │   └── OrderFacade.js
│   ├── controllers/
│   │   ├── AuthController.js
│   │   ├── MenuController.js
│   │   ├── OrderController.js
│   │   ├── BalanceController.js
│   │   └── ProfileController.js
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   └── errorHandler.js
│   ├── validators/schema.js
│   ├── routes/index.js
│   └── app.js
├── tests/
│   ├── unit/
│   └── integration/
├── docker/
├── package.json
└── README.md
```

## Environment Variables

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=foodorder
DB_USER=root
DB_PASSWORD=secret
DB_DIALECT=mysql
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h
NODE_ENV=development
PORT=3000
```