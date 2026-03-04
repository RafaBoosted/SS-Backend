// src/modules/cameras/cameras.controller.ts
import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CamerasService } from './cameras.service';
import { CreateCameraDto } from './dto/create-camera.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('cameras')
@ApiBearerAuth()
@Controller('cameras')
export class CamerasController {
  constructor(private readonly camerasService: CamerasService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.camerasService.findAll(user.tenantId);
  }

  @Get('motion-alerts')
  @ApiOperation({ summary: 'Alertas de movimento não reconhecidos' })
  getMotionAlerts(@CurrentUser() user: JwtPayload) {
    return this.camerasService.getMotionAlerts(user.tenantId);
  }

  @Get(':id/recordings')
  getRecordings(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.camerasService.getRecordings(user.tenantId, id);
  }

  @Post()
  @Roles('ADMIN', 'MANAGER')
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateCameraDto) {
    return this.camerasService.create(user.tenantId, dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'MANAGER')
  update(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() dto: Partial<CreateCameraDto>) {
    return this.camerasService.update(user.tenantId, id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.camerasService.remove(user.tenantId, id);
  }

  @Patch('motion-alerts/:alertId/ack')
  @ApiOperation({ summary: 'Reconhecer alerta de movimento' })
  acknowledgeAlert(@CurrentUser() user: JwtPayload, @Param('alertId') alertId: string) {
    return this.camerasService.acknowledgeAlert(user.tenantId, alertId);
  }
}
