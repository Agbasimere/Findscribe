/** Shared ESLint config for FindScribe packages. */
module.exports = {
  root: false,
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
  },
  ignorePatterns: ["dist", "node_modules", ".next", "coverage"],
};
