const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res, next) => {
  try {
    const goals = await prisma.goal.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(goals);
  } catch (err) { next(err); }
});

router.post('/', authenticate, [
  body('type').isIn(['WEIGHT', 'CALORIES', 'PROTEIN', 'WATER', 'CUSTOM']),
  body('targetValue').isFloat({ min: 0 }),
  body('unit').trim().isLength({ min: 1, max: 20 }),
  body('deadline').optional().isISO8601(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ error: 'Dados inválidos', details: errors.array() });

    const goal = await prisma.goal.create({
      data: {
        userId: req.user.id,
        type: req.body.type,
        targetValue: req.body.targetValue,
        unit: req.body.unit,
        deadline: req.body.deadline ? new Date(req.body.deadline) : null,
      },
    });
    res.status(201).json(goal);
  } catch (err) { next(err); }
});

router.patch('/:id', authenticate, [
  body('currentValue').isFloat({ min: 0 }),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ error: 'Dados inválidos', details: errors.array() });

    const goal = await prisma.goal.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!goal) return res.status(404).json({ error: 'Meta não encontrada.' });

    const updated = await prisma.goal.update({
      where: { id: req.params.id },
      data: {
        currentValue: req.body.currentValue,
        achieved: req.body.currentValue >= goal.targetValue,
      },
    });
    res.json(updated);
  } catch (err) { next(err); }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await prisma.goal.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: 'Meta removida.' });
  } catch (err) { next(err); }
});

module.exports = router;
