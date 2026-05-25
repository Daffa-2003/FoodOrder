# Product Requirements Document (PRD)

## Aplikasi Pemesanan Makanan

---

## 1. Project Overview

### 1.1 Project Name
**FoodOrder** — Aplikasi Pemesanan Makanan Berbasis Node.js

### 1.2 Project Title
**Penerapan Design Pattern Facade dan Singleton pada Aplikasi Pemesanan Makanan Menggunakan Framework Node.js**

### 1.3 Project Summary
Aplikasi pemesanan makanan berbasis REST API yang mengimplementasikan design pattern **Singleton** untuk manajemen koneksi database dan **Facade** untuk menyederhanakan proses pemesanan yang kompleks (ceklis stok, hitung total, kurangi saldo, simpan transaksi, kirim notifikasi).

### 1.4 Target Users
- **Customer**: Pelanggan yang ingin memesan makanan secara online
- **Admin**: Pemilik/restaurant untuk mengelola menu dan melihat laporan pesanan

---

## 2. Tech Stack

| Komponen       | Teknologi               |
|----------------|-------------------------|
| Runtime        | Node.js v18+            |
| Framework      | Express.js              |
| Database       | MySQL 8.0               |
| ORM            | Sequelize               |
| Validation     | Joi                     |
| Testing        | Jest + Supertest        |
| Container      | Docker + Docker Compose |
| Documentation   | README.md + JSDoc       |

---

## 3. Functionality Specification

### 3.1 Core Features

#### 3.1.1 Manajemen Menu (Admin)
- **Create Menu**: Tambah menu makanan baru (nama, harga, stok, kategori)
- **Read Menu**: Lihat daftar menu dengan filter kategori
- **Update Menu**: Ubah harga/stok menu
- **Delete Menu**: Hapus menu dari sistem

#### 3.1.2 Registrasi & Login (Customer)
- **Register**: Daftarkan customer baru (nama, email, password, alamat)
- **Login**: Authenticate customer dan generate JWT token
- **Profile**: Lihat dan update profil customer

#### 3.1.3 Pemesanan Makanan (Customer)
- **Place Order**: Memesan makanan (via Facade pattern)
- **View Orders**: Lihat riwayat pesanan
- **Cancel Order**: Batalkan pesanan (jika status masih "pending")

#### 3.1.4 Pembayaran
- **Top Up Saldo**: Customer menambahkan saldo ke akun
- **Deduct Saldo**: Otomatis potong saldo saat order berhasil (via Singleton service)

### 3.2 User Interactions & Flows

#### Flow 1: Pemesanan Makanan
```
Customer Login
    -> Lihat Menu
    -> Pilih Menu & Jumlah
    -> OrderFacade.placeOrder()
        |-- [Facade] Cek Stok
        |-- [Facade] Hitung Total Harga
        |-- [Singleton] Ambil info saldo customer
        |-- [Facade] Validasi saldo cukup
        |-- [Singleton] Kurangi Saldo
        |-- [Singleton] Simpan Order ke DB
        |-- [Singleton] Kurangi Stok Menu
        +-- [Facade] Return response ke customer
```

#### Flow 2: Registrasi Customer
```
Customer Register
    -> Input data (nama, email, password)
    -> Hash password
    -> Simpan ke database
    -> Return success response
```

### 3.3 Data Handling

#### 3.3.1 Entities

**Customer**
| Field       | Type         | Constraints       |
|-------------|--------------|-------------------|
| id          | INT          | PK, AUTO_INCREMENT|
| name        | VARCHAR(100) | NOT NULL          |
| email       | VARCHAR(100) | UNIQUE, NOT NULL  |
| password    | VARCHAR(255) | NOT NULL (hashed) |
| address     | TEXT         | NULL              |
| balance     | DECIMAL(10,2)| DEFAULT 0         |
| createdAt   | TIMESTAMP    | DEFAULT NOW       |
| updatedAt   | TIMESTAMP    | ON UPDATE NOW     |

**Menu**
| Field       | Type         | Constraints       |
|-------------|--------------|-------------------|
| id          | INT          | PK, AUTO_INCREMENT|
| name        | VARCHAR(100) | NOT NULL          |
| price       | DECIMAL(10,2)| NOT NULL          |
| stock       | INT          | NOT NULL, >= 0    |
| category    | VARCHAR(50)  | NOT NULL          |
| createdAt   | TIMESTAMP    | DEFAULT NOW       |
| updatedAt   | TIMESTAMP    | ON UPDATE NOW     |

