/**
 * UI Controller for UK Tax Calculator
 * Handles user interactions and displays calculation results
 */

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const salaryInput = document.getElementById('salary');
    const bonusInput = document.getElementById('bonus');
    const calculateBtn = document.getElementById('calculateBtn');
    const resultsSection = document.getElementById('results');

    // Summary displays
    const grossIncomeDisplay = document.getElementById('grossIncomeDisplay');
    const totalDeductionsDisplay = document.getElementById('totalDeductionsDisplay');
    const netIncomeDisplay = document.getElementById('netIncomeDisplay');
    const monthlyNetDisplay = document.getElementById('monthlyNetDisplay');
    const weeklyNetDisplay = document.getElementById('weeklyNetDisplay');

    // Rate displays
    const marginalTaxRate = document.getElementById('marginalTaxRate');
    const marginalNIRate = document.getElementById('marginalNIRate');
    const marginalTotalRate = document.getElementById('marginalTotalRate');
    const effectiveTaxRate = document.getElementById('effectiveTaxRate');
    const effectiveNIRate = document.getElementById('effectiveNIRate');
    const effectiveTotalRate = document.getElementById('effectiveTotalRate');
    const taperWarning = document.getElementById('taperWarning');

    // Breakdown displays
    const personalAllowanceDisplay = document.getElementById('personalAllowanceDisplay');
    const taxableIncomeDisplay = document.getElementById('taxableIncomeDisplay');
    const incomeTaxBreakdown = document.getElementById('incomeTaxBreakdown');
    const totalIncomeTaxDisplay = document.getElementById('totalIncomeTaxDisplay');
    const niBreakdown = document.getElementById('niBreakdown');
    const totalNIDisplay = document.getElementById('totalNIDisplay');

    /**
     * Parse input value, returning 0 for empty or invalid input
     */
    function parseInputValue(input) {
        const value = parseFloat(input.value);
        return isNaN(value) || value < 0 ? 0 : value;
    }

    /**
     * Update all displays with calculation results
     */
    function updateDisplays(results) {
        // Summary section
        grossIncomeDisplay.textContent = formatCurrency(results.summary.grossIncome);
        totalDeductionsDisplay.textContent = formatCurrency(results.summary.totalDeductions);
        netIncomeDisplay.textContent = formatCurrency(results.summary.netIncome);
        monthlyNetDisplay.textContent = 'Monthly: ' + formatCurrency(results.summary.monthlyNet);
        weeklyNetDisplay.textContent = 'Weekly: ' + formatCurrency(results.summary.weeklyNet);

        // Rate displays
        marginalTaxRate.textContent = formatPercentage(results.rates.marginal.taxRate);
        marginalNIRate.textContent = formatPercentage(results.rates.marginal.niRate);
        marginalTotalRate.textContent = formatPercentage(results.rates.marginal.totalRate);
        effectiveTaxRate.textContent = formatPercentage(results.rates.effective.taxRate);
        effectiveNIRate.textContent = formatPercentage(results.rates.effective.niRate);
        effectiveTotalRate.textContent = formatPercentage(results.rates.effective.totalRate);

        // Taper zone warning
        if (results.rates.marginal.inTaperZone) {
            taperWarning.classList.remove('hidden');
        } else {
            taperWarning.classList.add('hidden');
        }

        // Personal allowance and taxable income
        personalAllowanceDisplay.textContent = formatCurrency(results.incomeTax.personalAllowance);
        taxableIncomeDisplay.textContent = formatCurrency(results.incomeTax.taxableIncome);

        // Income tax breakdown table
        updateIncomeTaxBreakdown(results.incomeTax.bands);
        totalIncomeTaxDisplay.textContent = formatCurrency(results.incomeTax.totalTax);

        // NI breakdown table
        updateNIBreakdown(results.nationalInsurance.bands);
        totalNIDisplay.textContent = formatCurrency(results.nationalInsurance.totalNI);

        // Show results section
        resultsSection.classList.remove('hidden');

        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /**
     * Update income tax breakdown table
     */
    function updateIncomeTaxBreakdown(bands) {
        incomeTaxBreakdown.innerHTML = '';

        bands.forEach(band => {
            const row = document.createElement('tr');
            
            // Determine band range description
            let bandRange = band.name;
            if (band.name === 'Personal Allowance') {
                bandRange = 'Personal Allowance (£0 - £12,570)';
            } else if (band.name === 'Basic Rate') {
                bandRange = 'Basic Rate (£12,571 - £50,270)';
            } else if (band.name === 'Higher Rate') {
                bandRange = 'Higher Rate (£50,271 - £125,140)';
            } else if (band.name === 'Additional Rate') {
                bandRange = 'Additional Rate (over £125,140)';
            }

            row.innerHTML = `
                <td>${bandRange}</td>
                <td>${band.ratePercent}</td>
                <td>${formatCurrency(band.incomeInBand)}</td>
                <td>${formatCurrency(band.taxAmount)}</td>
            `;

            // Add styling for bands with actual tax
            if (band.taxAmount > 0) {
                row.style.fontWeight = '500';
            }

            incomeTaxBreakdown.appendChild(row);
        });
    }

    /**
     * Update National Insurance breakdown table
     */
    function updateNIBreakdown(bands) {
        niBreakdown.innerHTML = '';

        bands.forEach(band => {
            const row = document.createElement('tr');

            // Determine band range description
            let bandRange = band.name;
            if (band.name === 'Below Primary Threshold') {
                bandRange = 'Below Threshold (£0 - £12,570)';
            } else if (band.name === 'Primary Threshold to UEL') {
                bandRange = 'Main Rate (£12,571 - £50,270)';
            } else if (band.name === 'Above UEL') {
                bandRange = 'Upper Rate (over £50,270)';
            }

            row.innerHTML = `
                <td>${bandRange}</td>
                <td>${band.ratePercent}</td>
                <td>${formatCurrency(band.incomeInBand)}</td>
                <td>${formatCurrency(band.niAmount)}</td>
            `;

            // Add styling for bands with actual NI
            if (band.niAmount > 0) {
                row.style.fontWeight = '500';
            }

            niBreakdown.appendChild(row);
        });
    }

    /**
     * Handle calculation
     */
    function handleCalculation() {
        const salary = parseInputValue(salaryInput);
        const bonus = parseInputValue(bonusInput);

        if (salary === 0 && bonus === 0) {
            alert('Please enter your salary or bonus amount.');
            salaryInput.focus();
            return;
        }

        try {
            const results = calculateTaxSummary(salary, bonus);
            updateDisplays(results);
        } catch (error) {
            console.error('Calculation error:', error);
            alert('An error occurred while calculating. Please try again.');
        }
    }

    /**
     * Handle Enter key press in input fields
     */
    function handleKeyPress(event) {
        if (event.key === 'Enter') {
            handleCalculation();
        }
    }

    // Event listeners
    calculateBtn.addEventListener('click', handleCalculation);
    salaryInput.addEventListener('keypress', handleKeyPress);
    bonusInput.addEventListener('keypress', handleKeyPress);

    // Auto-format input on blur (optional nice-to-have)
    salaryInput.addEventListener('blur', function() {
        if (this.value !== '' && !isNaN(this.value)) {
            this.value = Math.round(parseFloat(this.value));
        }
    });

    bonusInput.addEventListener('blur', function() {
        if (this.value !== '' && !isNaN(this.value)) {
            this.value = Math.round(parseFloat(this.value));
        }
    });

    // Focus on salary input on page load
    salaryInput.focus();
});
