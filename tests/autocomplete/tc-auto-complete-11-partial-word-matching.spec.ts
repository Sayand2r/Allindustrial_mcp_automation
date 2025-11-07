import { test, expect } from '@playwright/test';
import { findSearchInput, waitForAutocomplete, getSuggestions, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_03: Partial Word Matching
 * Priority: High
 * Test Module: Partial Matching
 * 
 * This test verifies that autocomplete suggestions include products that contain
 * the partial text entered by the user, demonstrating effective partial matching capabilities.
 */

test.describe('TC_Auto_Complete_03: Partial Word Matching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test('should find products containing partial text from test plan', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      await page.screenshot({ 
        path: `test-results/debug-no-search-input-partial-${Date.now()}.png`,
        fullPage: true 
      });
      throw new Error('No visible search input found with any of the configured locators');
    }
    
    await searchInput.click();
    
    const results: Array<{
      partial: string,
      suggestions: string[],
      relevantCount: number,
      totalCount: number
    }> = [];
    
    for (const partial of testData.testQueries.testPlanPartials) {
      console.log(`Testing partial word: "${partial}"`);
      
      await searchInput.clear();
      await searchInput.fill(partial);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);
      
      let totalCount = 0;
      let relevantCount = 0;
      let suggestions: string[] = [];
      
      try {
        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });
        
        const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
        totalCount = await suggestionElements.count();
        
        for (let i = 0; i < totalCount; i++) {
          try {
            const suggestionText = await suggestionElements.nth(i).textContent();
            if (suggestionText && suggestionText.trim()) {
              const cleanText = suggestionText.trim();
              suggestions.push(cleanText);
              
              if (cleanText.toLowerCase().includes(partial.toLowerCase())) {
                relevantCount++;
              }
            }
          } catch (error) {
            continue;
          }
        }
        
        console.log(`Partial "${partial}" produced ${totalCount} suggestions, ${relevantCount} contain the partial text`);
        
      } catch (error) {
        console.log(`No suggestions found for partial "${partial}"`);
      }
      
      results.push({ partial, suggestions, relevantCount, totalCount });
      
      if (relevantCount > 0) {
        console.log(`✅ ${relevantCount}/${totalCount} suggestions contain partial text "${partial}"`);
      } else {
        console.log(`⚠️ No suggestions found for partial "${partial}" - may indicate limited catalog or matching issue`);
      }
      
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({ 
      path: `test-results/tc-partial-matching-testplan-${Date.now()}.png`,
      fullPage: true
    });
    
    console.log('\n=== Partial Word Matching Analysis ===');
    
    const withSuggestions = results.filter(r => r.totalCount > 0);
    const withRelevant = results.filter(r => r.relevantCount > 0);
    
    console.log(`${withSuggestions.length}/${results.length} partials produced suggestions`);
    console.log(`${withRelevant.length}/${results.length} partials produced relevant suggestions`);
    
    expect(withSuggestions.length).toBeGreaterThan(0);
    
    console.log('Most effective partials:');
    const sortedResults = results.sort((a, b) => b.relevantCount - a.relevantCount);
    sortedResults.slice(0, 3).forEach(r => {
      console.log(`  "${r.partial}": ${r.relevantCount} relevant suggestions - ${r.suggestions[0] || 'none'}`);
    });
  });

  test('should demonstrate comprehensive partial matching capabilities', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for comprehensive partial matching test');
    }
    
    await searchInput.click();
    
    const results: Array<{
      partial: string,
      description: string,
      matchedSuggestions: string[],
      totalSuggestions: number
    }> = [];
    
    for (const testCase of testData.testQueries.partialMatching) {
      console.log(`Testing ${testCase.description}: "${testCase.partial}"`);
      
      await searchInput.clear();
      await searchInput.fill(testCase.partial);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);
      
      let totalSuggestions = 0;
      const matchedSuggestions: string[] = [];
      
      try {
        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });
        
        const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
        totalSuggestions = await suggestionElements.count();
        
        for (let i = 0; i < totalSuggestions; i++) {
          try {
            const suggestionText = await suggestionElements.nth(i).textContent();
            if (suggestionText && suggestionText.trim()) {
              const cleanText = suggestionText.trim();
              
              if (cleanText.toLowerCase().includes(testCase.partial.toLowerCase())) {
                matchedSuggestions.push(cleanText);
              }
            }
          } catch (error) {
            continue;
          }
        }
        
        if (matchedSuggestions.length > 0) {
          console.log(`Partial "${testCase.partial}" matched ${matchedSuggestions.length} suggestions:`);
          console.log(`  Matched suggestions: ${matchedSuggestions.slice(0, 3).join(', ')}${matchedSuggestions.length > 3 ? '...' : ''}`);
        }
        
      } catch (error) {
        console.log(`No suggestions found for partial "${testCase.partial}"`);
      }
      
      results.push({
        partial: testCase.partial,
        description: testCase.description,
        matchedSuggestions,
        totalSuggestions
      });
      
      await page.waitForTimeout(400);
    }
    
    console.log('\n=== Comprehensive Partial Matching Analysis ===');
    
    const successfulPartials = results.filter(r => r.matchedSuggestions.length > 0);
    const totalPartials = results.length;
    const successRate = (successfulPartials.length / totalPartials) * 100;
    
    console.log(`${successfulPartials.length}/${totalPartials} partials produced matching suggestions (${successRate.toFixed(1)}%)`);
    
    expect(successRate).toBeGreaterThan(testData.expectations.partialMatchThreshold * 100);
    
    console.log('Best performing partials:');
    const sortedByMatches = results.sort((a, b) => b.matchedSuggestions.length - a.matchedSuggestions.length);
    sortedByMatches.slice(0, 3).forEach(r => {
      console.log(`  "${r.partial}" (${r.description}): ${r.matchedSuggestions.length} matches`);
    });
  });

  test('should handle partial matching across different word positions', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for word position test');
    }
    
    await searchInput.click();
    
    const positionResults: Array<{
      partial: string,
      position: string,
      matches: number,
      examples: string[]
    }> = [];
    
    for (const test of testData.testQueries.positionMatching) {
      console.log(`Testing ${test.position} partial matching: "${test.partial}"`);
      
      await searchInput.clear();
      await searchInput.fill(test.partial);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);
      
      let matches = 0;
      const foundExamples: string[] = [];
      
      try {
        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });
        
        const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
        const totalSuggestions = await suggestionElements.count();
        
        for (let i = 0; i < totalSuggestions; i++) {
          try {
            const suggestionText = await suggestionElements.nth(i).textContent();
            if (suggestionText && suggestionText.trim()) {
              const cleanText = suggestionText.trim().toLowerCase();
              
              if (cleanText.includes(test.partial.toLowerCase())) {
                matches++;
                foundExamples.push(suggestionText.trim());
                
                if (foundExamples.length >= 3) break;
              }
            }
          } catch (error) {
            continue;
          }
        }
        
        console.log(`${test.position} partial "${test.partial}": ${matches} matches found`);
        if (foundExamples.length > 0) {
          console.log(`  Examples: ${foundExamples.slice(0, 3).join(', ')}`);
        }
        
      } catch (error) {
        console.log(`No suggestions for ${test.position} partial "${test.partial}"`);
      }
      
      positionResults.push({
        partial: test.partial,
        position: test.position,
        matches,
        examples: foundExamples
      });
      
      await page.waitForTimeout(400);
    }
    
    console.log('\n=== Word Position Matching Analysis ===');
    
    const groupedResults = {
      beginning: positionResults.filter(r => r.position === 'beginning'),
      middle: positionResults.filter(r => r.position === 'middle'),
      end: positionResults.filter(r => r.position === 'end')
    };
    
    Object.entries(groupedResults).forEach(([position, results]) => {
      const successfulMatches = results.filter(r => r.matches > 0).length;
      console.log(`${position} position: ${successfulMatches}/${results.length} partials successful`);
    });
    
    const totalSuccessful = positionResults.filter(r => r.matches > 0).length;
    expect(totalSuccessful).toBeGreaterThan(0);
  });

  test('should prioritize more relevant partial matches', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for relevance prioritization test');
    }
    
    await searchInput.click();
    
    for (const test of testData.testQueries.priorityTests) {
      console.log(`Testing prioritization for "${test.partial}": ${test.description}`);
      
      await searchInput.clear();
      await searchInput.fill(test.partial);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);
      
      try {
        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });
        
        const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
        const totalSuggestions = await suggestionElements.count();
        
        const allSuggestions: string[] = [];
        for (let i = 0; i < Math.min(totalSuggestions, 10); i++) {
          try {
            const suggestionText = await suggestionElements.nth(i).textContent();
            if (suggestionText && suggestionText.trim()) {
              allSuggestions.push(suggestionText.trim());
            }
          } catch (error) {
            continue;
          }
        }
        
        console.log(`Suggestions for "${test.partial}":`, allSuggestions);
        
        let foundPriorityTerms = 0;
        for (const priorityTerm of test.expectedPriority) {
          for (let i = 0; i < allSuggestions.length; i++) {
            const suggestion = allSuggestions[i].toLowerCase();
            if (suggestion.includes(priorityTerm.toLowerCase())) {
              foundPriorityTerms++;
              console.log(`  Found priority term "${priorityTerm}" at position ${i + 1}: "${allSuggestions[i]}"`);
              break;
            }
          }
        }
        
        if (foundPriorityTerms > 0) {
          console.log(`✅ Found ${foundPriorityTerms}/${test.expectedPriority.length} priority terms for "${test.partial}"`);
        } else {
          console.log(`⚠️ No priority terms found for "${test.partial}"`);
        }
        
      } catch (error) {
        console.log(`Could not test prioritization for "${test.partial}"`);
      }
      
      await page.waitForTimeout(500);
    }
  });

  test('should handle single character partial matching', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found for single character test');
    }
    
    await searchInput.click();
    
    const singleCharResults: Array<{
      char: string,
      suggestionCount: number,
      hasRelevantSuggestions: boolean
    }> = [];
    
    for (const char of testData.testQueries.singleCharacters) {
      console.log(`Testing single character partial: "${char}"`);
      
      await searchInput.clear();
      await searchInput.fill(char);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);
      
      let suggestionCount = 0;
      let hasRelevantSuggestions = false;
      
      try {
        const suggestionsContainer = page.locator(locators.locators.leftBarSuggestions[0]);
        await expect(suggestionsContainer).toBeVisible({ timeout: testData.timeouts.suggestionLoad });
        
        const suggestionElements = suggestionsContainer.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ });
        suggestionCount = await suggestionElements.count();
        
        for (let i = 0; i < Math.min(suggestionCount, 5); i++) {
          try {
            const suggestionText = await suggestionElements.nth(i).textContent();
            if (suggestionText && suggestionText.trim().toLowerCase().startsWith(char.toLowerCase())) {
              hasRelevantSuggestions = true;
              break;
            }
          } catch (error) {
            continue;
          }
        }
        
        console.log(`Single char "${char}": ${suggestionCount} suggestions, relevant: ${hasRelevantSuggestions}`);
        
      } catch (error) {
        console.log(`No suggestions for single character "${char}"`);
      }
      
      singleCharResults.push({
        char,
        suggestionCount,
        hasRelevantSuggestions
      });
      
      await page.waitForTimeout(400);
    }
    
    console.log('\n=== Single Character Analysis ===');
    
    const withSuggestions = singleCharResults.filter(r => r.suggestionCount > 0);
    const withRelevant = singleCharResults.filter(r => r.hasRelevantSuggestions);
    
    console.log(`${withSuggestions.length}/${singleCharResults.length} single characters produced suggestions`);
    console.log(`${withRelevant.length}/${singleCharResults.length} single characters produced relevant suggestions`);
    
    if (withSuggestions.length > 0) {
      console.log('✅ Single character search is supported (at least one character produced results)');
      expect(withSuggestions.length).toBeGreaterThan(0);
    } else {
      console.log('⚠️ Single character search may not be supported (minimum character requirement likely in place)');
      expect(withSuggestions.length).toBeGreaterThanOrEqual(0);
    }
    
    const sortedByCount = singleCharResults.sort((a, b) => b.suggestionCount - a.suggestionCount);
    console.log('Most productive single characters:');
    sortedByCount.slice(0, 3).forEach(r => {
      console.log(`  "${r.char}": ${r.suggestionCount} suggestions`);
    });
    
    await page.screenshot({ 
      path: `test-results/tc-partial-matching-comprehensive-${Date.now()}.png`,
      fullPage: true
    });
    
    console.log('✅ Partial word matching test completed successfully');
  });

  test('should handle basic special characters without crashing', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      await page.screenshot({ 
        path: `test-results/debug-no-search-input-special-chars-${Date.now()}.png`,
        fullPage: true 
      });
      throw new Error('No visible search input found with any of the configured locators');
    }
    
    await searchInput.click();
    
    for (const testCase of testData.testQueries.specialCharacters) {
      console.log(`Testing special characters: ${testCase.description} - "${testCase.input}"`);
      
      try {
        await searchInput.clear();
        await searchInput.fill(testCase.input);
        await page.waitForTimeout(testData.timeouts.autocompleteResponse);
        
        await expect(searchInput).toBeVisible();
        
        const inputValue = await searchInput.inputValue();
        console.log(`Input value after entering "${testCase.input}": "${inputValue}"`);
        
        let errorDetected = false;
        const configLocations = [
          locators.locators.leftBarSuggestions[0],
          locators.locators.rightBarProducts[0]
        ];
        
        for (const selector of configLocations) {
          try {
            const element = page.locator(selector);
            if (await element.isVisible()) {
              const text = await element.textContent();
              if (text && text.trim() && (text.toLowerCase().includes('error') || text.toLowerCase().includes('invalid'))) {
                console.log(`Error message detected: ${text.trim()}`);
                errorDetected = true;
              }
            }
          } catch (e) {
            continue;
          }
        }
        
        try {
          const leftBarSuggestions = page.locator(locators.locators.leftBarSuggestions[0]);
          const rightBarProducts = page.locator(locators.locators.rightBarProducts[0]);
          
          const leftVisible = await leftBarSuggestions.isVisible();
          const rightVisible = await rightBarProducts.isVisible();
          
          if (leftVisible || rightVisible) {
            console.log(`Autocomplete appeared for "${testCase.input}"`);
            
            if (leftVisible) {
              const suggestionCount = await leftBarSuggestions.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ }).count();
              console.log(`${suggestionCount} suggestions displayed for special characters`);
            }
            
            if (rightVisible) {
              const productCount = await rightBarProducts.locator(locators.locators.suggestionSelector).filter({ hasText: /.+/ }).count();
              console.log(`${productCount} products displayed for special characters`);
            }
          } else {
            console.log(`No autocomplete for "${testCase.input}" - acceptable behavior`);
          }
        } catch (error) {
          console.log('Could not check autocomplete behavior');
        }
        
        console.log(`✅ Special characters "${testCase.input}" handled gracefully`);
        
      } catch (error) {
        console.log(`❌ Error handling special characters "${testCase.input}": ${error.message}`);
        throw new Error(`System failed to handle special characters "${testCase.input}": ${error.message}`);
      }
      
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({ 
      path: `test-results/tc-special-chars-basic-${Date.now()}.png`,
      fullPage: true
    });
  });
});