/**
 * api.js — Handles all fetch calls for Time Machine CV
 * Fetches World Bank CPI inflation data and local professions.json
 */

const WORLD_BANK_API =
  'https://api.worldbank.org/v2/country/IND/indicator/FP.CPI.TOTL.ZG?date=1990:2023&format=json&per_page=100';

/**
 * Fallback CPI inflation data for India (annual % change)
 * Used if the World Bank API is unreachable
 * Source: World Bank Open Data (historical)
 */
const FALLBACK_CPI = {
  "1991": 13.87, "1992": 11.79, "1993": 6.33, "1994": 10.21,
  "1995": 10.22, "1996": 8.98, "1997": 7.16, "1998": 13.23,
  "1999": 4.67, "2000": 4.01, "2001": 3.68, "2002": 4.39,
  "2003": 3.81, "2004": 3.77, "2005": 4.25, "2006": 5.80,
  "2007": 6.37, "2008": 8.35, "2009": 10.88, "2010": 11.99,
  "2011": 8.86, "2012": 9.31, "2013": 10.91, "2014": 6.35,
  "2015": 4.91, "2016": 4.95, "2017": 3.33, "2018": 3.94,
  "2019": 3.73, "2020": 6.62, "2021": 5.13, "2022": 6.70,
  "2023": 5.65
};

/**
 * Fetches India's historical CPI inflation data from the World Bank API.
 * Returns a map of { year: inflationRate }
 * Falls back to hardcoded data on failure.
 */
export async function fetchInflationData() {
  try {
    const response = await fetch(WORLD_BANK_API);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // World Bank returns [metadata, dataArray]
    if (!data || !data[1] || !Array.isArray(data[1])) {
      throw new Error('Unexpected API response structure');
    }

    const inflationMap = {};
    data[1].forEach(entry => {
      if (entry.date && entry.value !== null && entry.value !== undefined) {
        inflationMap[entry.date] = entry.value;
      }
    });

    // Validate we got enough data points
    const yearCount = Object.keys(inflationMap).length;
    if (yearCount < 10) {
      throw new Error(`Only ${yearCount} data points received, using fallback`);
    }

    console.log(`✅ Loaded ${yearCount} years of CPI data from World Bank API`);
    return inflationMap;

  } catch (error) {
    console.warn('⚠️ World Bank API fetch failed, using fallback data:', error.message);
    return { ...FALLBACK_CPI };
  }
}

/**
 * Fetches the local professions mapping dataset
 */
export async function fetchProfessions() {
  try {
    const response = await fetch('data/professions.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const professions = await response.json();
    console.log(`✅ Loaded ${professions.length} profession mappings`);
    return professions;

  } catch (error) {
    console.error('❌ Failed to load professions.json:', error.message);
    throw error;
  }
}
