// src/modules/cameras/cameras.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCameraDto } from './dto/create-camera.dto';

@Injectable()
export class CamerasService {
  constructor(private prisma: PrismaService) {}

  findAll(tenantId: string) {
    return this.prisma.camera.findMany({ where: { tenantId } });
  }

  create(tenantId: string, dto: CreateCameraDto) {
    return this.prisma.camera.create({ data: { ...dto, tenantId } });
  }

  async update(tenantId: string, id: string, dto: Partial<CreateCameraDto>) {
    const cam = await this.prisma.camera.findFirst({ where: { id, tenantId } });
    if (!cam) throw new NotFoundException('Câmera não encontrada');
    return this.prisma.camera.update({ where: { id }, data: dto });
  }

  async remove(tenantId: string, id: string) {
    const cam = await this.prisma.camera.findFirst({ where: { id, tenantId } });
    if (!cam) throw new NotFoundException('Câmera não encontrada');
    return this.prisma.camera.delete({ where: { id } });
  }

  getRecordings(tenantId: string, cameraId: string) {
    return this.prisma.cameraRecording.findMany({
      where: { cameraId, camera: { tenantId } },
      orderBy: { startTime: 'desc' },
    });
  }

  getMotionAlerts(tenantId: string) {
    return this.prisma.motionAlert.findMany({
      where: { isAcknowledged: false, camera: { tenantId } },
      include: { camera: { select: { id: true, name: true, location: true } } },
      orderBy: { timestamp: 'desc' },
    });
  }

  async acknowledgeAlert(tenantId: string, alertId: string) {
    return this.prisma.motionAlert.update({
      where: { id: alertId },
      data: { isAcknowledged: true },
    });
  }
}
