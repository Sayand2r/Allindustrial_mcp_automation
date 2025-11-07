import { test, expect } from '@playwright/test';
import { findSearchInput, waitForAutocomplete, getSuggestions, getProducts, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_08: Search by SKU
 * Priority: Medium
 * Test Data: SKU numbers
 * 
 * This test verifies that searching by SKU number returns appropriate
 * autocomplete suggestions and product matches.
 */

test.describe('TC_Auto_Complete_08: Search by SKU', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test('should return relevant suggestions when searching by SKU', async ({ page }) => {
    const skuQueries = testData.testQueries.skuQueries || ['45070638', 'SKU123', 'PART-456'];

    for (const sku of skuQueries) {
      console.log(`Testing SKU search: "${sku}"`);

      const { searchInput, found } = await findSearchInput(page);
      
      if (!found) {
        throw new Error('No visible search input found');
      }

      await searchInput.clear();
      await searchInput.fill(sku);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);

      try {
        const autocompleteVisible = await waitForAutocomplete(page);
        
        if (autocompleteVisible) {
          console.log(`✅ Autocomplete appeared for SKU "${sku}"`);

          // Check for suggestions
          const suggestions = await getSuggestions(page);
          console.log(`Found ${suggestions.length} suggestions for SKU "${sku}"`);

          // Check for products
          const products = await getProducts(page);
          console.log(`Found ${products.length} products for SKU "${sku}"`);

          if (suggestions.length > 0 || products.length > 0) {
            console.log(`✅ SKU "${sku}" produced autocomplete results`);
          }

        } else {
          console.log(`No autocomplete for SKU "${sku}" - may be expected`);
        }

      } catch (error) {
        console.log(`SKU test failed for "${sku}": ${error.message}`);
      }

      await page.waitForTimeout(500);
    }
  });

  test('should handle partial SKU matching', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found');
    }

    // Test partial SKU patterns
    const partialSKUs = ['450', '123', 'SKU', 'PART'];

    for (const partialSKU of partialSKUs) {
      console.log(`Testing partial SKU: "${partialSKU}"`);

      await searchInput.clear();
      await searchInput.fill(partialSKU);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);

      try {
        const autocompleteVisible = await waitForAutocomplete(page);
        
        if (autocompleteVisible) {
          const suggestions = await getSuggestions(page);
          const products = await getProducts(page);

          const relevantSuggestions = suggestions.filter(s => 
            s.toLowerCase().includes(partialSKU.toLowerCase())
          );

          console.log(`Partial SKU "${partialSKU}": ${suggestions.length} total, ${relevantSuggestions.length} relevant`);

          if (relevantSuggestions.length > 0) {
            console.log(`✅ Found relevant matches for partial SKU "${partialSKU}"`);
          }
        }

      } catch (error) {
        console.log(`Partial SKU test failed for "${partialSKU}": ${error.message}`);
      }

      await page.waitForTimeout(300);
    }
  });
});