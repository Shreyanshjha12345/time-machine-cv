/**
 * app.js — Main application logic for Time Machine CV
 * DOM manipulation, event listeners, animations, theme switching
 */

import { fetchInflationData, fetchProfessions } from './api.js';
import {
  calculatePastSalary,
  formatIndianCurrency,
  getCumulativeMultiplier,
  getPurchasingPowerContext
} from './calculations.js';

// ──────────────────── State ────────────────────
let inflationData = null;
let professions = null;
let selectedProfession = null;
let currentTheme = 'theme-modern';
let slotAnimationId = null;

// ──────────────────── DOM References ────────────────────
const $ = (id) => document.getElementById(id);

const elements = {
  loadingOverlay: $('loading-overlay'),
  professionSelect: $('profession-select'),
  salaryInput: $('salary-input'),
  yearSlider: $('year-slider'),
  yearDisplay: $('year-display'),
  cvCard: $('cv-card'),
  cvYear: $('cv-year'),
  cvEra: $('cv-era'),
  cvJobTitle: $('cv-job-title'),
  cvJobEmoji: $('cv-job-emoji'),
  cvJobLabel: $('cv-job-label'),
  cvSalary: $('cv-salary'),
  cvSalarySubtext: $('cv-salary-subtext'),
  cvPurchasingPower: $('cv-purchasing-power'),
  cvCulture: $('cv-culture'),
  cvCultureLabel: $('cv-culture-label'),
  staticOverlay: $('static-overlay'),
  win95TitleText: $('win95-title-text'),
  gradientInteractive: $('gradient-interactive')
};


// ──────────────────── Theme Logic ────────────────────
function getThemeForYear(year) {
  if (year >= 2015) return 'theme-modern';
  if (year >= 2005) return 'theme-early-tech';
  return 'theme-retro';
}

function getEraName(year) {
  if (year >= 2020) return 'The AI & Startup Boom';
  if (year >= 2015) return 'The Digital India Era';
  if (year >= 2010) return 'The Smartphone Revolution';
  if (year >= 2005) return 'The IT Boom & BPO Era';
  if (year >= 2000) return 'Y2K & Dial-Up Days';
  return 'The Pre-Internet Era';
}

function switchTheme(newTheme) {
  if (newTheme === currentTheme) return;
  currentTheme = newTheme;
  document.body.className = newTheme;
  toggleGradientInteractivity(newTheme === 'theme-modern');
}


// ──────────────────── Job Title Interpolation ────────────────────
function getDisplayTitle(profession, year) {
  if (year >= 2015) return profession.modern;
  if (year >= 2005) return `${profession.modern}  →  ${profession.past}`;
  return profession.past;
}

function getDisplayEmoji(profession, year) {
  if (year >= 2015) return profession.emoji;
  if (year >= 2005) return `${profession.emoji}→${profession.pastEmoji}`;
  return profession.pastEmoji;
}

function getJobLabel(year) {
  if (year >= 2015) return 'DESIGNATION';
  if (year >= 2005) return 'JOB TITLE (TRANSITIONING)';
  return 'POSITION HELD';
}

function getCultureLabel(year) {
  if (year >= 2015) return '🖥️  Office Culture';
  if (year >= 2005) return '🔄  Culture in Transition';
  return '🏢  Office Culture';
}

function getDisplayCulture(profession, year) {
  if (year >= 2015) return profession.modernCulture;
  if (year >= 2005) return `${profession.pastCulture}  ⟶  ${profession.modernCulture}`;
  return profession.pastCulture;
}


