/**
 * UK Tax Calculator for 2024/25 Tax Year
 * Calculates Income Tax and National Insurance contributions
 */

/**
 * Calculate adjusted personal allowance based on income
 * Personal allowance is reduced by £1 for every £2 earned over £100,000
 * 
 * @param {number} grossIncome - Total gross annual income
 * @returns {number} Adjusted personal allowance
 */
function calculatePersonalAllowance(grossIncome) {
    if (grossIncome <= PERSONAL_ALLOWANCE_TAPER_THRESHOLD) {
        return PERSONAL_ALLOWANCE;
    }
    
    const reduction = Math.floor(
        (grossIncome - PERSONAL_ALLOWANCE_TAPER_THRESHOLD) * PERSONAL_ALLOWANCE_TAPER_RATE
    );
    
    return Math.max(0, PERSONAL_ALLOWANCE - reduction);
}

/**
 * Calculate income tax breakdown by band
 * 
 * @param {number} grossIncome - Total gross annual income
 * @returns {Object} Breakdown of tax by band and total
 */
function calculateIncomeTax(grossIncome) {
    const personalAllowance = calculatePersonalAllowance(grossIncome);
    const taxableIncome = Math.max(0, grossIncome - personalAllowance);
    
    const breakdown = {
        personalAllowance: personalAllowance,
        taxableIncome: taxableIncome,
        bands: [],
        totalTax: 0
    };
    
    // Track remaining income to tax
    let remainingIncome = grossIncome;
    let incomeProcessed = 0;
    
    // Calculate tax for each band
    for (const band of INCOME_TAX_BANDS) {
        const bandMin = band.min;
        const bandMax = band.max;
        
        // Calculate income falling within this band
        let incomeInBand = 0;
        
        if (remainingIncome > 0 && incomeProcessed < grossIncome) {
            if (grossIncome > bandMin) {
                const effectiveMax = Math.min(bandMax, grossIncome);
                incomeInBand = Math.max(0, effectiveMax - Math.max(bandMin, incomeProcessed));
            }
        }
        
        // For personal allowance band, adjust based on actual allowance
        if (band.name === 'Personal Allowance') {
            incomeInBand = personalAllowance;
        } else if (band.name === 'Basic Rate') {
            // Basic rate starts after personal allowance
            const basicRateStart = personalAllowance;
            const basicRateEnd = Math.min(50270, grossIncome);
            incomeInBand = Math.max(0, basicRateEnd - Math.max(basicRateStart, 0));
            if (grossIncome <= personalAllowance) {
                incomeInBand = 0;
            }
        } else if (band.name === 'Higher Rate') {
            const higherRateStart = 50270;
            const higherRateEnd = Math.min(125140, grossIncome);
            incomeInBand = Math.max(0, higherRateEnd - higherRateStart);
        } else if (band.name === 'Additional Rate') {
            const additionalRateStart = 125140;
            incomeInBand = Math.max(0, grossIncome - additionalRateStart);
        }
        
        const taxInBand = incomeInBand * band.rate;
        
        breakdown.bands.push({
            name: band.name,
            rate: band.rate,
            ratePercent: (band.rate * 100).toFixed(0) + '%',
            incomeInBand: incomeInBand,
            taxAmount: taxInBand
        });
        
        breakdown.totalTax += taxInBand;
        incomeProcessed += incomeInBand;
    }
    
    return breakdown;
}

/**
 * Calculate National Insurance contributions
 * 
 * @param {number} grossIncome - Total gross annual income
 * @returns {Object} NI breakdown with bands and total
 */
