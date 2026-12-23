/**
 * Count clicks on any `data-track-book-cta` link. BookCta loads this, and so
 * does PostLayout: it renders the post body to a string, which drops the
 * scripts of components inside the body (BookLaunchCta, a BookCta in MDX).
 */
import { onPageLoad } from './on-page-load';
import { track } from './track';

onPageLoad(() => {
  document.querySelectorAll('[data-track-book-cta]').forEach((link) => {
    link.addEventListener('click', () => track('book-cta'));
  });
});
