// src/modules/employees/employees.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';

export class UpdateEmployeeDto extends CreateEmployeeDto {}

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  findAll(tenantId: string) {
    return this.prisma.employee.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const emp = await this.prisma.employee.findFirst({ where: { id, tenantId } });
    if (!emp) throw new NotFoundException('Funcionário não encontrado');
    return emp;
  }

  create(tenantId: string, dto: CreateEmployeeDto) {
    return this.prisma.employee.create({
      data: { ...dto, tenantId, hireDate: new Date(dto.hireDate) },
    });
  }

  async update(tenantId: string, id: string, dto: Partial<CreateEmployeeDto>) {
    await this.findOne(tenantId, id);
    return this.prisma.employee.update({
      where: { id },
      data: { ...dto, hireDate: dto.hireDate ? new Date(dto.hireDate) : undefined },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.employee.update({ where: { id }, data: { isActive: false } });
  }
}
