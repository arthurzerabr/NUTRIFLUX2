const router = require('express').Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const prisma = require('../config/prisma');
const { authenticate } = require('../middleware/auth');

const PLANS = {
  PRO:    { priceId: process.env.STRIPE_PRICE_PRO_MONTHLY,    plan: 'PRO' },
  FAMILY: { priceId: process.env.STRIPE_PRICE_FAMILY_MONTHLY, plan: 'FAMILY' },
};

// ─── POST /api/stripe/create-checkout ────────────────────
router.post('/create-checkout', authenticate, async (req, res, next) => {
  try {
    const { planKey } = req.body; // 'PRO' ou 'FAMILY'
    const planConfig = PLANS[planKey];
    if (!planConfig) {
      return res.status(400).json({ error: 'Plano inválido. Use PRO ou FAMILY.' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    // Cria ou reutiliza customer do Stripe
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user.id },
      });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: planConfig.priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/dashboard?success=true&plan=${planKey}`,
      cancel_url: `${process.env.FRONTEND_URL}/planos?canceled=true`,
      subscription_data: {
        metadata: { userId: user.id, plan: planConfig.plan },
      },
      locale: 'pt-BR',
    });

    res.json({ url: session.url });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/stripe/portal ──────────────────────────────
// Portal do cliente para gerenciar/cancelar assinatura
router.post('/portal', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user.stripeCustomerId) {
      return res.status(400).json({ error: 'Nenhuma assinatura ativa encontrada.' });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL}/dashboard`,
    });

    res.json({ url: session.url });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/stripe/subscription ────────────────────────
router.get('/subscription', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { plan: true, planExpiresAt: true, stripeSubscriptionId: true, stripeCustomerId: true },
    });

    if (!user.stripeSubscriptionId) {
      return res.json({ plan: user.plan, status: 'free', subscription: null });
    }

    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);

    res.json({
      plan: user.plan,
      status: subscription.status,
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/stripe/webhook ─────────────────────────────
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.subscription_data?.metadata?.userId;
        const plan = session.subscription_data?.metadata?.plan || 'PRO';

        if (userId) {
          await prisma.user.update({
            where: { id: userId },
            data: {
              plan,
              stripeSubscriptionId: session.subscription,
            },
          });
          console.log(`✅ Plano ${plan} ativado para usuário ${userId}`);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
        const userId = subscription.metadata?.userId;

        if (userId) {
          await prisma.user.update({
            where: { id: userId },
            data: {
              planExpiresAt: new Date(subscription.current_period_end * 1000),
            },
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        console.warn(`⚠️ Pagamento falhou para subscription ${invoice.subscription}`);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const userId = subscription.metadata?.userId;

        if (userId) {
          await prisma.user.update({
            where: { id: userId },
            data: {
              plan: 'FREE',
              stripeSubscriptionId: null,
              planExpiresAt: null,
            },
          });
          console.log(`❌ Assinatura cancelada para usuário ${userId}`);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const userId = subscription.metadata?.userId;

        if (userId && subscription.status === 'active') {
          await prisma.user.update({
            where: { id: userId },
            data: {
              planExpiresAt: new Date(subscription.current_period_end * 1000),
            },
          });
        }
        break;
      }

      default:
        console.log(`Evento não tratado: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook processing error:', err);
    res.status(500).json({ error: 'Erro ao processar webhook' });
  }
});

module.exports = router;
