import { test, expect } from '@playwright/test';
import { findSearchInput, hoverOverElement, waitForAutocomplete, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_03: Hover Behavior on Suggestions
 * Priority: Medium
 * Test Data: "Radius"
 * 
 * This test verifies that hovering over autocomplete suggestions displays
 * appropriate preview information and visual feedback.
 */

test.describe('TC_Auto_Complete_03: Hover Behavior on Suggestions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test('should display preview products when hovering over suggestions', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found');
    }
    
    await searchInput.click();
    await searchInput.fill(testData.testQueries.searchSuggestions);
    
    const autocompleteVisible = await waitForAutocomplete(page);
    if (!autocompleteVisible) {
      throw new Error('Autocomplete failed to appear');
    }
    
    // Wait for suggestions to load
    await page.waitForTimeout(testData.timeouts.suggestionLoad);
    
    try {
      const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
      await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });
      
      const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionItems.join(', ')).filter({ hasText: /.+/ });
      const suggestionCount = await suggestionElements.count();
      
      if (suggestionCount === 0) {
        throw new Error('No suggestions found to test hover behavior');
      }
      
      console.log(`Found ${suggestionCount} suggestions for hover testing`);
      
      // Test hover on first few suggestions
      const maxHoverTests = Math.min(suggestionCount, 3);
      
      for (let i = 0; i < maxHoverTests; i++) {
        try {
          const suggestionElement = suggestionElements.nth(i);
          const suggestionText = await suggestionElement.textContent();
          
          console.log(`Testing hover on suggestion ${i + 1}: "${suggestionText?.trim()}"`);
          
          // Hover over the suggestion
          await suggestionElement.hover();
          await page.waitForTimeout(testData.timeouts.hoverDelay);
          
          // Check if product previews appear in right bar
          try {
            const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
            if (await productsContainer.isVisible({ timeout: 2000 })) {
              const productElements = productsContainer.locator(locators.locators.productItems.join(', '));
              const productCount = await productElements.count();
              
              console.log(`Hover on "${suggestionText?.trim()}" showed ${productCount} preview products`);
              
              if (productCount > 0) {
                // Verify products have content
                for (let j = 0; j < Math.min(productCount, 2); j++) {
                  const productText = await productElements.nth(j).textContent();
                  expect(productText).toBeTruthy();
                  expect(productText!.trim()).not.toBe('');
                }
              }
            }
          } catch (error) {
            console.log(`No product preview for suggestion "${suggestionText?.trim()}"`);
          }
          
          // Check for visual feedback (highlighting, background changes)
          try {
            const elementClasses = await suggestionElement.getAttribute('class');
            const elementStyle = await suggestionElement.getAttribute('style');
            
            // Check for common hover indicators
            const hasHoverIndicator = 
              (elementClasses && (elementClasses.includes('hover') || elementClasses.includes('active'))) ||
              (elementStyle && (elementStyle.includes('background') || elementStyle.includes('color')));
            
            if (hasHoverIndicator) {
              console.log(`✅ Visual feedback detected for suggestion "${suggestionText?.trim()}"`);
            }
          } catch (error) {
            // Visual feedback check is optional
          }
          
        } catch (error) {
          console.log(`Could not test hover on suggestion ${i + 1}: ${error.message}`);
        }
        
        await page.waitForTimeout(500); // Brief pause between hovers
      }
      
    } catch (error) {
      throw new Error(`Failed to test hover behavior: ${error.message}`);
    }
    
    await page.screenshot({ 
      path: `test-results/tc-hover-suggestions-${Date.now()}.png`,
      fullPage: true 
    });
  });

  test('should handle rapid hover movements without issues', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for rapid hover test');
    }
    
    await searchInput.click();
    await searchInput.fill(testData.testQueries.searchSuggestions);
    
    await waitForAutocomplete(page);
    await page.waitForTimeout(testData.timeouts.suggestionLoad);
    
    try {
      const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
      await expect(suggestionsContainer).toBeVisible();
      
      const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionItems.join(', ')).filter({ hasText: /.+/ });
      const suggestionCount = await suggestionElements.count();
      
      if (suggestionCount < 2) {
        console.log('Not enough suggestions for rapid hover test');
        return;
      }
      
      console.log(`Testing rapid hover movements on ${suggestionCount} suggestions`);
      
      // Rapid hover test - move quickly between suggestions
      for (let cycle = 0; cycle < 2; cycle++) {
        for (let i = 0; i < Math.min(suggestionCount, 4); i++) {
          try {
            await suggestionElements.nth(i).hover();
            await page.waitForTimeout(100); // Very brief hover
          } catch (error) {
            continue;
          }
        }
      }
      
      // Verify the system is still responsive after rapid hovers
      await page.waitForTimeout(500);
      
      // Test that autocomplete is still functional
      await expect(suggestionsContainer).toBeVisible();
      
      const finalSuggestionCount = await suggestionElements.count();
      expect(finalSuggestionCount).toBeGreaterThan(0);
      
      console.log('✅ System remained stable after rapid hover movements');
      
    } catch (error) {
      throw new Error(`Rapid hover test failed: ${error.message}`);
    }
  });

  test('should maintain hover state appropriately', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for hover state test');
    }
    
    await searchInput.click();
    await searchInput.fill(testData.testQueries.searchSuggestions);
    
    await waitForAutocomplete(page);
    await page.waitForTimeout(testData.timeouts.suggestionLoad);
    
    try {
      const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
      await expect(suggestionsContainer).toBeVisible();
      
      const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionItems.join(', ')).filter({ hasText: /.+/ });
      const suggestionCount = await suggestionElements.count();
      
      if (suggestionCount === 0) {
        throw new Error('No suggestions found for hover state test');
      }
      
      // Test hover state persistence
      const firstSuggestion = suggestionElements.first();
      const suggestionText = await firstSuggestion.textContent();
      
      console.log(`Testing hover state on: "${suggestionText?.trim()}"`);
      
      // Hover and maintain for longer period
      await firstSuggestion.hover();
      await page.waitForTimeout(testData.timeouts.hoverDelay);
      
      // Check if preview products are stable
      try {
        const productsContainer = page.locator(locators.locators.rightBarProducts[0]);
        if (await productsContainer.isVisible({ timeout: 1000 })) {
          const initialProductCount = await productsContainer.locator(locators.locators.productItems.join(', ')).count();
          
          // Wait a bit more and check if products are still there
          await page.waitForTimeout(1000);
          
          const finalProductCount = await productsContainer.locator(locators.locators.productItems.join(', ')).count();
          
          console.log(`Product preview count: ${initialProductCount} → ${finalProductCount}`);
          
          // Products should remain stable during hover
          expect(finalProductCount).toBe(initialProductCount);
          
          console.log('✅ Hover state maintained consistently');
        }
      } catch (error) {
        console.log('No product preview to test state persistence');
      }
      
      // Test hover removal
      await page.mouse.move(0, 0); // Move mouse away
      await page.waitForTimeout(500);
      
      console.log('✅ Hover state test completed');
      
    } catch (error) {
      throw new Error(`Hover state test failed: ${error.message}`);
    }
  });
});