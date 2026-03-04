// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { ProductsModule } from './modules/products/products.module';
import { SalesModule } from './modules/sales/sales.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { FinancesModule } from './modules/finances/finances.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ReportsModule } from './modules/reports/reports.module';
import { CamerasModule } from './modules/cameras/cameras.module';
import { AiModule } from './modules/ai/ai.module';

@Module({
  imports: [
    // Configuração de variáveis de ambiente
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting: 100 requests / 60 segundos por IP
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),

    // Prisma (banco de dados)
    PrismaModule,

    // Módulos de domínio
    AuthModule,
    UsersModule,
    TenantsModule,
    ProductsModule,
    SalesModule,
    EmployeesModule,
    FinancesModule,
    DashboardModule,
    ReportsModule,
    CamerasModule,
    AiModule,
  ],
})
export class AppModule {}
