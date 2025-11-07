# Test Configuration Structure

This project has been refactored to eliminate hardcoded locators and test data from test files. All configuration is now externalized for better maintainability.

## Project Structure

```
├── config-locator/
│   └── autocomplete-locators.json    # All element locators
├── config-data/
│   └── test-data.json               # All test data, queries, and timeouts
├── utils/
│   └── test-helpers.ts              # Shared utility functions
└── tests/
    └── *.spec.ts                    # Test files (no hardcoded data)
```

## Configuration Files

### 1. `config-locator/autocomplete-locators.json`

Contains all element locators used across tests:

- **SearchBox**: Primary search input locator
- **searchInputFallbacks**: Fallback search input selectors
- **leftBarSuggestions**: Suggestion container locators
- **rightBarProducts**: Product container locators
- **rightBarFacets**: Facet container locators
- **errorElements**: Error message selectors
- **autocompleteContainers**: General autocomplete containers
- **suggestionItems**: Individual suggestion element selectors
- **productItems**: Individual product element selectors
- And many more...

### 2. `config-data/test-data.json`

Contains all test data and configuration:

- **baseURL**: Application URL
- **testQueries**: All search queries organized by test type
  - `primary`: Main test query
  - `partialMatching`: Partial word test cases
  - `invalidQueries`: No-product test queries
  - `specialCharacters`: Special character test cases
  - `singleCharacters`: Single character tests
  - `validRecoveryQuery`: Query for recovery testing
- **timeouts**: All timing configurations
- **expectations**: Test thresholds and success criteria
- **mixedInputs**: Mixed alphanumeric and special character inputs
- **edgeCases**: Edge case test scenarios
- **securityTests**: Security test payloads

### 3. `utils/test-helpers.ts`

Shared utility functions that all tests can use:

- `findSearchInput(page)`: Finds search input using configured locators
- `waitForAutocomplete(page, timeout?)`: Waits for autocomplete to appear
- `getSuggestions(page)`: Gets suggestions using configured locators
- `getProducts(page)`: Gets products using configured locators
- `checkForErrors(page)`: Checks for error messages
- `checkNavigation(page, baseURL, expectedContent?)`: Validates navigation
- `hoverOverElement(page, containerLocator, elementIndex?)`: Hover functionality
- `clickElement(page, containerLocator, elementIndex?)`: Click functionality
- `getFacets(page)`: Gets facets using configured locators

## Benefits of This Structure

### 1. **No Hardcoded Locators**
- All locators are in `autocomplete-locators.json`
- Easy to update when UI changes
- Centralized locator management
- Fallback locator support

### 2. **No Hardcoded Test Data**
- All test data is in `test-data.json`
- Easy to update test scenarios
- Environment-specific configurations possible
- Centralized timeout management

### 3. **Reusable Utilities**
- Common functions in `test-helpers.ts`
- Consistent behavior across tests
- Reduced code duplication
- Easier maintenance

### 4. **Maintainability**
- Changes in one place affect all tests
- Configuration-driven testing
- Easy to add new test scenarios
- Clear separation of concerns

## How to Use

### In Test Files

```typescript
import { test, expect } from '@playwright/test';
import { findSearchInput, testData, locators } from '../utils/test-helpers';

test('example test', async ({ page }) => {
  // Use configured URL
  await page.goto(testData.baseURL);
  
  // Use helper function with configured locators
  const { searchInput, found } = await findSearchInput(page);
  
  // Use configured test data
  await searchInput.fill(testData.testQueries.primary);
  
  // Use configured timeouts
  await page.waitForTimeout(testData.timeouts.autocompleteResponse);
});
```

### Adding New Locators

Add to `config-locator/autocomplete-locators.json`:

```json
{
  "locators": {
    "newElement": "your-selector-here",
    "newElementList": [
      "selector1",
      "selector2"
    ]
  }
}
```

### Adding New Test Data

Add to `config-data/test-data.json`:

```json
{
  "testQueries": {
    "newTestType": [
      "query1",
      "query2"
    ]
  }
}
```

## Refactored Files

The following files have been fully refactored:

- ✅ `tc-partial-word-matching.spec.ts`
- ✅ `tc-no-product-found-behavior.spec.ts`

### Remaining Files to Refactor

The following files still need refactoring to use the external configuration:

- `tc-auto-complete-01-search-suggestions-display.spec.ts`
- `tc-auto-complete-02-search-suggestions-timing.spec.ts`
- `tc-auto-complete-03-hover-behavior-suggestions.spec.ts`
- `tc-auto-complete-04-click-behavior-suggestions.spec.ts`
- `tc-auto-complete-05-hover-behavior-facets.spec.ts`
- `tc-auto-complete-06-click-behavior-facets.spec.ts`
- `tc-auto-complete-07-click-behavior-products.spec.ts`
- `tc-auto-complete-08-search-by-sku.spec.ts`
- `tc-auto-complete-09-search-by-product-description.spec.ts`

## Pattern for Refactoring

When refactoring remaining files, follow this pattern:

1. **Replace imports**:
   ```typescript
   // Old
   import locators from '../config-locator/autocomplete-locators.json';
   
   // New  
   import { findSearchInput, testData, locators } from '../utils/test-helpers';
   ```

2. **Remove hardcoded data**:
   ```typescript
   // Old
   const baseURL = 'https://allindustrial.com';
   const testQuery = 'Radius';
   
   // New
   // Use testData.baseURL and testData.testQueries.primary
   ```

3. **Use helper functions**:
   ```typescript
   // Old
   const searchInput = page.locator('(//input[@id="search_query_adv"])[1]');
   
   // New
   const { searchInput, found } = await findSearchInput(page);
   ```

4. **Use configured locators**:
   ```typescript
   // Old
   const suggestions = page.locator('div[class*="autocomplete"]');
   
   // New
   const suggestions = page.locator(locators.locators.leftBarSuggestions[0]);
   ```

This structure makes the test suite more maintainable, scalable, and easier to configure for different environments.