**Order**
| Field       | Type         | Constraints       |
|-------------|--------------|-------------------|
| id          | INT          | PK, AUTO_INCREMENT|
| customerId  | INT          | FK -> Customer.id |
| totalAmount | DECIMAL(10,2)| NOT NULL          |
| status      | ENUM         | 'pending','confirmed','cancelled','completed' |
| createdAt   | TIMESTAMP    | DEFAULT NOW       |
| updatedAt   | TIMESTAMP    | ON UPDATE NOW     |

**OrderItem**
| Field       | Type         | Constraints       |
|-------------|--------------|-------------------|
| id          | INT          | PK, AUTO_INCREMENT|
| orderId     | INT          | FK -> Order.id    |
| menuId      | INT          | FK -> Menu.id     |
| quantity    | INT          | NOT NULL, >= 1    |
| priceAtOrder| DECIMAL(10,2)| NOT NULL          |

**Transaction**
| Field       | Type         | Constraints       |
|-------------|--------------|-------------------|
| id          | INT          | PK, AUTO_INCREMENT|
| customerId  | INT          | FK -> Customer.id |
| type        | ENUM         | 'topup','order','refund' |
| amount      | DECIMAL(10,2)| NOT NULL          |
| description | VARCHAR(255) | NULL              |
| createdAt   | TIMESTAMP    | DEFAULT NOW       |

### 3.4 Edge Cases

1. **Stok tidak mencukupi**: Return error "Stok tidak mencukupi" saat placeOrder
2. **Saldo tidak cukup**: Return error "Saldo tidak mencukupi" saat placeOrder
3. **Menu tidak ditemukan**: Return error 404 saat order menu yang tidak ada
4. **Double ordering**: Gunakan transaction database untuk prevent race condition
5. **Cancel order**: Hanya bisa cancel jika status "pending", saldo di-refund otomatis

---

## 4. Design Pattern Implementation

### 4.1 Singleton Pattern — Database Connection

**Lokasi File**: `src/utils/Database.js`

**Tujuan**: Memastikan hanya ada SATU instance koneksi database yang digunakan seluruh aplikasi.

**Implementasi**:
```javascript
class Database {
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }
    this.connection = null;
    Database.instance = this;
  }

  getConnection() {
    if (!this.connection) {
      this.connection = sequelize;
    }
    return this.connection;
  }
}

module.exports = new Database();
```

**Mengapa Singleton untuk Database?**
- Menghindari membuat multiple connection yang consume RAM
- Connection pool dikelola secara central
- Semua service menggunakan instance yang sama

### 4.2 Singleton Pattern — Service Manager

**Lokasi File**: `src/utils/ServiceManager.js`

**Tujuan**: Menyediakan akses unified ke semua service (CustomerService, MenuService, OrderService, BalanceService).

**Implementasi**:
```javascript
class ServiceManager {
  constructor() {
    if (ServiceManager.instance) {
      return ServiceManager.instance;
    }
    this.customerService = new CustomerService();
    this.menuService = new MenuService();
    this.orderService = new OrderService();
    this.balanceService = new BalanceService();
    ServiceManager.instance = this;
  }

  getCustomerService() { return this.customerService; }
  getMenuService() { return this.menuService; }
  getOrderService() { return this.orderService; }
  getBalanceService() { return this.balanceService; }
}

module.exports = new ServiceManager();
```

### 4.3 Facade Pattern — Order Processor

**Lokasi File**: `src/facades/OrderFacade.js`

**Tujuan**: Menyederhanakan proses pemesanan kompleks menjadi SATU method call.

**Sebelum Facade (di controller)**:
```javascript
// controller.js - BERANTAKAN
async function placeOrder(req, res) {
  const menu = await MenuService.findById(menuId);
  if (menu.stock < quantity) throw error;

  const total = menu.price * quantity;
  const customer = await CustomerService.findById(customerId);
  if (customer.balance < total) throw error;

  await CustomerService.deductBalance(customerId, total);
  await MenuService.decreaseStock(menuId, quantity);
  const order = await OrderService.create({...});
  // ... masih banyak lagi
}
```

**Setelah Facade (di controller)**:
```javascript
// controller.js - BERSIH
async function placeOrder(req, res) {
  const result = await OrderFacade.placeOrder({
    customerId: req.user.id,
    items: req.body.items
  });
  res.json(result);
}
```

**Proses internal OrderFacade.placeOrder()**:
```
1. [Validate] Validasi input (customerId, items)
2. [Stock Check] Cek stok setiap menu
3. [Price Calc] Hitung total harga per item dan grand total
4. [Balance Check] Ambil saldo customer via Singleton ServiceManager
5. [Validation] Pastikan saldo >= total harga
6. [Transaction] Jalankan dalam MySQL transaction:
   a. Kurangi saldo customer
   b. Kurangi stok menu
   c. Simpan Order header
   d. Simpan Order items
7. [Return] Return response dengan order details
```

---

