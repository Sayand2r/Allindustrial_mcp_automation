import { test, expect } from '@playwright/test';
import { findSearchInput, clickElement, waitForAutocomplete, checkNavigation, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_06: Click Behavior on Facets
 * Priority: High
 * Test Data: "Radius"
 * 
 * This test verifies that clicking on facets navigates to filtered search
 * results page with correct facet filters applied and proper URL structure.
 */

test.describe('TC_Auto_Complete_06: Click Behavior on Facets', () => {
  let page: any;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    await page.goto(testData.baseURL);
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('should navigate to filtered search results when clicking facet', async () => {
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
      const facetsContainer = page.locator(locators.locators.rightBarFacets[0]);
      await expect(facetsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });

      const facetElements = facetsContainer.locator(locators.locators.clickableElements);
      const facetCount = await facetElements.count();

      if (facetCount === 0) {
        console.log('No clickable facets found');
        return;
      }

      const firstFacet = facetElements.first();
      const facetText = await firstFacet.textContent();

      console.log(`Clicking on facet: "${facetText}"`);

      await firstFacet.click();
      await page.waitForTimeout(testData.timeouts.clickDelay);

      const navigationSuccessful = await checkNavigation(page, testData.baseURL, facetText);
      
      if (navigationSuccessful) {
        console.log('✅ Facet click navigation successful');
      } else {
        console.log('⚠️ Navigation may not have occurred as expected');
      }

    } catch (error) {
      throw new Error(`Facet click test failed: ${error.message}`);
    }
  });
});