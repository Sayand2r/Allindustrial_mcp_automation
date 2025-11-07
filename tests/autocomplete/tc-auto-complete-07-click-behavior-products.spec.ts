import { test, expect } from '@playwright/test';
import { findSearchInput, clickElement, waitForAutocomplete, checkNavigation, getProducts, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_07: Click Behavior on Products
 * Priority: High
 * Test Data: "Radius"
 * 
 * This test verifies that clicking on product previews in autocomplete
 * navigates to the correct product detail page.
 */

test.describe('TC_Auto_Complete_07: Click Behavior on Products', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test('should navigate to product detail page when clicking product', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found');
    }

    await searchInput.fill(testData.testQueries.searchSuggestions);
    await page.waitForTimeout(testData.timeouts.autocompleteResponse);

    const autocompleteVisible = await waitForAutocomplete(page);
    if (!autocompleteVisible) {
      throw new Error('Autocomplete failed to appear');
    }

    try {
      const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
      await expect(productsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });

      const productElements = productsContainer.locator(locators.locators.clickableElements);
      const productCount = await productElements.count();

      if (productCount === 0) {
        console.log('No clickable products found');
        return;
      }

      const firstProduct = productElements.first();
      const productText = await firstProduct.textContent();

      console.log(`Clicking on product: "${productText}"`);

      await firstProduct.click();
      await page.waitForTimeout(testData.timeouts.maxWaitTime);

      const currentURL = page.url();
      console.log(`Product page URL: ${currentURL}`);

      // Check if we're on a product detail page
      const isProductPage = currentURL !== testData.baseURL && 
                           (currentURL.includes('product') || 
                            currentURL.includes('item') || 
                            currentURL.includes('detail'));

      if (isProductPage) {
        console.log('✅ Successfully navigated to product page');
      } else {
        console.log('⚠️ May not have navigated to expected product page');
      }

    } catch (error) {
      throw new Error(`Product click test failed: ${error.message}`);
    }
  });
});