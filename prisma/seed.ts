// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Cria tenant de demonstração
  const tenant = await prisma.tenant.upsert({
    where: { cnpj: '00.000.000/0001-00' },
    update: {},
    create: {
      name: 'Loja Demonstração',
      cnpj: '00.000.000/0001-00',
      email: 'demo@gestorpro.com.br',
      phone: '(11) 99999-9999',
    },
  });

  console.log(`✅ Tenant criado: ${tenant.name}`);

  // Cria usuário admin
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'admin@gestorpro.com.br' } },
    update: {},
    create: {
      tenantId: tenant.id,
      username: 'admin',
      email: 'admin@gestorpro.com.br',
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log(`✅ Usuário admin criado: ${admin.email}`);

  // Cria funcionário de demonstração
  const employee = await prisma.employee.upsert({
    where: { id: 'seed-employee-1' },
    update: {},
    create: {
      id: 'seed-employee-1',
      tenantId: tenant.id,
      name: 'João Operador',
      email: 'joao@loja.com',
      role: 'Operador de Caixa',
      salary: 1800.00,
      hireDate: new Date('2024-01-15'),
    },
  });

  console.log(`✅ Funcionário criado: ${employee.name}`);

  // Cria produtos de demonstração
  const categories = ['Bebidas', 'Alimentos', 'Limpeza', 'Higiene'];
  const products = [
    { name: 'Coca-Cola 2L', barcode: '7891000315507', category: 'Bebidas', costPrice: 7.5, salePrice: 12.0, stock: 50 },
    { name: 'Arroz Tio João 5kg', barcode: '7896006713143', category: 'Alimentos', costPrice: 18.0, salePrice: 28.9, stock: 30 },
    { name: 'Detergente Ypê 500ml', barcode: '7896098900028', category: 'Limpeza', costPrice: 2.5, salePrice: 4.5, stock: 40 },
    { name: 'Shampoo Seda 325ml', barcode: '7891150043588', category: 'Higiene', costPrice: 8.0, salePrice: 14.9, stock: 25 },
    { name: 'Feijão Carioca 1kg', barcode: '7896006840015', category: 'Alimentos', costPrice: 5.5, salePrice: 9.9, stock: 3, minStock: 10 },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: { tenantId: tenant.id, ...p, minStock: p.minStock ?? 5 },
    });
  }

  console.log(`✅ ${products.length} produtos criados`);
  console.log('\n🎉 Seed concluído!');
  console.log('─────────────────────────────────');
  console.log(`Login: admin@gestorpro.com.br`);
  console.log(`Senha: admin123`);
  console.log('─────────────────────────────────');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
