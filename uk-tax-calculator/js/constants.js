/**
 * UK Tax Constants for 2024/25 Tax Year (England, Wales, Northern Ireland)
 * Tax year: 6 April 2024 to 5 April 2025
 * 
 * Note: Scotland has different income tax bands - this calculator uses England rates.
 */

const TAX_YEAR = '2024/25';

/**
 * Personal Allowance
 * Standard personal allowance is £12,570
 * Reduced by £1 for every £2 of income above £100,000
 * Fully tapered to £0 when income reaches £125,140
 */
const PERSONAL_ALLOWANCE = 12570;
const PERSONAL_ALLOWANCE_TAPER_THRESHOLD = 100000;
const PERSONAL_ALLOWANCE_TAPER_RATE = 0.5; // £1 reduction per £2 over threshold

/**
 * Income Tax Bands (England, Wales, Northern Ireland)
 * These thresholds are for taxable income (after personal allowance)
 */
const INCOME_TAX_BANDS = [
    {
        name: 'Personal Allowance',
        rate: 0,
        min: 0,
        max: PERSONAL_ALLOWANCE,
        description: 'Tax-free allowance'
    },
    {
        name: 'Basic Rate',
        rate: 0.20,
        min: PERSONAL_ALLOWANCE,
        max: 50270,
        description: '20% tax on income between £12,571 and £50,270'
    },
    {
        name: 'Higher Rate',
        rate: 0.40,
        min: 50270,
        max: 125140,
        description: '40% tax on income between £50,271 and £125,140'
    },
    {
        name: 'Additional Rate',
        rate: 0.45,
        min: 125140,
        max: Infinity,
        description: '45% tax on income over £125,140'
    }
];

/**
 * National Insurance Contributions (Class 1 - Employee)
 * Rates effective from 6 April 2024
 * 
 * Primary Threshold: £12,570/year (£242/week)
 * Upper Earnings Limit (UEL): £50,270/year (£967/week)
 * 
 * Note: NI was reduced from 10% to 8% from 6 April 2024
 */
const NI_THRESHOLDS = {
    primaryThreshold: 12570,    // Below this, no NI payable
    upperEarningsLimit: 50270   // Above this, reduced rate applies
};

const NI_RATES = {
    mainRate: 0.08,     // 8% on earnings between Primary Threshold and UEL
    upperRate: 0.02     // 2% on earnings above UEL
};

/**
 * Student Loan Repayment Thresholds (for reference/future extension)
 * Not implemented in basic calculator but included for completeness
 */
const STUDENT_LOAN_THRESHOLDS = {
    plan1: 24990,   // 9% on income above threshold
    plan2: 27295,   // 9% on income above threshold
    plan4: 31395,   // 9% on income above threshold (Scotland)
    plan5: 25000,   // 9% on income above threshold
    postgrad: 21000 // 6% on income above threshold
};

// Export for use in calculator module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        TAX_YEAR,
        PERSONAL_ALLOWANCE,
        PERSONAL_ALLOWANCE_TAPER_THRESHOLD,
        PERSONAL_ALLOWANCE_TAPER_RATE,
        INCOME_TAX_BANDS,
        NI_THRESHOLDS,
        NI_RATES,
        STUDENT_LOAN_THRESHOLDS
    };
}