// ──────────────────── Slot Machine Animation ────────────────────
function animateSlotMachine(element, finalText, duration = 600) {
  // Cancel any running animation
  if (slotAnimationId) {
    cancelAnimationFrame(slotAnimationId);
    slotAnimationId = null;
  }

  const startTime = performance.now();
  element.classList.add('slot-rolling');

  function tick(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = elapsed / duration;

    if (progress >= 1) {
      element.textContent = finalText;
      element.classList.remove('slot-rolling');
      slotAnimationId = null;
      return;
    }

    // Generate random Indian-formatted currency string
    // Slow down the randomization as we approach the end
    const jitterScale = 1 - Math.pow(progress, 2);
    const baseValue = parseInt(finalText.replace(/[^0-9]/g, '')) || 500000;
    const randomOffset = (Math.random() - 0.5) * baseValue * jitterScale * 2;
    const randomValue = Math.max(10000, Math.round(baseValue + randomOffset));

    const randomFormatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(randomValue);

    element.textContent = randomFormatted;
    slotAnimationId = requestAnimationFrame(tick);
  }

  slotAnimationId = requestAnimationFrame(tick);
}


// ──────────────────── Flicker Effect ────────────────────
let flickerTimeout = null;

function triggerFlicker() {
  // Add flicker to CV card
  elements.cvCard.classList.remove('flicker');
  // Force reflow to restart animation
  void elements.cvCard.offsetWidth;
  elements.cvCard.classList.add('flicker');

  // Activate static overlay
  elements.staticOverlay.classList.add('active');

  // Clean up
  if (flickerTimeout) clearTimeout(flickerTimeout);
  flickerTimeout = setTimeout(() => {
    elements.cvCard.classList.remove('flicker');
    elements.staticOverlay.classList.remove('active');
  }, 500);
}


// ──────────────────── Interactive Gradient (Modern Theme) ────────────────────
let gradientCurX = 0;
let gradientCurY = 0;
let gradientTgX = 0;
let gradientTgY = 0;
let gradientRafId = null;
let gradientActive = false;

/**
 * Lerp animation loop — smoothly chases the mouse position.
 * Matches the React component: curX += (tgX - curX) / 20
 */
function gradientAnimationLoop() {
  if (!gradientActive) return;

  gradientCurX += (gradientTgX - gradientCurX) / 20;
  gradientCurY += (gradientTgY - gradientCurY) / 20;

  if (elements.gradientInteractive) {
    elements.gradientInteractive.style.transform =
      `translate(${Math.round(gradientCurX)}px, ${Math.round(gradientCurY)}px)`;
  }

  gradientRafId = requestAnimationFrame(gradientAnimationLoop);
}

/**
 * Mousemove handler — updates the target position for the lerp.
 */
function handleGradientMouseMove(event) {
  if (!elements.gradientInteractive) return;
  const rect = elements.gradientInteractive.getBoundingClientRect();
  gradientTgX = event.clientX - rect.left;
  gradientTgY = event.clientY - rect.top;
}

/**
 * Enable / disable the interactive gradient based on current theme.
 * Completely stops the rAF loop when not in modern theme.
 */
function toggleGradientInteractivity(enable) {
  if (enable && !gradientActive) {
    gradientActive = true;
    document.addEventListener('mousemove', handleGradientMouseMove);
    gradientRafId = requestAnimationFrame(gradientAnimationLoop);
  } else if (!enable && gradientActive) {
    gradientActive = false;
    document.removeEventListener('mousemove', handleGradientMouseMove);
    if (gradientRafId) {
      cancelAnimationFrame(gradientRafId);
      gradientRafId = null;
    }
  }
}


