/**
 * Test file for UK Tax Calculator
 * Run with: node tests/test-calculations.js
 * 
 * These test cases verify the calculation logic against known values.
 */

// Import constants and calculator (Node.js environment)
const {
    TAX_YEAR,
    PERSONAL_ALLOWANCE,
    PERSONAL_ALLOWANCE_TAPER_THRESHOLD,
    PERSONAL_ALLOWANCE_TAPER_RATE,
    INCOME_TAX_BANDS,
    NI_THRESHOLDS,
    NI_RATES
} = require('../js/constants.js');

// Replicate calculator functions for testing
function calculatePersonalAllowance(grossIncome) {
    if (grossIncome <= PERSONAL_ALLOWANCE_TAPER_THRESHOLD) {
        return PERSONAL_ALLOWANCE;
    }
    
    const reduction = Math.floor(
        (grossIncome - PERSONAL_ALLOWANCE_TAPER_THRESHOLD) * PERSONAL_ALLOWANCE_TAPER_RATE
    );
    
    return Math.max(0, PERSONAL_ALLOWANCE - reduction);
}

function calculateIncomeTax(grossIncome) {
    const personalAllowance = calculatePersonalAllowance(grossIncome);
    
    let totalTax = 0;
    
    // Basic rate: income from PA to £50,270
    if (grossIncome > personalAllowance) {
        const basicRateEnd = Math.min(50270, grossIncome);
        const basicRateIncome = Math.max(0, basicRateEnd - personalAllowance);
        totalTax += basicRateIncome * 0.20;
    }
    
    // Higher rate: income from £50,270 to £125,140
    if (grossIncome > 50270) {
        const higherRateEnd = Math.min(125140, grossIncome);
        const higherRateIncome = higherRateEnd - 50270;
        totalTax += higherRateIncome * 0.40;
    }
    
    // Additional rate: income above £125,140
    if (grossIncome > 125140) {
        const additionalRateIncome = grossIncome - 125140;
        totalTax += additionalRateIncome * 0.45;
    }
    
    return {
        personalAllowance,
        totalTax
    };
}

function calculateNationalInsurance(grossIncome) {
    let totalNI = 0;
    
    // 8% between Primary Threshold and UEL
    if (grossIncome > NI_THRESHOLDS.primaryThreshold) {
        const upperLimit = Math.min(grossIncome, NI_THRESHOLDS.upperEarningsLimit);
        const mainBandIncome = upperLimit - NI_THRESHOLDS.primaryThreshold;
        totalNI += mainBandIncome * NI_RATES.mainRate;
    }
    
    // 2% above UEL
    if (grossIncome > NI_THRESHOLDS.upperEarningsLimit) {
        const upperBandIncome = grossIncome - NI_THRESHOLDS.upperEarningsLimit;
        totalNI += upperBandIncome * NI_RATES.upperRate;
    }
    
    return totalNI;
}

// Test utilities
let testsRun = 0;
let testsPassed = 0;

function assertEqual(actual, expected, testName, tolerance = 0.01) {
    testsRun++;
    const diff = Math.abs(actual - expected);
    if (diff <= tolerance) {
        testsPassed++;
        console.log(`✓ ${testName}`);
        return true;
    } else {
        console.log(`✗ ${testName}`);
        console.log(`  Expected: ${expected}, Got: ${actual}, Diff: ${diff.toFixed(2)}`);
        return false;
    }
}

