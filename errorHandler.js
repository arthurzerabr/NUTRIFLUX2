function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message);
  if (process.env.NODE_ENV === 'development') console.error(err.stack);

  // Erros do Prisma
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Registro duplicado. Este dado já existe.' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Registro não encontrado.' });
  }

  // Erros do Stripe
  if (err.type === 'StripeCardError') {
    return res.status(402).json({ error: err.message });
  }
  if (err.type?.startsWith('Stripe')) {
    return res.status(400).json({ error: 'Erro no processamento do pagamento.' });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: status === 500 ? 'Erro interno do servidor.' : err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

module.exports = { errorHandler };