function calculateNationalInsurance(grossIncome) {
    const breakdown = {
        bands: [],
        totalNI: 0
    };
    
    // Income below Primary Threshold - no NI
    const belowThreshold = Math.min(grossIncome, NI_THRESHOLDS.primaryThreshold);
    breakdown.bands.push({
        name: 'Below Primary Threshold',
        rate: 0,
        ratePercent: '0%',
        incomeInBand: belowThreshold,
        niAmount: 0
    });
    
    // Income between Primary Threshold and Upper Earnings Limit - 8%
    if (grossIncome > NI_THRESHOLDS.primaryThreshold) {
        const upperLimit = Math.min(grossIncome, NI_THRESHOLDS.upperEarningsLimit);
        const incomeInMainBand = upperLimit - NI_THRESHOLDS.primaryThreshold;
        const niMainBand = incomeInMainBand * NI_RATES.mainRate;
        
        breakdown.bands.push({
            name: 'Primary Threshold to UEL',
            rate: NI_RATES.mainRate,
            ratePercent: (NI_RATES.mainRate * 100).toFixed(0) + '%',
            incomeInBand: incomeInMainBand,
            niAmount: niMainBand,
            rangeDescription: `£${NI_THRESHOLDS.primaryThreshold.toLocaleString()} - £${NI_THRESHOLDS.upperEarningsLimit.toLocaleString()}`
        });
        
        breakdown.totalNI += niMainBand;
    }
    
    // Income above Upper Earnings Limit - 2%
    if (grossIncome > NI_THRESHOLDS.upperEarningsLimit) {
        const incomeAboveUEL = grossIncome - NI_THRESHOLDS.upperEarningsLimit;
        const niUpperBand = incomeAboveUEL * NI_RATES.upperRate;
        
        breakdown.bands.push({
            name: 'Above UEL',
            rate: NI_RATES.upperRate,
            ratePercent: (NI_RATES.upperRate * 100).toFixed(0) + '%',
            incomeInBand: incomeAboveUEL,
            niAmount: niUpperBand,
            rangeDescription: `Above £${NI_THRESHOLDS.upperEarningsLimit.toLocaleString()}`
        });
        
        breakdown.totalNI += niUpperBand;
    }
    
    return breakdown;
}

/**
 * Calculate complete tax summary
 * 
 * @param {number} salary - Annual gross salary
 * @param {number} bonus - Optional bonus amount (default 0)
 * @returns {Object} Complete tax calculation summary
 */
function calculateTaxSummary(salary, bonus = 0) {
    const grossIncome = salary + bonus;
    
    const incomeTax = calculateIncomeTax(grossIncome);
    const nationalInsurance = calculateNationalInsurance(grossIncome);
    
    const totalDeductions = incomeTax.totalTax + nationalInsurance.totalNI;
    const netIncome = grossIncome - totalDeductions;
    
    // Calculate effective and marginal rates
    const effectiveTaxRate = grossIncome > 0 
        ? (incomeTax.totalTax / grossIncome) * 100 
        : 0;
    
    const effectiveNIRate = grossIncome > 0 
        ? (nationalInsurance.totalNI / grossIncome) * 100 
        : 0;
    
    const effectiveTotalRate = grossIncome > 0 
        ? (totalDeductions / grossIncome) * 100 
        : 0;
    
    // Determine marginal rates based on income level
    let marginalTaxRate = 0;
    let marginalNIRate = 0;
    
    if (grossIncome > 125140) {
        marginalTaxRate = 45;
        marginalNIRate = 2;
    } else if (grossIncome > 100000 && grossIncome <= 125140) {
        // Special case: 60% effective marginal rate due to PA taper
        // (40% tax + 20% from losing £1 allowance per £2 earned)
        marginalTaxRate = 60; // Effective marginal rate in taper zone
        marginalNIRate = grossIncome > NI_THRESHOLDS.upperEarningsLimit ? 2 : 8;
    } else if (grossIncome > 50270) {
        marginalTaxRate = 40;
        marginalNIRate = 2;
    } else if (grossIncome > PERSONAL_ALLOWANCE) {
        marginalTaxRate = 20;
        marginalNIRate = 8;
    } else if (grossIncome > 0) {
        marginalTaxRate = 0;
        marginalNIRate = grossIncome > NI_THRESHOLDS.primaryThreshold ? 8 : 0;
    }
    
    const marginalTotalRate = marginalTaxRate + marginalNIRate;
    
    return {
        input: {
            salary: salary,
            bonus: bonus,
            grossIncome: grossIncome
        },
        incomeTax: incomeTax,
        nationalInsurance: nationalInsurance,
        summary: {
            grossIncome: grossIncome,
            totalIncomeTax: incomeTax.totalTax,
            totalNI: nationalInsurance.totalNI,
            totalDeductions: totalDeductions,
            netIncome: netIncome,
            monthlyNet: netIncome / 12,
            weeklyNet: netIncome / 52
        },
        rates: {
            effective: {
                taxRate: effectiveTaxRate,
                niRate: effectiveNIRate,
                totalRate: effectiveTotalRate
            },
            marginal: {
                taxRate: marginalTaxRate,
                niRate: marginalNIRate,
                totalRate: marginalTotalRate,
                inTaperZone: grossIncome > 100000 && grossIncome <= 125140
            }
        },
        taxYear: TAX_YEAR
    };
}

/**
 * Format currency for display
 * 
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    return '£' + amount.toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

/**
 * Format percentage for display
 * 
 * @param {number} rate - Rate to format
 * @returns {string} Formatted percentage string
 */
function formatPercentage(rate) {
    return rate.toFixed(2) + '%';
}