// ──────────────────── Main Update Function ────────────────────
function updateCV() {
  if (!inflationData || !selectedProfession) return;

  const year = parseInt(elements.yearSlider.value);
  const salary = parseFloat(elements.salaryInput.value) || 0;

  // Update theme
  const newTheme = getThemeForYear(year);
  switchTheme(newTheme);

  // Update year display (in controls)
  elements.yearDisplay.textContent = year;

  // Update CV Card header
  elements.cvYear.textContent = year;
  elements.cvEra.textContent = getEraName(year);

  // Update Win95 title bar text
  if (elements.win95TitleText) {
    elements.win95TitleText.textContent = `curriculum_vitae_${year}.doc`;
  }

  // Update job title
  elements.cvJobTitle.textContent = getDisplayTitle(selectedProfession, year);
  elements.cvJobEmoji.textContent = getDisplayEmoji(selectedProfession, year);
  elements.cvJobLabel.textContent = getJobLabel(year);

  // Calculate and display salary
  if (salary > 0) {
    const pastSalary = calculatePastSalary(salary, year, inflationData);
    const formattedSalary = formatIndianCurrency(pastSalary);

    // Animate the salary with slot machine effect
    animateSlotMachine(elements.cvSalary, formattedSalary, 500);

    // Salary subtext
    if (year < 2023) {
      const multiplier = getCumulativeMultiplier(year, inflationData);
      elements.cvSalarySubtext.textContent =
        `Adjusted for ${multiplier.toFixed(1)}× cumulative inflation (${year}→2023)`;
    } else {
      elements.cvSalarySubtext.textContent = 'Current salary (no adjustment needed)';
    }

    // Purchasing power context
    elements.cvPurchasingPower.textContent =
      getPurchasingPowerContext(pastSalary, year);
  } else {
    elements.cvSalary.textContent = '₹ —';
    elements.cvSalarySubtext.textContent = 'Enter your salary above to see the magic';
    elements.cvPurchasingPower.textContent = 'Waiting for salary input...';
  }

  // Update culture
  elements.cvCultureLabel.textContent = getCultureLabel(year);
  elements.cvCulture.textContent = getDisplayCulture(selectedProfession, year);
}


// ──────────────────── Populate Dropdown ────────────────────
function populateProfessions() {
  professions.forEach((prof, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = `${prof.emoji}  ${prof.modern}`;
    elements.professionSelect.appendChild(option);
  });
  selectedProfession = professions[0];
}


// ──────────────────── Event Listeners ────────────────────
function setupEventListeners() {
  // Year slider
  let lastTheme = 'theme-modern';
  elements.yearSlider.addEventListener('input', () => {
    const year = parseInt(elements.yearSlider.value);
    const newTheme = getThemeForYear(year);

    // Trigger flicker on theme boundary crossings or periodically
    if (newTheme !== lastTheme) {
      triggerFlicker();
      lastTheme = newTheme;
    }

    updateCV();
  });

  // Profession dropdown
  elements.professionSelect.addEventListener('change', () => {
    const index = parseInt(elements.professionSelect.value);
    selectedProfession = professions[index];
    triggerFlicker();
    updateCV();
  });

  // Salary input
  let salaryDebounce = null;
  elements.salaryInput.addEventListener('input', () => {
    clearTimeout(salaryDebounce);
    salaryDebounce = setTimeout(() => {
      updateCV();
    }, 150);
  });

  // Enter key on salary to trigger flicker for fun
  elements.salaryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      triggerFlicker();
      updateCV();
    }
  });
}


// ──────────────────── Initialization ────────────────────
async function init() {
  try {
    // Fetch data in parallel
    const [inflationResult, professionsResult] = await Promise.all([
      fetchInflationData(),
      fetchProfessions()
    ]);

    inflationData = inflationResult;
    professions = professionsResult;

    // Set up UI
    populateProfessions();
    setupEventListeners();

    // Set default salary
    elements.salaryInput.value = 1500000;

    // Initial render
    updateCV();

    // Start interactive gradient (modern is the default theme)
    toggleGradientInteractivity(true);

    // Hide loading screen
    elements.loadingOverlay.classList.add('hidden');

    console.log('🚀 Time Machine CV initialized successfully');

  } catch (error) {
    console.error('❌ Initialization failed:', error);
    elements.loadingOverlay.innerHTML = `
      <div style="text-align: center; color: #ff4444; font-family: Inter, sans-serif; padding: 24px;">
        <p style="font-size: 1.2rem; margin-bottom: 12px;">⚠️ Failed to load data</p>
        <p style="font-size: 0.85rem; color: #888;">${error.message}</p>
        <button onclick="location.reload()"
          style="margin-top: 20px; padding: 10px 24px; background: #4f6df5;
                 color: white; border: none; border-radius: 8px; cursor: pointer;
                 font-size: 0.9rem;">
          Retry
        </button>
      </div>
    `;
  }
}

// Launch
init();
