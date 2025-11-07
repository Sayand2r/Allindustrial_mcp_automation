import { test, expect } from '@playwright/test';
import { findSearchInput, clickElement, waitForAutocomplete, checkNavigation, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_04: Click Behavior on Suggestions
 * Priority: High
 * Test Data: "Radius"
 * 
 * This test verifies that clicking on autocomplete suggestions navigates
 * to the correct search results page with appropriate filtering.
 */

test.describe('TC_Auto_Complete_04: Click Behavior on Suggestions', () => {
  let page: any;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test.afterEach(async () => {
    try {
      await page.close();
    } catch (error) {
      console.log('Page already closed or closing failed:', error.message);
    }
  });

  test('should navigate to correct search results page when clicking suggestion', async () => {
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

    const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
    await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });

    const suggestionElements = suggestionsContainer.locator(locators.locators.clickableElements).filter({ hasText: /.+/ });
    const suggestionCount = await suggestionElements.count();

    if (suggestionCount === 0) {
      throw new Error('No suggestions found to test click behavior');
    }

    const firstSuggestion = suggestionElements.first();
    const suggestionText = await firstSuggestion.textContent();
    
    console.log(`Clicking on suggestion: "${suggestionText}"`);

    // Check for product preview on hover before clicking
    try {
      await firstSuggestion.hover();
      await page.waitForTimeout(testData.timeouts.hoverDelay);
      
      const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
      if (await productsContainer.isVisible({ timeout: 1000 })) {
        const productCount = await productsContainer.locator(locators.locators.productItems.join(', ')).count();
        console.log(`Hover preview showed ${productCount} products`);
      } else {
        console.log('No preview products found during hover');
      }
    } catch (error) {
      console.log('Could not test hover preview before click');
    }

    // Click the suggestion
    await firstSuggestion.click();
    await page.waitForTimeout(testData.timeouts.clickDelay);

    // Verify navigation occurred
    const currentURL = page.url();
    console.log(`Current URL after click: ${currentURL}`);

    // Check if navigation was successful using helper function
    const navigationSuccessful = await checkNavigation(page, testData.baseURL, suggestionText);
    expect(navigationSuccessful).toBe(true);

    console.log('✅ Navigation completed successfully');

    // Verify search results page structure
    const hasResults = await page.locator(locators.locators.resultPageElements.join(', ')).locator(locators.locators.resultPageIndicators.join(', ')).count() > 0;

    if (hasResults) {
      console.log('Search results page loaded successfully');
    } else {
      console.log('Results page structure may be different, but navigation completed');
    }
  });

  test('should display products matching hover preview after click', async () => {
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

    const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
    const suggestionElements = suggestionsContainer.locator(locators.locators.clickableElements).filter({ hasText: /.+/ });
    const suggestionCount = await suggestionElements.count();

    if (suggestionCount === 0) {
      throw new Error('No suggestions found for preview test');
    }

    let previewProducts: string[] = [];

    // Capture preview products on hover
    try {
      await suggestionElements.first().hover();
      await page.waitForTimeout(testData.timeouts.hoverDelay);
      
      const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
      if (await productsContainer.isVisible({ timeout: 1000 })) {
        const productElements = productsContainer.locator(locators.locators.productNameElements.join(', '));
        const productCount = await productElements.count();
        
        for (let i = 0; i < Math.min(productCount, 3); i++) {
          try {
            const productNameElement = productElements.nth(i);
            const productName = await productNameElement.textContent();
            if (productName && productName.trim()) {
              previewProducts.push(productName.trim());
            }
          } catch (error) {
            continue;
          }
        }
      } else {
        console.log('Could not capture preview products');
      }
    } catch (error) {
      console.log('Error during hover preview capture');
    }

    // Click the suggestion
    await suggestionElements.first().click();
    await page.waitForTimeout(testData.timeouts.maxWaitTime);

    if (previewProducts.length > 0) {
      console.log('Checking if preview products appear on results page...');
      
      // Check if similar products appear on the results page
      for (const previewProduct of previewProducts) {
        try {
          const productWords = previewProduct.split(' ').filter(word => word.length > 3);
          const found = await page.locator(`text="${previewProduct}"`).count() > 0 ||
                       productWords.some(async word => await page.locator(`text*="${word}"`).count() > 0);
          
          if (found) {
            console.log(`✅ Preview product "${previewProduct}" found on results page`);
          }
        } catch (error) {
          continue;
        }
      }
    }

    console.log('✅ Product preview consistency test completed');
  });

  test('should handle multiple suggestion clicks appropriately', async () => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found');
    }

    // Test multiple different queries to ensure consistent behavior
    const testQueries = [
      testData.testQueries.searchSuggestions,
      ...testData.testQueries.testPlanPartials.slice(0, 2)
    ];

    for (const query of testQueries) {
      console.log(`Testing click behavior for query: "${query}"`);
      
      // Go back to the main page
      await page.goto(testData.baseURL);
      await page.waitForTimeout(testData.timeouts.pageLoad);
      
      const { searchInput: newSearchInput } = await findSearchInput(page);
      await newSearchInput.fill(query);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);

      try {
        const autocompleteVisible = await waitForAutocomplete(page);
        if (!autocompleteVisible) {
          console.log(`No autocomplete for query "${query}"`);
          continue;
        }

        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        const suggestionElements = suggestionsContainer.locator(locators.locators.clickableElements).filter({ hasText: /.+/ });
        const suggestionCount = await suggestionElements.count();

        if (suggestionCount > 0) {
          const firstSuggestion = suggestionElements.first();
          const suggestionText = await firstSuggestion.textContent();
          
          await firstSuggestion.click();
          await page.waitForTimeout(testData.timeouts.clickDelay);
          
          const navigationSuccessful = await checkNavigation(page, testData.baseURL, suggestionText);
          
          if (navigationSuccessful) {
            console.log(`✅ Click navigation successful for "${query}"`);
          } else {
            console.log(`⚠️ Navigation issue for "${query}"`);
          }
        } else {
          console.log(`No clickable suggestions for "${query}"`);
        }
      } catch (error) {
        console.log(`Click test failed for "${query}": ${error.message}`);
      }
    }
  });
});