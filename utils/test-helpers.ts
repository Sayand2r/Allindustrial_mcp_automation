import { Page, expect } from '@playwright/test';

const locators = require('../config-locator/autocomplete-locators.json');
const testData = require('../config-data/test-data.json');

/**
 * Helper function to find the search input element using configured locators
 */
export async function findSearchInput(page: Page) {
  let searchInput;
  let foundVisibleInput = false;
  
  // Try the primary SearchBox locator first
  try {
    const primarySearchBox = page.locator(locators.locators.SearchBox);
    await expect(primarySearchBox).toBeVisible({ timeout: 5000 });
    searchInput = primarySearchBox;
    foundVisibleInput = true;
    console.log(`✅ Found visible search input with SearchBox locator: ${locators.locators.SearchBox}`);
    return { searchInput, found: foundVisibleInput };
  } catch (error) {
    console.log(`❌ SearchBox locator not visible: ${locators.locators.SearchBox}`);
  }
  
  // Fallback to alternative search input selectors
  for (const locator of locators.locators.searchInputFallbacks) {
    try {
      const candidateInput = page.locator(locator).first();
      await expect(candidateInput).toBeVisible({ timeout: 2000 });
      searchInput = candidateInput;
      foundVisibleInput = true;
      console.log(`✅ Found visible search input with fallback locator: ${locator}`);
      break;
    } catch (error) {
      console.log(`❌ Search input not visible with locator: ${locator}`);
      continue;
    }
  }
  
  return { searchInput, found: foundVisibleInput };
}

/**
 * Helper function to wait for autocomplete to appear using configured locators
 */
export async function waitForAutocomplete(page: Page, timeout: number = testData.timeouts.autocompleteResponse) {
  try {
    await page.waitForSelector(locators.locators.autocompleteLayout, { 
      state: 'visible', 
      timeout 
    });
    return true;
  } catch (error) {
    console.log('Autocomplete layout not found, trying alternative containers');
    
    for (const container of locators.locators.autocompleteContainers) {
      try {
        await page.waitForSelector(container, { 
          state: 'visible', 
          timeout: 2000 
        });
        return true;
      } catch (e) {
        continue;
      }
    }
    return false;
  }
}

/**
 * Helper function to get suggestions using configured locators
 */
export async function getSuggestions(page: Page) {
  const suggestions: string[] = [];
  
  try {
    const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
    if (await suggestionsContainer.isVisible()) {
      const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
      const count = await suggestionElements.count();
      
      for (let i = 0; i < count; i++) {
        try {
          const text = await suggestionElements.nth(i).textContent();
          if (text && text.trim()) {
            suggestions.push(text.trim());
          }
        } catch (e) {
          continue;
        }
      }
    }
  } catch (error) {
    console.log('Could not get suggestions from left bar');
  }
  
  return suggestions;
}

/**
 * Helper function to get products using configured locators
 */
export async function getProducts(page: Page) {
  const products: string[] = [];
  
  try {
    const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
    if (await productsContainer.isVisible()) {
      const productElements = productsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
      const count = await productElements.count();
      
      for (let i = 0; i < count; i++) {
        try {
          const text = await productElements.nth(i).textContent();
          if (text && text.trim()) {
            products.push(text.trim());
          }
        } catch (e) {
          continue;
        }
      }
    }
  } catch (error) {
    console.log('Could not get products from right bar');
  }
  
  return products;
}

/**
 * Helper function to check for error messages using configured locators
 */
export async function checkForErrors(page: Page) {
  const errors: string[] = [];
  
  for (const selector of locators.locators.errorElements) {
    try {
      const errorElement = page.locator(selector);
      if (await errorElement.isVisible()) {
        const errorText = await errorElement.textContent();
        if (errorText && errorText.trim()) {
          errors.push(errorText.trim());
        }
      }
    } catch (e) {
      continue;
    }
  }
  
  return errors;
}

/**
 * Helper function to check if navigation was successful
 */
export async function checkNavigation(page: Page, baseURL: string, expectedContent?: string) {
  const currentURL = page.url();
  
  // Check URL patterns
  const hasNavigated = testData.navigationPatterns.searchResultsIndicators.some(indicator => 
    currentURL.includes(indicator)
  ) || currentURL !== baseURL;
  
  if (!hasNavigated) {
    return false;
  }
  
  // Check for result page elements
  let hasResults = false;
  for (const element of locators.locators.resultPageElements) {
    for (const indicator of locators.locators.resultPageIndicators) {
      try {
        const resultElements = page.locator(element).locator(indicator);
        if (await resultElements.count() > 0) {
          hasResults = true;
          break;
        }
      } catch (e) {
        continue;
      }
    }
    if (hasResults) break;
  }
  
  return hasResults;
}

/**
 * Helper function to hover over an element using configured locators
 */
export async function hoverOverElement(page: Page, containerLocator: string, elementIndex: number = 0) {
  try {
    const container = page.locator(containerLocator);
    const elements = container.locator(locators.locators.hoverableElements);
    
    if (await elements.count() > elementIndex) {
      await elements.nth(elementIndex).hover();
      await page.waitForTimeout(testData.timeouts.hoverDelay);
      return true;
    }
  } catch (error) {
    console.log(`Could not hover over element: ${error.message}`);
  }
  
  return false;
}

/**
 * Helper function to click on an element using configured locators
 */
export async function clickElement(page: Page, containerLocator: string, elementIndex: number = 0) {
  try {
    const container = page.locator(containerLocator);
    const elements = container.locator(locators.locators.clickableElements);
    
    if (await elements.count() > elementIndex) {
      const element = elements.nth(elementIndex);
      const text = await element.textContent();
      await element.click();
      await page.waitForTimeout(testData.timeouts.clickDelay);
      return text?.trim() || 'Unknown';
    }
  } catch (error) {
    console.log(`Could not click element: ${error.message}`);
  }
  
  return null;
}

/**
 * Helper function to get facets using configured locators
 */
export async function getFacets(page: Page) {
  const facets: string[] = [];
  
  try {
    const facetsContainer = page.locator(locators.locators.rightBarFacets[0]);
    if (await facetsContainer.isVisible()) {
      const facetElements = facetsContainer.locator(locators.locators.facetElements);
      const count = await facetElements.count();
      
      for (let i = 0; i < count; i++) {
        try {
          const text = await facetElements.nth(i).textContent();
          if (text && text.trim()) {
            facets.push(text.trim());
          }
        } catch (e) {
          continue;
        }
      }
    }
  } catch (error) {
    console.log('Could not get facets');
  }
  
  return facets;
}

/**
 * Export all test data and configuration for easy access
 */
export { testData, locators };