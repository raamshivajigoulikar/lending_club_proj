const themeToggle = document.getElementById('themeToggle');
const savePng = document.getElementById('savePng');
const body = document.body;
const navButtons = document.querySelectorAll('.nav-item');
const tabPanels = document.querySelectorAll('.tab-panel');
const startGoals = document.getElementById('startGoals');

function setActiveTab(tabName) {
  navButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tabName);
  });

  tabPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.tabPanel === tabName);
  });
}

function parseNumber(id) {
  const element = document.getElementById(id);
  if (!element) return 0;
  const value = Number(element.value);
  return Number.isFinite(value) ? value : 0;
}

function formatCurrency(value, decimals = 0) {
  if (!Number.isFinite(value)) return '—';
  return `₹${value.toLocaleString('en-IN', {maximumFractionDigits: decimals, minimumFractionDigits: decimals})}`;
}

function updateGoalsPanel() {
  const total = parseNumber('goalsCount');
  const completed = Math.min(parseNumber('goalsCompleted'), total);
  const contribution = parseNumber('monthlyGoalContribution');
  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  const status = completionRate >= 70 && contribution >= 10000
    ? 'On track'
    : completionRate >= 50
      ? 'Progressing'
      : 'Needs attention';

  document.getElementById('goalsCompletionRate').textContent = `${completionRate}%`;
  document.getElementById('goalsStatus').textContent = status;
  document.getElementById('goalsSummary').textContent = `${completed} of ${total} goals completed, ${formatCurrency(contribution)} monthly contribution.`;
}

function updateCalculatorsPanel() {
  const principal = parseNumber('emiPrincipal');
  const rate = parseNumber('emiRate') / 100;
  const tenureYears = parseNumber('emiTenure');
  const months = tenureYears * 12;
  const monthlyRate = rate / 12;
  let emi = 0;

  if (principal > 0 && monthlyRate > 0 && months > 0) {
    emi = principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
  } else if (principal > 0 && months > 0) {
    emi = principal / months;
  }

  const target = parseNumber('sipTarget');
  const horizon = parseNumber('sipYears');
  const sipRate = parseNumber('sipReturn') / 100;
  const sipMonths = horizon * 12;
  const sipMonthlyRate = sipRate / 12;
  let sip = 0;

  if (target > 0 && sipRate > 0 && sipMonths > 0) {
    sip = target * sipMonthlyRate / (Math.pow(1 + sipMonthlyRate, sipMonths) - 1);
  } else if (target > 0 && sipMonths > 0) {
    sip = target / sipMonths;
  }

  document.getElementById('emiResult').textContent = formatCurrency(Math.round(emi));
  document.getElementById('sipResult').textContent = formatCurrency(Math.round(sip));
}

function updateFirePanel() {
  const currentAge = parseNumber('fireCurrentAge');
  const targetAge = parseNumber('fireTargetAge');
  const years = Math.max(targetAge - currentAge, 0);
  const monthlyExpenses = parseNumber('fireMonthlyExpenses');
  const inflation = parseNumber('fireInflation') / 100;
  const annualReturn = parseNumber('fireAnnualReturn') / 100;
  const postReturn = parseNumber('firePostReturn') / 100;
  const currentSavings = parseNumber('fireCurrentSavings');

  const expensesAtRetirement = Math.round(monthlyExpenses * Math.pow(1 + inflation, years));
  const corpus = postReturn > 0 ? Math.round((expensesAtRetirement * 12) / postReturn) : 0;
  const months = years * 12;
  const currentSavingsGrown = Math.round(currentSavings * Math.pow(1 + annualReturn / 12, months));
  let monthlySip = 0;

  if (months > 0 && annualReturn > 0) {
    const monthlyReturn = annualReturn / 12;
    const futureValueCurrent = currentSavings * Math.pow(1 + monthlyReturn, months);
    const required = corpus - futureValueCurrent;
    if (required > 0) {
      monthlySip = required * monthlyReturn / (Math.pow(1 + monthlyReturn, months) - 1);
    }
  } else if (months > 0) {
    monthlySip = corpus > currentSavings ? (corpus - currentSavings) / months : 0;
  }

  const status = years >= 15 && monthlySip < 50000 ? 'On track for age ' + targetAge : 'Review retirement plan';

  document.getElementById('fireCorpus').textContent = formatCurrency(corpus);
  document.getElementById('fireStatus').textContent = status;
  document.getElementById('fireYears').textContent = `${years} yrs`;
  document.getElementById('fireSip').textContent = formatCurrency(Math.round(monthlySip));
  document.getElementById('fireExpensesRet').textContent = `${formatCurrency(expensesAtRetirement)}/mo`;
  document.getElementById('fireSavingsGrown').textContent = formatCurrency(currentSavingsGrown);
}

