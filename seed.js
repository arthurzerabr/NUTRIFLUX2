const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Usuário demo
  const passwordHash = await bcrypt.hash('nutriflux123', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@nutriflux.com.br' },
    update: {},
    create: {
      email: 'demo@nutriflux.com.br',
      name: 'João Demo',
      passwordHash,
      plan: 'PRO',
      profile: {
        create: {
          weightKg: 78.0,
          heightCm: 178.0,
          gender: 'MALE',
          activityLevel: 'ACTIVE',
          goal: 'GAIN_MUSCLE',
          dailyCalorieTarget: 2800,
          dailyProteinTarget: 180,
          dailyCarbTarget: 310,
          dailyFatTarget: 80,
          restrictions: ['lactose'],
          preferences: ['frango', 'ovo', 'arroz integral'],
        },
      },
    },
  });

  console.log(`✅ Usuário demo criado: ${user.email}`);
  console.log(`   Senha: nutriflux123`);

  // Meta de exemplo
  await prisma.goal.upsert({
    where: { id: 'seed-goal-weight' },
    update: {},
    create: {
      id: 'seed-goal-weight',
      userId: user.id,
      type: 'WEIGHT',
      targetValue: 85,
      currentValue: 78,
      unit: 'kg',
      deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('✅ Seed concluído!');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
