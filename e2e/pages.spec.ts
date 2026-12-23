import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { 
  checkCommonElements, 
  checkNavigation, 
  checkFooter,
  waitForPageReady 
} from './helpers';

test.describe('Static Pages', () => {
  const pages = [
    { url: '/about/', name: 'About' },
    { url: '/contact/', name: 'Contact' },
    { url: '/other-recommended-reading/', name: 'Other Recommended Reading' },
  ];

  pages.forEach(({ url, name }) => {
    test.describe(name, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(url);
        await waitForPageReady(page);
      });

      test('should load successfully', async ({ page }) => {
        await checkCommonElements(page);
      });

      test('should have navigation and footer', async ({ page }) => {
        await checkNavigation(page);
        await checkFooter(page);
      });

      test('should have meaningful content', async ({ page }) => {
        // Use .first() to get the main content area (handles both main and article)
        const content = await page.locator('main, article, .content').first().textContent();
        expect(content).toBeTruthy();
        expect(content!.length).toBeGreaterThan(50);
      });

      test('should have proper title', async ({ page }) => {
        await expect(page).toHaveTitle(/.+/);
      });
    });
  });
});

test.describe('About Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about/');
    await waitForPageReady(page);
  });

  test('should contain bio information', async ({ page }) => {
    const content = await page.textContent('body');
    
    // Should contain some bio-related content
    const hasBioContent = 
      content?.includes('work') ||
      content?.includes('developer') ||
      content?.includes('engineer') ||
      content?.includes('open source');
    
    expect(hasBioContent).toBeTruthy();
  });

  test('should have social links', async ({ page }) => {
    const socialLinks = page.locator('a[href*="twitter"], a[href*="github"], a[href*="linkedin"]');
    const count = await socialLinks.count();
    
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Contact Page', () => {
  test('should have contact information or form', async ({ page }) => {
    await page.goto('/contact/');
    await waitForPageReady(page);
    
    // Check for email link or contact form
    const emailLink = page.locator('a[href^="mailto:"]');
    const contactForm = page.locator('form');
    
    const hasEmail = await emailLink.count() > 0;
    const hasForm = await contactForm.count() > 0;
    
    expect(hasEmail || hasForm).toBeTruthy();
  });
});

test.describe('Other Recommended Reading Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/other-recommended-reading/');
    await waitForPageReady(page);
  });

  test('should display book recommendations', async ({ page }) => {
    const content = await page.textContent('body');
    
    // Should contain book-related content
    const hasBookContent = 
      content?.includes('book') ||
      content?.includes('reading') ||
      content?.includes('recommend');
    
    expect(hasBookContent).toBeTruthy();
  });

  test('should have book categories', async ({ page }) => {
    // Check for some expected category headings
    const categories = page.locator('h3');
    const count = await categories.count();
    
    expect(count).toBeGreaterThan(0);
  });

  test('should have Amazon affiliate links', async ({ page }) => {
    // Check for Amazon links with affiliate tag
    const amazonLinks = page.locator('a[href*="amazon.com"]');
    const count = await amazonLinks.count();
    
    expect(count).toBeGreaterThan(0);
    
    // Verify affiliate tag is present
    const firstLink = amazonLinks.first();
    const href = await firstLink.getAttribute('href');
    expect(href).toContain('tag=benbalter07-20');
  });

  test('should promote Open and Async once', async ({ page }) => {
    const card = page.locator('.book-cta-inline');
    await expect(card).toHaveCount(1);
    await expect(card).toContainText('I wrote one, too.');
    await expect(card.getByRole('link')).toHaveAttribute('href', /^https:\/\/open-and-async\.com\//);
  });

  test('should display book images', async ({ page }) => {
    const bookImages = page.locator('img[alt]');
    const count = await bookImages.count();
    
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Book launch panel', () => {
  for (const width of [390, 768, 1280]) {
    test(`should fit its content at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/2026/07/21/open-and-async/');
      await waitForPageReady(page);
      const panel = page.locator('.book-launch-cta');
      await expect(panel).toContainText('Open and Async');
      // The panel hides its overflow, so clipped text never widens the page.
      const clipped = await panel.evaluate((el) => {
        // Screen reader labels are hidden, so where their text would end doesn't matter.
        el.querySelectorAll('.sr-only').forEach((label) => label.remove());
        const right = el.getBoundingClientRect().right;
        return [...el.querySelectorAll('p, a')].filter((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return range.getBoundingClientRect().right > right || node.getBoundingClientRect().right > right;
        }).length;
      });
      expect(clipped).toBe(0);
    });
  }
});

test.describe('Other Recommended Reading Redirects', () => {
  // Built file: these rules come from the page's redirect_from front matter.
  const readRedirects = () => readFileSync(resolve(process.cwd(), 'dist-astro/_redirects'), 'utf-8');

  const oldUrls = [
    '/books/',
    '/books-for-geeks/',
    '/recommended-reading/',
  ];

  oldUrls.forEach((url) => {
    test(`should redirect from ${url} to /other-recommended-reading`, () => {
      expect(readRedirects()).toContain(`${url} /other-recommended-reading/ 301`);
    });
  });
});
