// src/modules/ai/ai.service.ts
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.openai = new OpenAI({ apiKey: this.configService.get('OPENAI_API_KEY') });
  }

  getSuggestions(tenantId: string) {
    return this.prisma.aiSuggestion.findMany({
      where: { tenantId, isDismissed: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  async generateSuggestions(tenantId: string) {
    const [products, lowStock, monthlySales] = await Promise.all([
      this.prisma.product.findMany({ where: { tenantId, isActive: true } }),
      this.prisma.product.findMany({ where: { tenantId, isActive: true } }),
      this.prisma.sale.aggregate({
        where: { tenantId },
        _sum: { total: true },
        _count: true,
      }),
    ]);

    const lowStockFiltered = lowStock.filter((p) => p.stock <= p.minStock);

    const prompt = `Você é um consultor de negócios para pequenos comércios no Brasil.
Analise os dados e gere 3 sugestões práticas para aumentar faturamento:

- Total de produtos: ${products.length}
- Produtos com estoque baixo: ${lowStockFiltered.map((p) => p.name).join(', ') || 'Nenhum'}
- Total de vendas registradas: ${monthlySales._count}
- Receita total: R$ ${Number(monthlySales._sum.total || 0).toFixed(2)}

Retorne APENAS um JSON válido com a seguinte estrutura:
{"suggestions": [{"type": "combo|promotion|pricing|restock", "title": "...", "description": "...", "expectedImpact": "..."}]}`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        max_tokens: 1000,
      });

      const parsed = JSON.parse(response.choices[0].message.content || '{}');
      const suggestions = parsed.suggestions || [];

      const created = [];
      for (const s of suggestions) {
        const item = await this.prisma.aiSuggestion.create({
          data: {
            tenantId,
            type: s.type,
            title: s.title,
            description: s.description,
            expectedImpact: s.expectedImpact,
          },
        });
        created.push(item);
      }
      return created;
    } catch (e) {
      throw new InternalServerErrorException('Erro ao gerar sugestões de IA: ' + e.message);
    }
  }

  async applyOrDismiss(tenantId: string, id: string, action: 'apply' | 'dismiss') {
    return this.prisma.aiSuggestion.update({
      where: { id },
      data: action === 'apply' ? { isApplied: true } : { isDismissed: true },
    });
  }

  async chat(tenantId: string, message: string) {
    const [stats, products] = await Promise.all([
      this.prisma.sale.aggregate({
        where: { tenantId },
        _sum: { total: true },
        _count: true,
      }),
      this.prisma.product.count({ where: { tenantId, isActive: true } }),
    ]);

    const systemPrompt = `Você é um assistente de gestão para pequenos comércios brasileiros.
Dados do negócio:
- Vendas totais: ${stats._count}
- Receita total: R$ ${Number(stats._sum.total || 0).toFixed(2)}
- Produtos cadastrados: ${products}

Responda de forma clara e objetiva em português brasileiro.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
        max_tokens: 800,
      });

      return { response: response.choices[0].message.content };
    } catch (e) {
      throw new InternalServerErrorException('Erro no assistente IA: ' + e.message);
    }
  }
}
