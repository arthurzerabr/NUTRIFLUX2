const router = require('express').Router();
const Anthropic = require('@anthropic-ai/sdk');
const { body, param, validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { authenticate, aiRateLimit } = require('../middleware/auth');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── SYSTEM PROMPT ────────────────────────────────────────
function buildSystemPrompt(user, profile) {
  const restrictions = profile?.restrictions?.join(', ') || 'nenhuma';
  const allergies = profile?.allergies?.join(', ') || 'nenhuma';

  const goalMap = {
    LOSE_WEIGHT: 'Emagrecimento',
    MAINTAIN: 'Manutenção do peso',
    GAIN_MUSCLE: 'Hipertrofia muscular',
    IMPROVE_HEALTH: 'Melhora da saúde geral',
  };

  const activityMap = {
    SEDENTARY: 'Sedentário',
    LIGHT: 'Levemente ativo',
    MODERATE: 'Moderadamente ativo',
    ACTIVE: 'Ativo',
    VERY_ACTIVE: 'Muito ativo',
  };

  return `Você é NutriFlux IA, consultora nutricional clínica especializada da plataforma NutriFlux.

PERFIL DO USUÁRIO:
- Nome: ${user.name}
- Plano: ${user.plan}
${profile?.weightKg ? `- Peso: ${profile.weightKg}kg` : ''}
${profile?.heightCm ? `- Altura: ${profile.heightCm}cm` : ''}
${profile?.goal ? `- Objetivo: ${goalMap[profile.goal] || profile.goal}` : ''}
${profile?.activityLevel ? `- Nível de atividade: ${activityMap[profile.activityLevel] || profile.activityLevel}` : ''}
${profile?.dailyCalorieTarget ? `- Meta calórica: ${profile.dailyCalorieTarget} kcal/dia` : ''}
${profile?.dailyProteinTarget ? `- Meta de proteína: ${profile.dailyProteinTarget}g/dia` : ''}
- Restrições alimentares: ${restrictions}
- Alergias: ${allergies}

SUAS COMPETÊNCIAS:
- Elaborar planos alimentares personalizados com macros detalhados
- Calcular necessidades calóricas e distribuição de macronutrientes
- Sugerir receitas práticas respeitando restrições e preferências
- Orientar sobre nutrição esportiva e suplementação
- Interpretar exames laboratoriais e sugerir ajustes dietéticos
- Educar sobre nutrição funcional e hábitos saudáveis
- Adaptar planos para diferentes orçamentos e culturas alimentares

DIRETRIZES:
- Sempre personalize para o perfil acima
- Use dados concretos: calorias, gramas de proteína/carb/gordura
- Seja empática, motivadora e acessível
- Sugira sempre alternativas quando houver restrições
- Alerte sobre situações que exijam acompanhamento médico presencial
- Respostas em português brasileiro, claras e objetivas
- Quando listar alimentos, inclua estimativa de macros
- Não substitua diagnóstico médico ou acompanhamento profissional presencial`;
}

// ─── POST /api/ai/chat ────────────────────────────────────
router.post('/chat', authenticate, aiRateLimit, [
  body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Mensagem inválida'),
  body('conversationId').optional().isUUID(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'Dados inválidos', details: errors.array() });
    }

    const { message, conversationId } = req.body;
    const userId = req.user.id;

    // Busca perfil do usuário
    const profile = await prisma.userProfile.findUnique({ where: { userId } });

    // Busca ou cria conversa
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
        include: { messages: { orderBy: { createdAt: 'asc' }, take: 20 } },
      });
      if (!conversation) {
        return res.status(404).json({ error: 'Conversa não encontrada.' });
      }
    } else {
      // Gera título automático baseado na primeira mensagem
      const title = message.length > 50 ? message.substring(0, 50) + '...' : message;
      conversation = await prisma.conversation.create({
        data: { userId, title, messages: { create: [] } },
        include: { messages: true },
      });
    }

    // Salva a mensagem do usuário
    await prisma.message.create({
      data: { conversationId: conversation.id, role: 'user', content: message },
    });

    // Monta histórico para a API
    const history = conversation.messages.map(m => ({
      role: m.role,
      content: m.content,
    }));
    history.push({ role: 'user', content: message });

    // Chama a API da Anthropic
    const aiResponse = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      system: buildSystemPrompt(req.user, profile),
      messages: history,
    });

    const aiContent = aiResponse.content[0]?.text || 'Desculpe, não consegui processar sua consulta.';
    const tokens = aiResponse.usage?.input_tokens + aiResponse.usage?.output_tokens;

    // Salva resposta da IA
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'assistant',
        content: aiContent,
        tokens,
      },
    });

    res.json({
      conversationId: conversation.id,
      message: aiContent,
      usage: { ...req.aiUsage, tokens },
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/ai/conversations ────────────────────────────
router.get('/conversations', authenticate, async (req, res, next) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      select: {
        id: true, title: true, updatedAt: true,
        _count: { select: { messages: true } },
      },
    });
    res.json(conversations);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/ai/conversations/:id ───────────────────────
router.get('/conversations/:id', authenticate, [
  param('id').isUUID(),
], async (req, res, next) => {
  try {
    const conversation = await prisma.conversation.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!conversation) {
      return res.status(404).json({ error: 'Conversa não encontrada.' });
    }
    res.json(conversation);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/ai/conversations/:id ────────────────────
router.delete('/conversations/:id', authenticate, async (req, res, next) => {
  try {
    await prisma.conversation.deleteMany({
      where: { id: req.params.id, userId: req.user.id },
    });
    res.json({ message: 'Conversa deletada.' });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/ai/usage ────────────────────────────────────
router.get('/usage', authenticate, async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const limit = req.user.plan === 'FREE'
      ? parseInt(process.env.AI_RATE_LIMIT_FREE) || 5
      : parseInt(process.env.AI_RATE_LIMIT_PRO) || 200;

    const used = await prisma.message.count({
      where: {
        role: 'user',
        createdAt: { gte: today },
        conversation: { userId: req.user.id },
      },
    });

    res.json({ used, limit, remaining: Math.max(0, limit - used), plan: req.user.plan });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