function updateInsurancePanel() {
  const currentLife = parseNumber('currentLifeCover');
  const recommendedLife = parseNumber('recommendedLifeCover');
  const currentHealth = parseNumber('currentHealthCover');
  const recommendedHealth = parseNumber('recommendedHealthCover');

  const lifePercent = recommendedLife ? Math.min(100, Math.round((currentLife / recommendedLife) * 100)) : 0;
  const healthPercent = recommendedHealth ? Math.min(100, Math.round((currentHealth / recommendedHealth) * 100)) : 0;
  const score = Math.round((lifePercent + healthPercent) / 2);
  const status = score >= 80 ? 'Strong coverage' : score >= 50 ? 'Moderate coverage' : 'Coverage gap';

  const lifeGap = Math.max(0, recommendedLife - currentLife);
  const healthGap = Math.max(0, recommendedHealth - currentHealth);

  document.getElementById('insuranceScore').textContent = `${score}%`;
  document.getElementById('insuranceStatus').textContent = status;
  document.getElementById('lifeGap').textContent = formatCurrency(lifeGap);
  document.getElementById('healthGap').textContent = formatCurrency(healthGap);
}

function updateEmergencyPanel() {
  const monthlyExpenses = parseNumber('emergencyExpenses');
  const savings = parseNumber('emergencySavings');
  const targetMonths = parseNumber('emergencyTargetMonths');

  const recommendedFund = Math.round(monthlyExpenses * targetMonths);
  const monthsCovered = monthlyExpenses ? Number((savings / monthlyExpenses).toFixed(1)) : 0;
  const gap = Math.max(0, recommendedFund - savings);
  const status = monthsCovered >= targetMonths ? 'Healthy' : monthsCovered >= 3 ? 'Needs more savings' : 'At risk';

  document.getElementById('emergencyMonthsCovered').textContent = `${monthsCovered} months`;
  document.getElementById('emergencyStatus').textContent = status;
  document.getElementById('emergencyTargetAmount').textContent = formatCurrency(recommendedFund);
  document.getElementById('emergencyGap').textContent = formatCurrency(gap);
}

function updateAllPanels() {
  updateGoalsPanel();
  updateCalculatorsPanel();
  updateFirePanel();
  updateInsurancePanel();
  updateEmergencyPanel();
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveTab(button.dataset.tab);
  });
});

startGoals?.addEventListener('click', () => {
  setActiveTab(startGoals.dataset.tab);
});

const inputSelectors = [
  '#goalsCount',
  '#goalsCompleted',
  '#monthlyGoalContribution',
  '#emiPrincipal',
  '#emiRate',
  '#emiTenure',
  '#sipTarget',
  '#sipYears',
  '#sipReturn',
  '#fireCurrentAge',
  '#fireTargetAge',
  '#fireMonthlyExpenses',
  '#fireInflation',
  '#fireAnnualReturn',
  '#firePostReturn',
  '#fireCurrentSavings',
  '#currentLifeCover',
  '#recommendedLifeCover',
  '#currentHealthCover',
  '#recommendedHealthCover',
  '#emergencyExpenses',
  '#emergencySavings',
  '#emergencyTargetMonths'
];

inputSelectors.forEach((selector) => {
  const element = document.querySelector(selector);
  if (element) {
    element.addEventListener('input', updateAllPanels);
  }
});

themeToggle.addEventListener('click', () => {
  body.classList.toggle('light-theme');
  themeToggle.textContent = body.classList.contains('light-theme') ? '🌙' : '☀️';
});

savePng.addEventListener('click', () => {
  alert('Save as PNG is a UI placeholder in this replica.');
});

updateAllPanels();
