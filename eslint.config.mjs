import nextVitals from "eslint-config-next/core-web-vitals";

// Правила готовности к React Compiler подключаем с его отдельной миграцией.
const nextCompatibility = nextVitals.map((preset) => {
  if (!preset.rules) return preset;
  const rules = Object.entries(preset.rules).filter(
    ([rule]) =>
      !rule.startsWith("react-hooks/") ||
      rule === "react-hooks/rules-of-hooks" ||
      rule === "react-hooks/exhaustive-deps",
  );
  return { ...preset, rules: Object.fromEntries(rules) };
});

const eslintConfig = [
  {
    // Сборочные артефакты. Раньше их отсекал `next lint`, после перехода
    // на eslint CLI список задаётся явно.
    ignores: [".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"],
  },
  ...nextCompatibility,
];

export default eslintConfig;
