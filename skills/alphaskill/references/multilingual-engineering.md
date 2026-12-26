# Multilingual Engineering

Users may write in Tamil, Tanglish (Tamil in Latin script), English, Chinese, Hindi, Telugu, Malayalam, or any mixed-language combination—including colloquial phrasing, typos, voice-to-text errors, and incomplete sentences.

## Rules

1. **Preserve original meaning, never force English input.** Translate internally to normalized, English-keyed YAML requirements while retaining an `original_prompt` snippet (redacting any accidental secrets/PII before writing to disk).
2. **Handle code-switching accurately.** Technical nouns in Latin script mixed with regional grammar (e.g., `"monthly yearly subscription add pannu, footer pricing-um update pannanum"`, `"pricing page में वार्षिक प्लान जोड़ें"`) must retain every technical action and affected surface.
3. **Normalize colloquial & typo forms without inventing scope.**
   - Examples: `"fix pannu"` / `"sari pannu"` -> `bug_fix`; `"mobile la break aagudhu"` -> responsive layout defect; `"login work aagala"` -> auth bug investigation; `"sec check"` -> `security_audit`.
   - Flag uncertain typos (e.g., `"paymet"` vs `"payout"`, ambiguous plan names) as `ambiguities` instead of guessing destructive logic.
4. **Keep technical artifacts consistent.** Code identifiers, YAML keys, file paths, API routes, test names, and verification states (`PASS`, `FAIL`, `BLOCKED`, `NOT_VERIFIED`) stay consistent and machine-readable (follow repository language conventions for UI strings).
5. **Respond in the user's preferred language.** If the prompt was in Tamil/Tanglish/Hindi/Chinese/Telugu/Malayalam, deliver the concise user-facing summary in that language (or bilingual technical labels when clearer), preserving exact technical identifiers and status codes.
6. **Do not translate user-facing product copy unasked.** Only change copy/locales in the app when explicitly requested or clearly required by i18n keys.

## Script & Token Detection Hints

| Language / Style | Detection Signals | Common Engineering Intents |
| :--- | :--- | :--- |
| Tamil | Unicode `\p{Script=Tamil}` | சேர்/இணை (add), மாற்று/புதுப்பி (update), சரி செய் (fix), பாதுகாப்பு (security), சோதனை (test) |
| Tanglish | Latin text + markers like `pannu`, `venum`, `aagala`, `irukku`, `illa`, `kudu`, `mathu`, `konjam`, `ella` | `add pannu`, `fix pannu`, `update pannanum`, `check pannu`, `mobile la`, `api work aagala` |
| Chinese | Unicode `\p{Script=Han}` | 添加/新增 (add), 更新/修改 (update), 修复 (fix), 安全/审计 (security), 响应式/移动端 (responsive), 页脚 (footer) |
| Hindi | Unicode `\p{Script=Devanagari}` | जोड़ें/ऐड (add), अपडेट/बदलें (update), ठीक/फिक्स (fix), सुरक्षा (security), फुटर (footer), कीमत/प्लान (pricing) |
| Telugu | Unicode `\p{Script=Telugu}` | జోడించు/చేర్చు (add), అప్డేట్/మార్చు (update), సరిచేయి (fix), భద్రత (security) |
| Malayalam | Unicode `\p{Script=Malayalam}` | ചേർക്കുക (add), അപ്ഡേറ്റ്/മാറ്റുക (update), ശരിയാക്കുക (fix), സുരക്ഷ (security) |
| Mixed | Any combination of 2+ scripts or Tanglish + English | Union all detected intents and affected surfaces; deduplicate carefully |

## Automated Extraction

```bash
node scripts/intent/extract-intent.mjs --text "<prompt>" --format yaml
```
