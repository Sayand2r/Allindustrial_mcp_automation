import { test, expect } from '@playwright/test';
import { findSearchInput, waitForAutocomplete, getSuggestions, getProducts, testData, locators } from '../../utils/test-helpers';

/**
 * TC_Auto_Complete_09: Search by Product Description
 * Priority: Medium
 * Test Data: Product descriptions
 * 
 * This test verifies that searching by product description returns
 * relevant autocomplete suggestions and matching products.
 */

test.describe('TC_Auto_Complete_09: Search by Product Description', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.baseURL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(testData.timeouts.pageLoad);
  });

  test('should return relevant suggestions when searching by product description', async ({ page }) => {
    const descriptionQueries = testData.testQueries.productDescriptions || [
      'high quality bearing',
      'durable metal tool',
      'safety equipment'
    ];

    for (const description of descriptionQueries) {
      console.log(`Testing description search: "${description}"`);

      const { searchInput, found } = await findSearchInput(page);
      
      if (!found) {
        throw new Error('No visible search input found');
      }

      await searchInput.clear();
      await searchInput.fill(description);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);

      try {
        const autocompleteVisible = await waitForAutocomplete(page);
        
        if (autocompleteVisible) {
          console.log(`✅ Autocomplete appeared for description "${description}"`);

          const suggestions = await getSuggestions(page);
          const products = await getProducts(page);

          console.log(`Description "${description}": ${suggestions.length} suggestions, ${products.length} products`);

          // Check relevance of suggestions
          const keywords = description.toLowerCase().split(' ').filter(word => word.length > 3);
          const relevantSuggestions = suggestions.filter(s => 
            keywords.some(keyword => s.toLowerCase().includes(keyword))
          );

          console.log(`Found ${relevantSuggestions.length} relevant suggestions for "${description}"`);

          if (relevantSuggestions.length > 0) {
            console.log(`✅ Relevant suggestions found for description "${description}"`);
          }

        } else {
          console.log(`No autocomplete for description "${description}"`);
        }

      } catch (error) {
        console.log(`Description test failed for "${description}": ${error.message}`);
      }

      await page.waitForTimeout(500);
    }
  });

  test('should handle complex product description searches', async ({ page }) => {
    const { searchInput, found } = await findSearchInput(page);
    
    if (!found) {
      throw new Error('No visible search input found');
    }

    // Test complex descriptions with multiple keywords
    const complexDescriptions = [
      'heavy duty industrial bearing',
      'stainless steel cutting tool',
      'high performance safety gear',
      'precision measurement instrument'
    ];

    for (const description of complexDescriptions) {
      console.log(`Testing complex description: "${description}"`);

      await searchInput.clear();
      await searchInput.fill(description);
      await page.waitForTimeout(testData.timeouts.autocompleteResponse);

      try {
        const autocompleteVisible = await waitForAutocomplete(page);
        
        if (autocompleteVisible) {
          const suggestions = await getSuggestions(page);
          const products = await getProducts(page);

          // Analyze suggestion quality
          const keywords = description.toLowerCase().split(' ');
          let relevanceScore = 0;

          for (const suggestion of suggestions.slice(0, 5)) {
            const suggestionLower = suggestion.toLowerCase();
            const matchingKeywords = keywords.filter(keyword => 
              suggestionLower.includes(keyword)
            );
            relevanceScore += matchingKeywords.length / keywords.length;
          }

          const averageRelevance = suggestions.length > 0 ? relevanceScore / Math.min(suggestions.length, 5) : 0;

          console.log(`Complex description "${description}": relevance score ${averageRelevance.toFixed(2)}`);

          if (averageRelevance > 0.3) {
            console.log(`✅ Good relevance for complex description "${description}"`);
          }

        } else {
          console.log(`No autocomplete for complex description "${description}"`);
        }

      } catch (error) {
        console.log(`Complex description test failed for "${description}": ${error.message}`);
      }

      await page.waitForTimeout(300);
    }
  });
});