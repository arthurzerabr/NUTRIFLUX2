const router = require('express').Router();
const { body, query, validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { authenticate } = require('../middleware/auth');

// ─── POST /api/meals ──────────────────────────────────────
router.post('/', authenticate, [
  body('name').trim().isLength({ min: 1, max: 200 }),
  body('mealType').isIn(['BREAKFAST','MORNING_SNACK','LUNCH','AFTERNOON_SNACK','DINNER','EVENING_SNACK']),
  body('calories').isInt({ min: 0, max: 99999 }),
  body('proteinG').optional().isFloat({ min: 0 }),
  body('carbsG').optional().isFloat({ min: 0 }),
  body('fatG').optional().isFloat({ min: 0 }),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'Dados inválidos', details: errors.array() });
    }

    const meal = await prisma.mealLog.create({
      data: {
        userId: req.user.id,
        ...req.body,
        date: req.body.date ? new Date(req.body.date) : new Date(),
      },
    });

    res.status(201).json(meal);
  } catch (err) { next(err); }
});

// ─── GET /api/meals?date=YYYY-MM-DD ──────────────────────
router.get('/', authenticate, [
  query('date').optional().isISO8601(),
], async (req, res, next) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end = new Date(date); end.setHours(23, 59, 59, 999);

    const meals = await prisma.mealLog.findMany({
      where: { userId: req.user.id, date: { gte: start, lte: end } },
      orderBy: { date: 'asc' },
    });

    // Totais do dia
    const totals = meals.reduce((acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + (m.proteinG || 0),
      carbsG: acc.carbsG + (m.carbsG || 0),
      fatG: acc.fatG + (m.fatG || 0),
    }), { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });

    res.json({ meals, totals, date: start });
  } catch (err) { next(err); }
});

// ─── DELETE /api/meals/:id ────────────────────────────────
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await prisma.mealLog.deleteMany({
      where: { id: req.params.id, userId: req.user.id },
    });
    res.json({ message: 'Refeição removida.' });
  } catch (err) { next(err); }
});

// ─── GET /api/meals/summary?days=7 ───────────────────────
router.get('/summary', authenticate, async (req, res, next) => {
  try {
    const days = Math.min(parseInt(req.query.days) || 7, 30);
    const since = new Date();
    since.setDate(since.getDate() - days);

    const meals = await prisma.mealLog.findMany({
      where: { userId: req.user.id, date: { gte: since } },
      orderBy: { date: 'asc' },
    });

    // Agrupa por dia
    const byDay = {};
    meals.forEach(m => {
      const day = m.date.toISOString().split('T')[0];
      if (!byDay[day]) byDay[day] = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, count: 0 };
      byDay[day].calories += m.calories;
      byDay[day].proteinG += m.proteinG || 0;
      byDay[day].carbsG += m.carbsG || 0;
      byDay[day].fatG += m.fatG || 0;
      byDay[day].count++;
    });

    res.json({ days: byDay, period: days });
  } catch (err) { next(err); }
});

module.exports = router;