## 5. API Endpoints Specification

### 5.1 Authentication

| Method | Endpoint              | Description          | Auth |
|--------|----------------------|----------------------|------|
| POST   | /api/auth/register   | Register customer   | No   |
| POST   | /api/auth/login      | Login customer       | No   |

### 5.2 Menu (Admin)

| Method | Endpoint           | Description         | Auth |
|--------|-------------------|---------------------|------|
| GET    | /api/menus        | List all menus     | No   |
| GET    | /api/menus/:id     | Get menu detail    | No   |
| POST   | /api/menus        | Create menu        | Admin|
| PUT    | /api/menus/:id     | Update menu        | Admin|
| DELETE | /api/menus/:id     | Delete menu        | Admin|

### 5.3 Order (Customer)

| Method | Endpoint                | Description         | Auth    |
|--------|------------------------|---------------------|---------|
| POST   | /api/orders            | Place order        | Customer|
| GET    | /api/orders            | List my orders     | Customer|
| GET    | /api/orders/:id        | Get order detail   | Customer|
| PATCH  | /api/orders/:id/cancel | Cancel order       | Customer|

### 5.4 Balance (Customer)

| Method | Endpoint              | Description          | Auth    |
|--------|----------------------|----------------------|---------|
| GET    | /api/balance         | Get current balance | Customer|
| POST   | /api/balance/topup   | Top up balance      | Customer|

### 5.5 Profile (Customer)

| Method | Endpoint           | Description        | Auth    |
|--------|-------------------|--------------------|---------|
| GET    | /api/profile      | Get profile       | Customer|
| PUT    | /api/profile      | Update profile    | Customer|

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Response time < 500ms untuk semua endpoint
- Database query menggunakan indexing pada kolom yang sering di-query (customerId, orderId, menuId)

### 6.2 Reliability
- Semua operasi write menggunakan MySQL transaction untuk prevent partial data
- Singleton pattern memastikan tidak ada connection leak

### 6.3 Security
- Password di-hash menggunakan bcrypt (salt rounds: 10)
- JWT token untuk authentication (expire: 24h)
- Input validation menggunakan Joi

### 6.4 Maintainability
- Kode terdokumentasi dengan JSDoc
- Folder structure yang modular (controllers, services, facades, models, utils)
- Design pattern diterapkan secara konsisten

---

## 7. Project Structure

```
foodorder/
├── src/
│   ├── config/
│   │   └── database.js          # Konfigurasi Sequelize
│   ├── utils/
│   │   ├── Database.js          # Singleton: Database connection
│   │   └── ServiceManager.js    # Singleton: Service locator
│   ├── models/
│   │   ├── index.js             # Inisialisasi semua model Sequelize
│   │   ├── Customer.js
│   │   ├── Menu.js
│   │   ├── Order.js
│   │   ├── OrderItem.js
│   │   └── Transaction.js
│   ├── services/
│   │   ├── CustomerService.js
│   │   ├── MenuService.js
│   │   ├── OrderService.js
│   │   └── BalanceService.js
│   ├── facades/
│   │   └── OrderFacade.js       # Facade: Proses pemesanan kompleks
│   ├── controllers/
│   │   ├── AuthController.js
│   │   ├── MenuController.js
│   │   ├── OrderController.js
│   │   └── BalanceController.js
│   ├── middlewares/
│   │   ├── auth.js              # Verifikasi JWT token
│   │   ├── admin.js             # Role check admin
│   │   └── errorHandler.js      # Global error handler
│   ├── validators/
│   │   └── schema.js            # Joi validation schemas
│   ├── routes/
│   │   └── index.js              # Express Router setup
│   └── app.js                    # Entry point Express app
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   │   ├── CustomerService.test.js
│   │   │   ├── MenuService.test.js
│   │   │   ├── OrderService.test.js
│   │   │   └── BalanceService.test.js
│   │   └── facades/
│   │       └── OrderFacade.test.js
│   └── integration/
│       └── order.test.js
├── docker/
│   ├── Dockerfile               # Multi-stage build untuk Node.js
│   └── docker-compose.yml       # Orchestrate Node.js + MySQL
├── package.json
├── jest.config.js
├── .env.example
└── README.md
```

---

## 8. Docker Configuration

### 8.1 Dockerfile (Multi-stage Build)

**Lokasi**: `docker/Dockerfile`

```dockerfile
# Stage 1: Builder
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Production
FROM node:18-alpine AS production

WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY src ./src
COPY package*.json ./

EXPOSE 3000
CMD ["node", "src/app.js"]
```

### 8.2 Docker Compose

**Lokasi**: `docker/docker-compose.yml`

