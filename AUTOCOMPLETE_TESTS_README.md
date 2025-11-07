# Autocomplete Search Tests for https://allindustrial.com

This directory contains a comprehensive suite of automated Playwright tests for validating the autocomplete search functionality on the All Industrial website.

## Test Overview

### Test Cases Generated

| Test File | Test Case ID | Description | Priority | Test Data |
|-----------|--------------|-------------|----------|-----------|
| `tc-auto-complete-01-search-suggestions-display.spec.ts` | TC_Auto_Complete_01 | Search Suggestions Display | High | "Radius" |
| `tc-auto-complete-02-search-suggestions-timing.spec.ts` | TC_Auto_Complete_02 | Search Suggestions Timing | High | "Radius" |
| `tc-auto-complete-03-hover-behavior-suggestions.spec.ts` | TC_Auto_Complete_03 | Hover Behavior on Suggestions | High | "Radius" |
| `tc-auto-complete-04-click-behavior-suggestions.spec.ts` | TC_Auto_Complete_04 | Click Behavior on Suggestions | High | "Radius" |
| `tc-auto-complete-05-hover-behavior-facets.spec.ts` | TC_Auto_Complete_05 | Hover Behavior on Facets | High | "Radius" |
| `tc-auto-complete-06-click-behavior-facets.spec.ts` | TC_Auto_Complete_06 | Click Behavior on Facets | High | "Radius" |
| `tc-auto-complete-07-click-behavior-products.spec.ts` | TC_Auto_Complete_07 | Click Behavior on Products | High | "Radius" |
| `tc-auto-complete-08-search-by-sku.spec.ts` | TC_Auto_Complete_08 | Search by SKU | High | "45070638" |
| `tc-auto-complete-09-search-by-product-description.spec.ts` | TC_Auto_Complete_09 | Search by Product Description | High | "Pferd 33700108" |

### Test Coverage

- **Display and Timing**: Verification of autocomplete appearance and response times
- **Interactive Behaviors**: Hover and click functionality on suggestions, facets, and products
- **Search Accuracy**: Validation of search results for different query types (SKU, description)
- **Navigation**: Verification of proper page transitions and URL structures
- **Performance**: Response time validation and smooth user experience
- **Error Handling**: Graceful handling of edge cases and error conditions

## Setup and Configuration

### Prerequisites

1. Node.js (v14 or later)
2. Playwright Test Framework
3. TypeScript support

### Installation

If not already set up, install dependencies:

```bash
npm install
npx playwright install
```

### Configuration

The tests use:
- **Base URL**: https://allindustrial.com
- **Locators**: Defined in `/config-locator/autocomplete-locators.json`
- **Browsers**: Chromium, Firefox, WebKit (configurable in `playwright.config.ts`)

## Running the Tests

### Run All Tests

```bash
# Run all autocomplete tests
npx playwright test

# Run with HTML report
npx playwright test --reporter=html
```

### Run Individual Test Files

```bash
# Run specific test case
npx playwright test tc-auto-complete-01-search-suggestions-display.spec.ts

# Run SKU search tests
npx playwright test tc-auto-complete-08-search-by-sku.spec.ts

# Run timing tests
npx playwright test tc-auto-complete-02-search-suggestions-timing.spec.ts
```

### Run with Different Options

```bash
# Run in headed mode (visible browser)
npx playwright test --headed

# Run specific browser
npx playwright test --project=chromium

# Run with debug mode
npx playwright test --debug

# Run and save screenshots
npx playwright test --screenshot=on
```

### Environment-Specific Runs

```bash
# Run tests in parallel
npx playwright test --workers=4

# Run tests with retry on failure
npx playwright test --retries=2

# Run tests with specific timeout
npx playwright test --timeout=30000
```

## Test Data

The tests use the following predefined test data as specified in the original test plan:

- **General Search Query**: "Radius"
- **SKU Search**: "45070638"
- **Product Description Search**: "Pferd 33700108"

## Expected Results

### Performance Expectations

- Autocomplete suggestions should appear within **500ms** of typing
- Hover interactions should be **immediate** (< 100ms)
- Page navigation should complete within **10 seconds**

### Functional Expectations

- Autocomplete dropdown appears for valid search queries
- Suggestions, facets, and products display correctly
- Hover effects provide visual feedback and update content
- Click actions navigate to appropriate pages
- SKU searches return exact product matches
- Product description searches return relevant results

## Test Results and Reporting

### Screenshots

Tests automatically capture screenshots for:
- Failed test cases
- Key verification points
- Final states after interactions

Screenshots are saved to: `test-results/`

### HTML Reports

Generate detailed HTML reports:

```bash
npx playwright test --reporter=html
npx playwright show-report
```

### Console Output

Tests provide detailed console logging including:
- Search query details
- Response times
- Product/suggestion counts
- Navigation URLs
- Error messages

## Troubleshooting

### Common Issues

1. **Network Timeouts**
   - Increase timeout values in test configuration
   - Check internet connectivity

2. **Element Not Found**
   - Verify locators in `autocomplete-locators.json`
   - Check if page structure has changed

3. **Slow Performance**
   - Run tests with `--workers=1` for sequential execution
   - Increase timeout values

### Debug Options

```bash
# Enable debug mode
npx playwright test --debug

# Run with trace collection
npx playwright test --trace=on

# Run with video recording
npx playwright test --video=on
```

## Customization

### Modifying Test Data

Update test data in individual spec files:

```typescript
const testQuery = 'Your_Search_Term';
const testSKU = 'Your_SKU';
const testDescription = 'Your_Product_Description';
```

### Adding New Locators

Update `/config-locator/autocomplete-locators.json`:

```json
{
  "locators": {
    "newElement": "your-selector",
    "anotherElement": ["selector1", "selector2"]
  }
}
```

### Browser Configuration

Modify `playwright.config.ts` to:
- Add new browsers
- Change viewport sizes
- Update timeout values
- Configure test directories

## Integration with CI/CD

### GitHub Actions Example

```yaml
name: Autocomplete Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install
      - run: npx playwright test
      - uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: test-results/
```

## Maintenance

### Regular Updates

- Review and update locators if website structure changes
- Verify test data remains valid
- Update expected performance thresholds
- Add new test cases for new features

### Best Practices

- Run tests regularly against the target environment
- Keep test data current and realistic
- Monitor test execution times
- Review failed tests promptly
- Update documentation as tests evolve

## Support

For issues with these tests:

1. Check console logs for specific error details
2. Verify network connectivity to https://allindustrial.com
3. Ensure Playwright dependencies are up to date
4. Review test configuration and locators

## Generated by Claude Code

These tests were automatically generated based on the comprehensive test plan provided. They follow Playwright best practices and include robust error handling and verification strategies.

**Test Generation Date**: 2025-10-14  
**Generated for**: All Industrial Autocomplete Search Functionality  
**Framework**: Playwright Test with TypeScript