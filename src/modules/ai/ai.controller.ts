// src/modules/ai/ai.controller.ts
import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { ChatMessageDto } from './dto/chat-message.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('suggestions')
  @ApiOperation({ summary: 'Listar sugestões de IA' })
  getSuggestions(@CurrentUser() user: JwtPayload) {
    return this.aiService.getSuggestions(user.tenantId);
  }

  @Post('suggestions/generate')
  @ApiOperation({ summary: 'Gerar novas sugestões com IA' })
  generateSuggestions(@CurrentUser() user: JwtPayload) {
    return this.aiService.generateSuggestions(user.tenantId);
  }

  @Patch('suggestions/:id/apply')
  @ApiOperation({ summary: 'Marcar sugestão como aplicada' })
  apply(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.aiService.applyOrDismiss(user.tenantId, id, 'apply');
  }

  @Patch('suggestions/:id/dismiss')
  @ApiOperation({ summary: 'Descartar sugestão' })
  dismiss(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.aiService.applyOrDismiss(user.tenantId, id, 'dismiss');
  }

  @Post('chat')
  @ApiOperation({ summary: 'Chat com o assistente IA' })
  chat(@CurrentUser() user: JwtPayload, @Body() dto: ChatMessageDto) {
    return this.aiService.chat(user.tenantId, dto.message);
  }
}