```yaml
version: '3.8'

services:
  app:
    build:
      context: ..
      dockerfile: docker/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DB_HOST=mysql
      - DB_USER=root
      - DB_PASSWORD=secret
      - DB_NAME=foodorder
      - DB_DIALECT=mysql
      - JWT_SECRET=your_jwt_secret_key
      - NODE_ENV=production
    depends_on:
      mysql:
        condition: service_healthy
    networks:
      - foodorder-network
    restart: unless-stopped

  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=secret
      - MYSQL_DATABASE=foodorder
    ports:
      - "3307:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - foodorder-network
    restart: unless-stopped

volumes:
  mysql_data:

networks:
  foodorder-network:
    driver: bridge
```

---

## 9. Acceptance Criteria

### 9.1 Singleton Pattern
- [ ] Database.js hanya membuat 1 koneksi meskipun diakses berkali-kali
- [ ] ServiceManager.getInstance() selalu return instance yang sama
- [ ] Unit test membuktikan hanya ada 1 instance

### 9.2 Facade Pattern
- [ ] OrderFacade.placeOrder() menyelesaikan seluruh proses pemesanan
- [ ] Controller tidak memanggil service langsung untuk place order
- [ ] Perubahan internal process tidak affect controller code

### 9.3 Functional
- [ ] Customer bisa register, login, dan logout
- [ ] Customer bisa melihat daftar menu
- [ ] Customer bisa memesan makanan (stok & saldo ter-update)
- [ ] Customer bisa cancel order (saldo di-refund jika applicable)
- [ ] Admin bisa CRUD menu
- [ ] Saldo customer tidak negative setelah transaksi

### 9.4 Technical
- [ ] Semua endpoint mengembalikan response JSON yang konsisten
- [ ] Input validation menangkap data tidak valid
- [ ] Unit test coverage minimal 70% untuk services dan facades
- [ ] API documentation tersedia di README.md
- [ ] Aplikasi bisa dijalankan via Docker Compose

---

## 10. Use Case Diagram (Text)

```
+-------------+         +-------------+         +-------------+
|  Customer   |         |    Admin    |         |   System    |
+-------------+         +-------------+         +-------------+
       |                       |                       |
       |  1. Register          |                       |
       |---------------------->|                       |
       |                       |                       |
       |  2. Login             |                       |
       |---------------------->|                       |
       |                       |                       |
       |  3. Browse Menu       |                       |
       |-------------------------------------->|
       |<--------------------------------------|
       |                       |                       |
       |  4. Place Order       |                       |
       |---------------------->|                       |
       |                       |     [OrderFacade]     |
       |                       |  +----------------+  |
       |                       |  |* Check Stock   |  |
       |                       |  |* Calc Total    |  |
       |                       |  |* Deduct Balance|  |
       |                       |  |* Save Order    |  |
       |                       |  +----------------+  |
       |                       |                       |
       |  5. Cancel Order      |                       |
       |---------------------->|                       |
       |                       |  6. Manage Menu       |
       |                       |<---------------------|
       |                       |                       |
       |  7. Top Up Saldo      |                       |
       |---------------------->|                       |
```

---

## 11. Sequence Diagram: Place Order via Facade

```
Customer    Controller   OrderFacade   ServiceManager   Services       Database
   |            |             |               |              |              |
   |--POST /order------------->|               |              |              |
   |            |             |               |              |              |
   |            |------------>|               |              |              |
   |            |             |--getMenuService-->|              |              |
   |            |             |<--MenuService-----|              |              |
   |            |             |               |              |              |
   |            |             | [loop items]  |              |              |
   |            |             |--checkStock-->|              |              |
   |            |             |<--stock ok-----|              |              |
   |            |             |               |              |              |
   |            |             |--getCustomerService-->|              |          |
   |            |             |<--CustomerService-----|              |          |
   |            |             |               |              |              |
   |            |             |--getBalanceService-->|              |          |
   |            |             |<--BalanceService------|              |          |
   |            |             |               |              |              |
   |            |             |--deductBalance-------------------->|              |
   |            |             |<--success--------------------------|              |
   |            |             |               |              |              |
   |            |             |--createOrder--------------------->|              |
   |            |             |<--order created------------------|              |
   |            |             |               |              |              |
   |            |             |--decreaseStock------------------>|              |
   |            |             |<--stock updated------------------|              |
   |            |             |               |              |              |
   |<------------201 Created--|               |              |              |
   |            |             |               |              |              |
```

---

## 12. Environment Variables

**File**: `.env.example`

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=foodorder
DB_USER=root
DB_PASSWORD=secret
DB_DIALECT=mysql

# JWT
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=24h

# App
NODE_ENV=development
PORT=3000
```

---

*Document Version: 1.0*
*Created: 2026-05-11*
*Author: FoodOrder Development Team*