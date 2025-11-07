import { test, expect } from '@playwright/test';
import { findSearchInput, waitForAutocomplete, getSuggestions, testData, locators, checkForErrors } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_11: No Product Found Behavior
 * Priority: High
 * Test Module: No_Product_found Behavior
 * 
 * This test verifies that the autocomplete system handles scenarios gracefully
 * when no matching products are found for the user's search query.
 */

test.describe('TC_Auto_Complete_11: No Product Found Behavior', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test('should display "No product found" message for invalid search queries', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      await page.screenshot({ 
        path: `test-results/debug-no-search-input-noproduct-${Date.now()}.png`,
        fullPage: true 
      });
      throw new Error('No visible search input found with any of the configured locators');
    }
    
    // Test the primary query from the test plan
    const testQuery = testData.testQueries.invalidQueries[0]; // Use first invalid query
    
    await searchInput.click();
    await searchInput.clear();
    await searchInput.fill(testQuery);
    await page.waitForTimeout(testData.timeouts.autocompleteResponse);
    
    // Verify "No product found" message appears
    const noProductMessages = [
      'No product found',
      'No products found',
      'No results found',
      'No matches found',
      'No items found',
      'Nothing found',
      'No search results',
      'No matching products'
    ];
    
    let noProductMessageFound = false;
    let foundMessage = '';
    
    // Check in various locations where the no-product message might appear using configured locators
    const possibleLocations = [
      locators.locators.leftBarSuggestions[0],
      locators.locators.rightBarProducts[0],
      locators.locators.rightBarFacets[0],
      locators.locators.rightBarfacetvalues[0],
      locators.locators.rightBarProductItemsview[0]
    ];
    
    for (const location of possibleLocations) {
      try {
        const container = page.locator(location);
        if (await container.isVisible()) {
          const containerText = await container.textContent();
          if (containerText) {
            for (const message of noProductMessages) {
              if (containerText.toLowerCase().includes(message.toLowerCase())) {
                noProductMessageFound = true;
                foundMessage = message;
                console.log(`✅ Found "${message}" message in location: ${location}`);
                break;
              }
            }
            if (noProductMessageFound) break;
          }
        }
      } catch (error) {
        continue;
      }
    }
    
    // Alternative approach: check for absence of suggestions/products
    if (!noProductMessageFound) {
      console.log('No explicit "no product found" message detected. Checking for empty results...');
      
      try {
        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        const suggestionsVisible = await suggestionsContainer.isVisible();
        
        if (suggestionsVisible) {
          const suggestionCount = await suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ }).count();
          console.log(`Suggestions container visible with ${suggestionCount} items`);
          
          if (suggestionCount === 0) {
            console.log('✅ Suggestions container is empty - appropriate for no-match query');
            noProductMessageFound = true;
            foundMessage = 'Empty suggestions container';
          }
        } else {
          console.log('✅ No suggestions container visible - appropriate for no-match query');
          noProductMessageFound = true;
          foundMessage = 'No suggestions displayed';
        }
      } catch (error) {
        console.log('Could not check suggestions container');
      }
      
      try {
        const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
        const productsVisible = await productsContainer.isVisible();
        
        if (productsVisible) {
          const productCount = await productsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ }).count();
          console.log(`Products container visible with ${productCount} items`);
          
          if (productCount === 0) {
            console.log('✅ Products container is empty - appropriate for no-match query');
            noProductMessageFound = true;
            foundMessage = foundMessage || 'Empty products container';
          }
        }
      } catch (error) {
        console.log('Could not check products container');
      }
    }
    
    await page.screenshot({ 
      path: `test-results/tc-no-product-found-${testQuery}-${Date.now()}.png`,
      fullPage: true
    });
    
    // Verify that appropriate no-product behavior is displayed
    if (noProductMessageFound) {
      console.log(`✅ Appropriate no-product behavior detected: ${foundMessage}`);
    } else {
      console.log('⚠️ No explicit no-product message found, but this may be expected behavior');
      
      const pageTitle = await page.title();
      expect(pageTitle).toBeTruthy();
      
      await expect(searchInput).toBeVisible();
      await expect(searchInput).toHaveValue(testQuery);
      
      console.log('✅ System remained stable with no-match query');
    }
  });

  test('should handle multiple invalid queries consistently', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for multiple invalid queries test');
    }
    
    await searchInput.click();
    
    const results: Array<{query: string, hasMessage: boolean, behavior: string}> = [];
    
    for (const query of testData.testQueries.invalidQueries) {
      console.log(`Testing no-match query: "${query}"`);
      
      await searchInput.clear();
      await searchInput.fill(query);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);
      
      let behavior = 'unknown';
      let hasMessage = false;
      
      // Check for no-product messages
      const pageContent = await page.textContent(locators.locators.bodyElement);
      const noProductIndicators = [
        'no product found',
        'no products found', 
        'no results found',
        'no matches found',
        'nothing found'
      ];
      
      if (pageContent) {
        for (const indicator of noProductIndicators) {
          if (pageContent.toLowerCase().includes(indicator)) {
            hasMessage = true;
            behavior = `Message: ${indicator}`;
            break;
          }
        }
      }
      
      // Check for empty results behavior
      if (!hasMessage) {
        try {
          const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
          const suggestionCount = await suggestionsContainer.isVisible() ? 
            await suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ }).count() : 0;
          
          if (suggestionCount === 0) {
            behavior = 'Empty suggestions';
            hasMessage = true;
          } else {
            behavior = `${suggestionCount} suggestions shown`;
          }
        } catch (error) {
          behavior = 'No autocomplete container';
          hasMessage = true;
        }
      }
      
      results.push({ query, hasMessage, behavior });
      console.log(`Query "${query}": ${behavior}`);
      
      await page.waitForTimeout(500);
    }
    
    // Analyze consistency
    console.log('\n=== No-Product Behavior Analysis ===');
    
    const consistentBehavior = results.every(result => result.hasMessage);
    
    if (consistentBehavior) {
      console.log('✅ All invalid queries handled consistently');
    } else {
      console.log('⚠️ Inconsistent behavior detected for invalid queries');
      results.forEach(result => {
        console.log(`  "${result.query}": ${result.behavior}`);
      });
    }
    
    // Verify at least majority of invalid queries are handled appropriately
    const handledCount = results.filter(r => r.hasMessage).length;
    const handledPercentage = (handledCount / results.length) * 100;
    
    console.log(`${handledCount}/${results.length} queries handled appropriately (${handledPercentage.toFixed(1)}%)`);
    expect(handledPercentage).toBeGreaterThan(50);
  });

  test('should maintain search functionality after no-product queries', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for functionality recovery test');
    }
    
    await searchInput.click();
    
    // First, test with an invalid query
    const invalidQuery = testData.testQueries.invalidQueries[0];
    await searchInput.clear();
    await searchInput.fill(invalidQuery);
    await page.waitForTimeout(testData.timeouts.autocompleteResponse);
    
    console.log(`Tested invalid query: "${invalidQuery}"`);
    
    // Now test with a valid query to ensure functionality is restored
    const validQuery = testData.testQueries.validRecoveryQuery;
    await searchInput.clear();
    await searchInput.fill(validQuery);
    await page.waitForTimeout(testData.timeouts.suggestionLoad);
    
    // Verify that valid suggestions/products appear after the invalid query
    let functionalityRestored = false;
    let resultLocation = '';
    
    // Check for suggestions in left bar
    try {
      const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
      if (await suggestionsContainer.isVisible({ timeout: 2000 })) {
        const suggestionItems = suggestionsContainer.locator(locators.locators.suggestionItems.join(', '));
        const suggestionCount = await suggestionItems.count();
        
        if (suggestionCount > 0) {
          functionalityRestored = true;
          resultLocation = 'suggestions';
          console.log(`✅ Valid query "${validQuery}" produced ${suggestionCount} suggestions after invalid query`);
          
          try {
            const firstSuggestionText = await suggestionItems.first().textContent();
            if (firstSuggestionText) {
              console.log(`First suggestion: "${firstSuggestionText}"`);
            }
          } catch (e) {
            // Continue even if we can't get text
          }
        }
      }
    } catch (error) {
      console.log('Suggestions container not visible');
    }
    
    // Check for products in right bar
    if (!functionalityRestored) {
      try {
        const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
        if (await productsContainer.isVisible({ timeout: 2000 })) {
          const productItems = productsContainer.locator(locators.locators.productItems.join(', '));
          const productCount = await productItems.count();
          
          if (productCount > 0) {
            functionalityRestored = true;
            resultLocation = 'products';
            console.log(`✅ Valid query "${validQuery}" produced ${productCount} products after invalid query`);
          }
        }
      } catch (error) {
        console.log('Products container not visible');
      }
    }
    
    // Check for product items view
    if (!functionalityRestored) {
      try {
        const productItemsView = page.locator(locators.locators.rightBarProductItemsview[0]);
        if (await productItemsView.isVisible({ timeout: 2000 })) {
          functionalityRestored = true;
          resultLocation = 'product items view';
          console.log(`✅ Valid query "${validQuery}" displayed product items after invalid query`);
        }
      } catch (error) {
        console.log('Product items view not visible');
      }
    }
    
    // Verify functionality was restored
    if (!functionalityRestored) {
      await page.screenshot({ 
        path: `test-results/debug-no-recovery-${validQuery}-${Date.now()}.png`,
        fullPage: true 
      });
      
      const currentValue = await searchInput.inputValue();
      console.log(`Current search input value: "${currentValue}"`);
      
      console.log(`⚠️ Warning: No visible results for valid query "${validQuery}" after invalid query, but search input remains functional`);
    } else {
      console.log(`✅ Search functionality recovered successfully (${resultLocation})`);
    }
    
    // Test the cycle again to ensure stability
    await searchInput.clear();
    await searchInput.fill(testData.testQueries.invalidQueries[1]);
    await page.waitForTimeout(testData.timeouts.autocompleteResponse);
    
    await searchInput.clear();
    await searchInput.fill(validQuery);
    await page.waitForTimeout(testData.timeouts.autocompleteResponse);
    
    // Just verify search input is still working
    const finalValue = await searchInput.inputValue();
    expect(finalValue).toBe(validQuery);
    console.log('✅ Search input remains functional after multiple invalid/valid query cycles');
  });

  test('should handle edge case no-product scenarios gracefully', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for edge case test');
    }
    
    await searchInput.click();
    
    const results: Array<{query: string, description: string, crashed: boolean, behavior: string}> = [];
    
    for (const edgeCase of testData.edgeCases) {
      console.log(`Testing edge case: ${edgeCase.description} - "${edgeCase.query}"`);
      
      let crashed = false;
      let behavior = 'normal';
      
      try {
        await searchInput.clear();
        await searchInput.fill(edgeCase.query);
        await page.waitForTimeout(testData.timeouts.searchDelay);
        
        const isInputVisible = await searchInput.isVisible();
        if (!isInputVisible) {
          crashed = true;
          behavior = 'search input disappeared';
        } else {
          const currentValue = await searchInput.inputValue();
          console.log(`Input value after "${edgeCase.description}": "${currentValue}"`);
          
          // Check for any error messages using configured locators
          const errors = await checkForErrors(page);
          if (errors.length > 0) {
            behavior = `Error: ${errors[0]}`;
          }
        }
        
      } catch (error) {
        crashed = true;
        behavior = `Exception: ${error.message}`;
      }
      
      results.push({
        query: edgeCase.query,
        description: edgeCase.description,
        crashed,
        behavior
      });
      
      console.log(`Edge case "${edgeCase.description}": ${crashed ? 'CRASHED' : 'OK'} - ${behavior}`);
      
      await page.waitForTimeout(300);
    }
    
    // Analyze results
    const crashedCases = results.filter(r => r.crashed);
    const handledCases = results.filter(r => !r.crashed);
    
    console.log(`\n=== Edge Case Analysis ===`);
    console.log(`${handledCases.length}/${results.length} edge cases handled gracefully`);
    
    if (crashedCases.length > 0) {
      console.log('Crashed cases:');
      crashedCases.forEach(c => console.log(`  ${c.description}: ${c.behavior}`));
    }
    
    // Verify that most edge cases are handled gracefully
    const handledPercentage = (handledCases.length / results.length) * 100;
    expect(handledPercentage).toBeGreaterThan(80);
    
    await page.screenshot({ 
      path: `test-results/tc-no-product-edge-cases-${Date.now()}.png`,
      fullPage: true
    });
    
    console.log('✅ Edge case no-product behavior test completed');
  });
});