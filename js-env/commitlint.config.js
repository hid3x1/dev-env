export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Scopes name an area of the repository (deps, ci, devcontainer, lefthook ...).
    'scope-case': [2, 'always', 'kebab-case'],
    // Summaries are written in Japanese, where a sentence ends with "。" rather than ".".
    'subject-full-stop': [2, 'never', '。'],
    // Japanese prose has no spaces to wrap at, and footers carry URLs and trailers.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
