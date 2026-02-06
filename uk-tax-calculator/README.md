# UK Income Tax Calculator 2024/25

A web-based calculator for UK Income Tax and National Insurance contributions for the 2024/25 tax year (6 April 2024 to 5 April 2025).

## Features

- **Income Tax Calculation**: Full breakdown by tax band (Personal Allowance, Basic Rate, Higher Rate, Additional Rate)
- **National Insurance**: Class 1 Employee contributions with 8%/2% rates
- **Personal Allowance Taper**: Automatic calculation of reduced personal allowance for incomes over £100,000
- **Rate Display**: Both marginal and effective tax rates shown
- **Clear Breakdown**: Detailed tables showing exactly how tax is calculated
- **Mobile Responsive**: Works on desktop and mobile devices

## Tax Rates (England, Wales & Northern Ireland)

### Income Tax 2024/25

| Band | Taxable Income | Rate |
|------|---------------|------|
| Personal Allowance | £0 - £12,570 | 0% |
| Basic Rate | £12,571 - £50,270 | 20% |
| Higher Rate | £50,271 - £125,140 | 40% |
| Additional Rate | Over £125,140 | 45% |

**Note**: Personal Allowance is reduced by £1 for every £2 of income above £100,000, creating an effective 60% marginal rate in this zone.

### National Insurance 2024/25 (Employee Class 1)

| Earnings Band | Rate |
|--------------|------|
| Below £12,570 | 0% |
| £12,571 - £50,270 | 8% |
| Above £50,270 | 2% |

## Usage

1. Open `index.html` in a web browser
2. Enter your annual gross salary
3. Optionally enter any annual bonus
4. Click "Calculate Tax"
5. View the complete breakdown

## Project Structure

```
uk-tax-calculator/
├── index.html          # Main HTML page
├── css/
│   └── styles.css      # Styling
├── js/
│   ├── constants.js    # Tax rates and thresholds
│   ├── calculator.js   # Calculation logic
│   └── ui.js           # UI controller
├── tests/
│   └── test-calculations.js  # Verification tests
└── README.md
```

## Example Calculations

### Example 1: £45,000 Salary
- **Gross Income**: £45,000
- **Personal Allowance**: £12,570
- **Taxable Income**: £32,430
- **Income Tax**: £6,486 (£32,430 × 20%)
- **National Insurance**: £2,594.40 ((£45,000 - £12,570) × 8%)
- **Net Take-Home**: £35,919.60

### Example 2: £85,000 Salary
- **Gross Income**: £85,000
- **Personal Allowance**: £12,570
- **Basic Rate Tax**: £7,540 ((£50,270 - £12,570) × 20%)
- **Higher Rate Tax**: £13,892 ((£85,000 - £50,270) × 40%)
- **Total Income Tax**: £21,432
- **NI (Main Rate)**: £3,016 ((£50,270 - £12,570) × 8%)
- **NI (Upper Rate)**: £694.60 ((£85,000 - £50,270) × 2%)
- **Total NI**: £3,710.60
- **Net Take-Home**: £59,857.40

### Example 3: £125,000 Salary (PA Taper Zone)
- **Gross Income**: £125,000
- **Personal Allowance**: £140 (reduced from £12,570)
- **Effective Marginal Rate**: 60% + 2% NI = 62%
- **Net Take-Home**: ~£76,000

## Verification

You can verify calculations using:
- [HMRC Income Tax Estimator](https://www.gov.uk/estimate-income-tax)
- [HMRC National Insurance Rates](https://www.gov.uk/national-insurance-rates-letters)

## Disclaimer

This calculator provides estimates based on 2024/25 tax rates for England, Wales, and Northern Ireland. Scotland has different income tax bands. Results are for guidance only and may not reflect your actual tax liability. Consult a qualified tax professional for personal tax advice.

## License

MIT License - Feel free to use and modify.
