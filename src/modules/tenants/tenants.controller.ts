// src/modules/tenants/tenants.controller.ts
import { Controller, Get, Patch, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('tenants')
@ApiBearerAuth()
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Dados da empresa do usuário autenticado' })
  getMyTenant(@CurrentUser() user: JwtPayload) {
    return this.tenantsService.findOne(user.tenantId);
  }

  @Patch('me')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Atualizar dados da empresa' })
  updateMyTenant(@CurrentUser() user: JwtPayload, @Body() data: any) {
    return this.tenantsService.update(user.tenantId, data);
  }
}
