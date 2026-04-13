module.exports = function calculateProgress(steps) {

  if (!steps.length) return 0;

  const completed = steps.filter(
    (s) => s.completed
  ).length;

  return Math.round(
    (completed / steps.length) * 100
  );
};