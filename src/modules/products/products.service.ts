// src/modules/products/products.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import * as csv from 'csv-parser';
import { Readable } from 'stream';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, filters?: { category?: string; search?: string; isActive?: boolean }) {
    const where: any = { tenantId };

    if (filters?.isActive !== undefined) where.isActive = filters.isActive;
    if (filters?.category) where.category = filters.category;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { barcode: { contains: filters.search } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.product.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const product = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!product) throw new NotFoundException('Produto não encontrado');
    return product;
  }

  async findByBarcode(tenantId: string, barcode: string) {
    const product = await this.prisma.product.findFirst({
      where: { barcode, tenantId, isActive: true },
    });
    if (!product) throw new NotFoundException('Produto não encontrado para este código de barras');
    return product;
  }

  async findLowStock(tenantId: string) {
    const products = await this.prisma.product.findMany({ where: { tenantId, isActive: true } });
    return products.filter((p) => p.stock <= p.minStock);
  }

  async findExpiring(tenantId: string, daysAhead = 30) {
    const limit = new Date();
    limit.setDate(limit.getDate() + daysAhead);

    return this.prisma.product.findMany({
      where: {
        tenantId,
        isActive: true,
        expirationDate: { lte: limit, gte: new Date() },
      },
      orderBy: { expirationDate: 'asc' },
    });
  }

  async create(tenantId: string, dto: CreateProductDto) {
    if (dto.barcode) {
      const existing = await this.prisma.product.findFirst({
        where: { barcode: dto.barcode, tenantId },
      });
      if (existing) throw new BadRequestException('Código de barras já cadastrado');
    }

    return this.prisma.product.create({
      data: {
        ...dto,
        tenantId,
        costPrice: dto.costPrice,
        salePrice: dto.salePrice,
        expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : null,
      },
    });
  }

  async update(tenantId: string, id: string, dto: UpdateProductDto) {
    await this.findOne(tenantId, id);
    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        expirationDate: dto.expirationDate ? new Date(dto.expirationDate) : undefined,
      },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async importFromCsv(tenantId: string, fileBuffer: Buffer): Promise<{ created: number; errors: string[] }> {
    const results: any[] = [];
    const errors: string[] = [];

    await new Promise<void>((resolve, reject) => {
      const stream = Readable.from(fileBuffer.toString());
      stream
        .pipe(csv())
        .on('data', (row) => results.push(row))
        .on('end', resolve)
        .on('error', reject);
    });

    let created = 0;
    for (const [i, row] of results.entries()) {
      try {
        if (!row.name || !row.category || !row.salePrice) {
          errors.push(`Linha ${i + 2}: campos obrigatórios ausentes (name, category, salePrice)`);
          continue;
        }
        await this.create(tenantId, {
          name: row.name,
          category: row.category,
          barcode: row.barcode || undefined,
          costPrice: parseFloat(row.costPrice) || 0,
          salePrice: parseFloat(row.salePrice),
          stock: parseInt(row.stock) || 0,
          minStock: parseInt(row.minStock) || 5,
          description: row.description || undefined,
        });
        created++;
      } catch (e) {
        errors.push(`Linha ${i + 2}: ${e.message}`);
      }
    }

    return { created, errors };
  }

  async getCategories(tenantId: string): Promise<string[]> {
    const result = await this.prisma.product.findMany({
      where: { tenantId },
      select: { category: true },
      distinct: ['category'],
    });
    return result.map((r) => r.category);
  }
}
