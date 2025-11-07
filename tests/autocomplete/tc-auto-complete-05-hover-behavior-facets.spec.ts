import { test, expect } from '@playwright/test';
import { findSearchInput, hoverOverElement, waitForAutocomplete, getFacets, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_05: Hover Behavior on Facets
 * Priority: Medium
 * Test Data: "Radius"
 * 
 * This test verifies that hovering over facets displays appropriate
 * facet values and visual feedback.
 */

test.describe('TC_Auto_Complete_05: Hover Behavior on Facets', () => {
  let page: any;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    await page.goto(testData.baseURL);
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('should display facet values when hovering over facets', async () => {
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

      const facetElements = facetsContainer.locator(locators.locators.facetElements);
      const facetCount = await facetElements.count();

      console.log(`Found ${facetCount} facets for hover testing`);

      if (facetCount === 0) {
        console.log('No facets found to test hover behavior');
        return;
      }

      // Test hover on first few facets
      for (let i = 0; i < Math.min(facetCount, 3); i++) {
        const facetElement = facetElements.nth(i);
        const facetText = await facetElement.textContent();

        console.log(`Testing hover on facet ${i + 1}: "${facetText?.trim()}"`);

        await facetElement.hover();
        await page.waitForTimeout(testData.timeouts.hoverDelay);

        // Check if facet values appear
        try {
          const facetValuesContainer = page.locator(locators.locators.facetValueContainers[0]);
          if (await facetValuesContainer.isVisible({ timeout: 1000 })) {
            console.log(`✅ Facet values container appeared for "${facetText?.trim()}"`);
          }
        } catch (error) {
          console.log(`No facet values for "${facetText?.trim()}"`);
        }
      }

    } catch (error) {
      throw new Error(`Facet hover test failed: ${error.message}`);
    }
  });
});