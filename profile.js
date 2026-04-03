const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const prisma = require('../config/prisma');
const { authenticate } = require('../middleware/auth');

// ─── GET /api/profile ─────────────────────────────────────
router.get('/', authenticate, async (req, res, next) => {
  try {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: req.user.id },
    });
    res.json(profile);
  } catch (err) { next(err); }
});

// ─── PUT /api/profile ─────────────────────────────────────
router.put('/', authenticate, [
  body('weightKg').optional().isFloat({ min: 20, max: 500 }),
  body('heightCm').optional().isFloat({ min: 50, max: 300 }),
  body('goal').optional().isIn(['LOSE_WEIGHT', 'MAINTAIN', 'GAIN_MUSCLE', 'IMPROVE_HEALTH']),
  body('activityLevel').optional().isIn(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE']),
  body('gender').optional().isIn(['MALE', 'FEMALE', 'OTHER']),
  body('dailyCalorieTarget').optional().isInt({ min: 500, max: 10000 }),
  body('dailyProteinTarget').optional().isInt({ min: 0, max: 1000 }),
  body('restrictions').optional().isArray(),
  body('allergies').optional().isArray(),
  body('preferences').optional().isArray(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'Dados inválidos', details: errors.array() });
    }

    const {
      weightKg, heightCm, gender, birthDate,
      activityLevel, goal,
      dailyCalorieTarget, dailyProteinTarget, dailyCarbTarget, dailyFatTarget,
      restrictions, allergies, preferences,
    } = req.body;

    // Calcula metas automáticas se tiver dados suficientes
    let autoCalories = dailyCalorieTarget;
    if (weightKg && heightCm && !dailyCalorieTarget) {
      // Fórmula Mifflin-St Jeor simplificada
      const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 30;
      const activityMultipliers = {
        SEDENTARY: 1.2, LIGHT: 1.375, MODERATE: 1.55, ACTIVE: 1.725, VERY_ACTIVE: 1.9
      };
      const multiplier = activityMultipliers[activityLevel] || 1.55;
      const tdee = Math.round(bmr * multiplier);
      const goalAdjust = { LOSE_WEIGHT: -500, MAINTAIN: 0, GAIN_MUSCLE: +300, IMPROVE_HEALTH: 0 };
      autoCalories = tdee + (goalAdjust[goal] || 0);
    }

    const profile = await prisma.userProfile.update({
      where: { userId: req.user.id },
      data: {
        ...(weightKg !== undefined && { weightKg }),
        ...(heightCm !== undefined && { heightCm }),
        ...(gender && { gender }),
        ...(birthDate && { birthDate: new Date(birthDate) }),
        ...(activityLevel && { activityLevel }),
        ...(goal && { goal }),
        ...(autoCalories && { dailyCalorieTarget: autoCalories }),
        ...(dailyProteinTarget !== undefined && { dailyProteinTarget }),
        ...(dailyCarbTarget !== undefined && { dailyCarbTarget }),
        ...(dailyFatTarget !== undefined && { dailyFatTarget }),
        ...(restrictions && { restrictions }),
        ...(allergies && { allergies }),
        ...(preferences && { preferences }),
      },
    });

    res.json({ message: 'Perfil atualizado!', profile });
  } catch (err) { next(err); }
});

// ─── GET /api/profile/macros ──────────────────────────────
// Calcula macros recomendados com base no perfil
router.get('/macros', authenticate, async (req, res, next) => {
  try {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!profile?.dailyCalorieTarget) {
      return res.status(400).json({
        error: 'Complete seu perfil primeiro para calcular os macros.',
      });
    }

    const calories = profile.dailyCalorieTarget;
    const goalRatios = {
      GAIN_MUSCLE: { protein: 0.30, carbs: 0.45, fat: 0.25 },
      LOSE_WEIGHT: { protein: 0.35, carbs: 0.35, fat: 0.30 },
      MAINTAIN:    { protein: 0.25, carbs: 0.50, fat: 0.25 },
      IMPROVE_HEALTH: { protein: 0.25, carbs: 0.45, fat: 0.30 },
    };

    const ratios = goalRatios[profile.goal] || goalRatios.MAINTAIN;

    res.json({
      calories,
      macros: {
        proteinG: Math.round((calories * ratios.protein) / 4),
        carbsG: Math.round((calories * ratios.carbs) / 4),
        fatG: Math.round((calories * ratios.fat) / 9),
      },
      ratios,
      goal: profile.goal,
    });
  } catch (err) { next(err); }
});

module.exports = router;
