# 7in1 Impact Ecosystem

A professional, modern, and production-ready full-stack website designed for connecting NGOs, Volunteers, and CSR Companies in India to create real social impact.

## Architecture

This project is split into two packages:
- **`frontend`**: Next.js App Router (React, Vanilla CSS, Lucide icons, glassmorphism UI).
- **`backend`**: NestJS REST API (in-memory repositories mock database structure, prepared for TypeORM/Prisma + MySQL).

---

## Getting Started

### 1. Prerequisite
Ensure you have **Node.js (v18+)** and **npm** installed on your system.

### 2. Run Backend (NestJS)
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the NestJS developer server:
   ```bash
   npm run start:dev
   ```
The API will run on: `http://localhost:3001/api`.

*Note: Default Admin credentials are configured in `backend/src/auth/auth.service.ts`:*
- **Admin UserID**: `admin`
- **Password**: `AdminPassword123`

### 3. Run Frontend (Next.js)
1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
The frontend will run on: `http://localhost:3000`.

---

## Future MySQL Integration Guide

The backend is architected in a modular way mimicking a SQL repository pattern, allowing easy database connection. To swap the in-memory database with a live MySQL instance:

1. **Install TypeORM and MySQL Driver in `backend`**:
   ```bash
   npm install @nestjs/typeorm typeorm mysql2
   ```
2. **Configure Database Connection in `app.module.ts`**:
   Update `backend/src/app.module.ts` to import `TypeOrmModule`:
   ```typescript
   import { TypeOrmModule } from '@nestjs/typeorm';

   @Module({
     imports: [
       TypeOrmModule.forRoot({
         type: 'mysql',
         host: process.env.DB_HOST || 'localhost',
         port: 3306,
         username: process.env.DB_USER || 'root',
         password: process.env.DB_PASSWORD || '',
         database: process.env.DB_NAME || 'impact_db',
         entities: [__dirname + '/**/*.entity{.ts,.js}'],
         synchronize: true, // set to false in production
       }),
       // ... other modules
     ],
   })
   export class AppModule {}
   ```
3. **Decorate Entities**:
   Add `@Entity()`, `@PrimaryGeneratedColumn()`, and `@Column()` decorators from `typeorm` to:
   - `backend/src/users/user.entity.ts`
   - `backend/src/events/event.entity.ts`
   - `backend/src/blogs/blog.entity.ts`
4. **Inject TypeORM Repositories**:
   In services (e.g., `users.service.ts`), inject the database repository instead of the private in-memory array:
   ```typescript
   import { InjectRepository } from '@nestjs/typeorm';
   import { Repository } from 'typeorm';
   import { User } from './user.entity';

   constructor(
     @InjectRepository(User)
     private usersRepository: Repository<User>,
   ) {}
   ```
