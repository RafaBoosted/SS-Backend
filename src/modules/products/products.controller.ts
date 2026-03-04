// src/modules/products/products.controller.ts
import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar produtos' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('isActive') isActive?: boolean,
  ) {
    return this.productsService.findAll(user.tenantId, { category, search, isActive });
  }

  @Get('categories')
  @ApiOperation({ summary: 'Listar categorias distintas' })
  getCategories(@CurrentUser() user: JwtPayload) {
    return this.productsService.getCategories(user.tenantId);
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Produtos com estoque abaixo do mínimo' })
  findLowStock(@CurrentUser() user: JwtPayload) {
    return this.productsService.findLowStock(user.tenantId);
  }

  @Get('expiring')
  @ApiOperation({ summary: 'Produtos próximos ao vencimento (30 dias)' })
  findExpiring(@CurrentUser() user: JwtPayload) {
    return this.productsService.findExpiring(user.tenantId);
  }

  @Get('barcode/:code')
  @ApiOperation({ summary: 'Buscar produto por código de barras (PDV)' })
  findByBarcode(@CurrentUser() user: JwtPayload, @Param('code') code: string) {
    return this.productsService.findByBarcode(user.tenantId, code);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar produto por ID' })
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.productsService.findOne(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Criar produto' })
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateProductDto) {
    return this.productsService.create(user.tenantId, dto);
  }

  @Post('import')
  @Roles('ADMIN', 'MANAGER')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Importar produtos via CSV' })
  importCsv(@CurrentUser() user: JwtPayload, @UploadedFile() file: Express.Multer.File) {
    return this.productsService.importFromCsv(user.tenantId, file.buffer);
  }

  @Patch(':id')
  @Roles('ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Atualizar produto' })
  update(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(user.tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Desativar produto (soft delete)' })
  remove(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.productsService.remove(user.tenantId, id);
  }
}
