/**
 * calculations.js — Inflation math & purchasing power context
 */

/**
 * Calculates the "past equivalent salary" by deflating the current salary
 * using compound CPI inflation rates from the target year to 2023.
 *
 * Logic: pastSalary = currentSalary / ∏(1 + rate_y/100) for y = targetYear+1 to 2023
 *
 * @param {number} currentSalary - Current annual salary in 2023 INR
 * @param {number} targetYear - The year to calculate the equivalent for (1995–2023)
 * @param {Object} inflationData - Map of { "year": inflationRate }
 * @returns {number} The inflation-adjusted past salary
 */
export function calculatePastSalary(currentSalary, targetYear, inflationData) {
  if (targetYear >= 2023) return currentSalary;

  let cumulativeMultiplier = 1;

  for (let year = targetYear + 1; year <= 2023; year++) {
    const rate = inflationData[year.toString()];
    if (rate !== null && rate !== undefined && !isNaN(rate)) {
      cumulativeMultiplier *= (1 + rate / 100);
    }
  }

  if (cumulativeMultiplier <= 0) return currentSalary;

  return Math.round(currentSalary / cumulativeMultiplier);
}

/**
 * Formats a number in Indian currency notation (₹ with lakhs/crores grouping)
 * e.g., 1500000 → "₹15,00,000"
 *
 * @param {number} amount
 * @returns {string} Formatted currency string
 */
export function formatIndianCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(Math.round(amount));
}

/**
 * Returns the cumulative inflation multiplier from targetYear to 2023
 * Useful for showing "X times inflation" context
 */
export function getCumulativeMultiplier(targetYear, inflationData) {
  if (targetYear >= 2023) return 1;

  let multiplier = 1;
  for (let year = targetYear + 1; year <= 2023; year++) {
    const rate = inflationData[year.toString()];
    if (rate !== null && rate !== undefined && !isNaN(rate)) {
      multiplier *= (1 + rate / 100);
    }
  }
  return multiplier;
}

/**
 * Generates a fun, era-appropriate purchasing power context string
 *
 * @param {number} adjustedSalary - The inflation-adjusted annual salary
 * @param {number} year - The target year
 * @returns {string} A contextual comparison string
 */
export function getPurchasingPowerContext(adjustedSalary, year) {
  const monthly = Math.round(adjustedSalary / 12);

  if (year <= 2000) {
    // Retro era: 1995–2000
    const goldPerTola = 4400 + (year - 1995) * 200;
    const maruti800Price = 185000 + (year - 1995) * 8000;
    const movieTicket = 15 + (year - 1995) * 3;
    const monthlyRentMumbai = 1500 + (year - 1995) * 300;

    const tolas = Math.floor(adjustedSalary / goldPerTola);
    const movies = Math.floor(monthly / movieTicket);
    const rentMonths = Math.floor(adjustedSalary / monthlyRentMumbai);

    const contexts = [
      `🪙 Could buy ~${tolas} tolas of gold (₹${goldPerTola.toLocaleString('en-IN')}/tola)`,
      `🚗 Equivalent to ${(adjustedSalary / maruti800Price).toFixed(1)} Maruti 800s`,
      `🎬 That's ${movies.toLocaleString('en-IN')} Bollywood movie tickets per month`,
      `🏠 Covers ~${rentMonths} months of Mumbai rent (₹${monthlyRentMumbai.toLocaleString('en-IN')}/mo)`
    ];
    return contexts[Math.floor((year * 7) % contexts.length)];

  } else if (year <= 2007) {
    // Early tech era: 2001–2007
    const petrolPrice = 28 + (year - 2000) * 4;
    const nokiaPrice = 3500 + (year - 2000) * 800;
    const thaliPrice = 25 + (year - 2000) * 5;
    const stdCallPerMin = 2 + (year - 2000) * 0.5;

    const litres = Math.floor(monthly / petrolPrice);
    const phones = Math.floor(adjustedSalary / nokiaPrice);
    const thalis = Math.floor(monthly / thaliPrice);

    const contexts = [
      `⛽ Monthly salary = ${litres.toLocaleString('en-IN')} litres of petrol (₹${petrolPrice}/L)`,
      `📱 Could buy ${phones} Nokia phones per year`,
      `🍛 That's ${thalis.toLocaleString('en-IN')} thali meals per month`,
      `📞 ${Math.floor(monthly / stdCallPerMin).toLocaleString('en-IN')} minutes of STD calls`
    ];
    return contexts[Math.floor((year * 13) % contexts.length)];

  } else if (year <= 2014) {
    // Transition era: 2008–2014
    const petrolPrice = 45 + (year - 2008) * 6;
    const smartphonePrice = 8000 + (year - 2008) * 3000;
    const dominos = 99 + (year - 2008) * 20;

    const litres = Math.floor(monthly / petrolPrice);
    const phones = Math.floor(adjustedSalary / smartphonePrice);
    const pizzas = Math.floor(monthly / dominos);

    const contexts = [
      `⛽ Monthly salary = ${litres.toLocaleString('en-IN')} litres of petrol`,
      `📱 Could buy ${phones} smartphones per year`,
      `🍕 That's ${pizzas} Domino's pizzas per month`
    ];
    return contexts[Math.floor((year * 11) % contexts.length)];

  } else {
    // Modern era: 2015–2023
    const iphonePrice = 50000 + (year - 2015) * 7000;
    const netflixMonthly = 199 + (year - 2015) * 20;
    const swiggyOrder = 200 + (year - 2015) * 30;
    const avocadoToast = 250 + (year - 2015) * 40;

    const iphones = Math.floor(adjustedSalary / iphonePrice);
    const netflixYears = Math.floor(adjustedSalary / (netflixMonthly * 12));
    const swiggyOrders = Math.floor(monthly / swiggyOrder);

    const contexts = [
      `📱 Could buy ${iphones} iPhones per year`,
      `🎬 ${netflixYears} years of Netflix subscription`,
      `🛵 ${swiggyOrders.toLocaleString('en-IN')} Swiggy orders per month`
    ];
    return contexts[Math.floor((year * 17) % contexts.length)];
  }
}