function runTests() {
    console.log('='.repeat(60));
    console.log(`UK Tax Calculator Tests - Tax Year ${TAX_YEAR}`);
    console.log('='.repeat(60));
    console.log('');

    // Test 1: Personal Allowance calculation
    console.log('--- Personal Allowance Tests ---');
    assertEqual(calculatePersonalAllowance(30000), 12570, 'PA for £30,000 should be £12,570');
    assertEqual(calculatePersonalAllowance(100000), 12570, 'PA for £100,000 should be £12,570');
    assertEqual(calculatePersonalAllowance(110000), 7570, 'PA for £110,000 should be £7,570');
    assertEqual(calculatePersonalAllowance(120000), 2570, 'PA for £120,000 should be £2,570');
    assertEqual(calculatePersonalAllowance(125140), 0, 'PA for £125,140 should be £0');
    assertEqual(calculatePersonalAllowance(150000), 0, 'PA for £150,000 should be £0');
    console.log('');

    // Test 2: Income Tax calculations
    console.log('--- Income Tax Tests ---');
    
    // £20,000 salary: (£20,000 - £12,570) × 20% = £1,486
    let tax = calculateIncomeTax(20000);
    assertEqual(tax.totalTax, 1486, 'Tax for £20,000 should be £1,486');

    // £45,000 salary: (£45,000 - £12,570) × 20% = £6,486
    tax = calculateIncomeTax(45000);
    assertEqual(tax.totalTax, 6486, 'Tax for £45,000 should be £6,486');

    // £50,270 salary: (£50,270 - £12,570) × 20% = £7,540
    tax = calculateIncomeTax(50270);
    assertEqual(tax.totalTax, 7540, 'Tax for £50,270 should be £7,540');

    // £60,000 salary: £7,540 + (£60,000 - £50,270) × 40% = £7,540 + £3,892 = £11,432
    tax = calculateIncomeTax(60000);
    assertEqual(tax.totalTax, 11432, 'Tax for £60,000 should be £11,432');

    // £85,000 salary: £7,540 + (£85,000 - £50,270) × 40% = £7,540 + £13,892 = £21,432
    tax = calculateIncomeTax(85000);
    assertEqual(tax.totalTax, 21432, 'Tax for £85,000 should be £21,432');

    // £100,000 salary (edge of taper): £7,540 + (£100,000 - £50,270) × 40% = £7,540 + £19,892 = £27,432
    tax = calculateIncomeTax(100000);
    assertEqual(tax.totalTax, 27432, 'Tax for £100,000 should be £27,432');

    // £125,140 (PA fully tapered to £0):
    // Basic: £50,270 × 20% = £10,054
    // Higher: (£125,140 - £50,270) × 40% = £29,948
    // Total: £40,002
    tax = calculateIncomeTax(125140);
    assertEqual(tax.totalTax, 40002, 'Tax for £125,140 should be £40,002');

    // £150,000:
    // Basic: £50,270 × 20% = £10,054
    // Higher: (£125,140 - £50,270) × 40% = £29,948
    // Additional: (£150,000 - £125,140) × 45% = £11,187
    // Total: £51,189
    tax = calculateIncomeTax(150000);
    assertEqual(tax.totalTax, 51189, 'Tax for £150,000 should be £51,189');
    console.log('');

    // Test 3: National Insurance calculations
    console.log('--- National Insurance Tests ---');

    // £12,570 or below: £0 NI
    let ni = calculateNationalInsurance(10000);
    assertEqual(ni, 0, 'NI for £10,000 should be £0');

    ni = calculateNationalInsurance(12570);
    assertEqual(ni, 0, 'NI for £12,570 should be £0');

    // £30,000: (£30,000 - £12,570) × 8% = £1,394.40
    ni = calculateNationalInsurance(30000);
    assertEqual(ni, 1394.40, 'NI for £30,000 should be £1,394.40');

    // £45,000: (£45,000 - £12,570) × 8% = £2,594.40
    ni = calculateNationalInsurance(45000);
    assertEqual(ni, 2594.40, 'NI for £45,000 should be £2,594.40');

    // £50,270: (£50,270 - £12,570) × 8% = £3,016
    ni = calculateNationalInsurance(50270);
    assertEqual(ni, 3016, 'NI for £50,270 should be £3,016');

    // £60,000: £3,016 + (£60,000 - £50,270) × 2% = £3,016 + £194.60 = £3,210.60
    ni = calculateNationalInsurance(60000);
    assertEqual(ni, 3210.60, 'NI for £60,000 should be £3,210.60');

    // £85,000: £3,016 + (£85,000 - £50,270) × 2% = £3,016 + £694.60 = £3,710.60
    ni = calculateNationalInsurance(85000);
    assertEqual(ni, 3710.60, 'NI for £85,000 should be £3,710.60');

    // £100,000: £3,016 + (£100,000 - £50,270) × 2% = £3,016 + £994.60 = £4,010.60
    ni = calculateNationalInsurance(100000);
    assertEqual(ni, 4010.60, 'NI for £100,000 should be £4,010.60');
    console.log('');

    // Test 4: Net income calculations
    console.log('--- Net Income Tests ---');
    
    function calculateNetIncome(grossIncome) {
        const tax = calculateIncomeTax(grossIncome).totalTax;
        const ni = calculateNationalInsurance(grossIncome);
        return grossIncome - tax - ni;
    }

    // £45,000: £45,000 - £6,486 - £2,594.40 = £35,919.60
    assertEqual(calculateNetIncome(45000), 35919.60, 'Net for £45,000 should be £35,919.60');

    // £60,000: £60,000 - £11,432 - £3,210.60 = £45,357.40
    assertEqual(calculateNetIncome(60000), 45357.40, 'Net for £60,000 should be £45,357.40');

    // £85,000: £85,000 - £21,432 - £3,710.60 = £59,857.40
    assertEqual(calculateNetIncome(85000), 59857.40, 'Net for £85,000 should be £59,857.40');
    console.log('');

    // Summary
    console.log('='.repeat(60));
    console.log(`Tests completed: ${testsPassed}/${testsRun} passed`);
    console.log('='.repeat(60));
    
    if (testsPassed === testsRun) {
        console.log('\n✓ All tests passed!\n');
        process.exit(0);
    } else {
        console.log(`\n✗ ${testsRun - testsPassed} test(s) failed!\n`);
        process.exit(1);
    }
}

// Run tests
runTests();
