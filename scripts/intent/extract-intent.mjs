import { parseArgs, isMainModule, redactValue } from '../lib/fs-utils.mjs';
import { toYaml } from '../lib/yaml-lite.mjs';

const SCRIPT_PATTERNS = [
  { lang: 'ta', regex: /\p{Script=Tamil}/u },
  { lang: 'zh', regex: /\p{Script=Han}/u },
  { lang: 'hi', regex: /\p{Script=Devanagari}/u },
  { lang: 'te', regex: /\p{Script=Telugu}/u },
  { lang: 'ml', regex: /\p{Script=Malayalam}/u }
];

const TANGLISH_MARKERS = /\b(pannu|pannanum|pannunga|panna|venum|aagala|aagudhu|aachu|irukku|illa|kudu|kudunga|mathu|mathanum|konjam|ella|ellam|podu|paaru|sollu|namma|oru|la|oda|um)\b/i;

const SECRET_LIKE_PATTERNS = [
  /\b(?:sk-[a-zA-Z0-9_-]{12,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{20,})\b/g,
  /\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['"]?([^\s'"]{6,})['"]?/gi
];

const TYPO_NORMALIZATION = [
  [/\bsubscir?ption|suscription|subscrption\b/gi, 'subscription'],
  [/\bprcing|pricng|priceing\b/gi, 'pricing'],
  [/\bpaymet|payemnt|paymnt\b/gi, 'payment'],
  [/\bresponisve|resposive|reponsive\b/gi, 'responsive'],
  [/\bsecruity|securty\b/gi, 'security'],
  [/\bfoter|footr\b/gi, 'footer'],
  [/\bauthetication|authentcation|authntication\b/gi, 'authentication'],
  [/\bdahboard|dashbord\b/gi, 'dashboard']
];

const TASK_RULES = [
  {
    type: 'new_project',
    mode: 'BOOTSTRAP',
    workflow: 'workflows/new-project.md',
    regex: /\b(new project|from scratch|create an app|build a new|bootstrap|scaffold|greenfield)\b|புதிய\s*செயலி|புதிய\s*திட்டம்|नया प्रोजेक्ट|从零|新建项目|కొత్త ప్రాజెక్ట్|പുതിയ പ്രോജക്ട്/iu
  },
  {
    type: 'security_audit',
    mode: 'AUDIT',
    workflow: 'workflows/security-audit.md',
    regex: /\b(security audit|sec check|audit\b|vulnerab|owasp|secret scan|leak scan|pii scan)\b|सुरक्षा ऑडिट|安全审计/iu
  },
  {
    type: 'codebase_understanding',
    mode: 'AUDIT',
    workflow: 'workflows/codebase-understanding.md',
    regex: /\b(understand|explain|architecture|walkthrough|map codebase|repo overview|knowledge graph|how does .* work)\b|புரிந்து|समझ|架构|అర్థం|മനസ്സിലാക്ക/iu
  },
  {
    type: 'reference_recreation',
    mode: 'MAINTAIN',
    workflow: 'workflows/reference-recreation.md',
    regex: /\b(clone|recreate|reference site|reference app|reverse engineer|binary|apk|electron app|compare with)\b|https?:\/\/\S+|反编译|仿照/iu
  },
  {
    type: 'bug_fix',
    mode: 'MAINTAIN',
    workflow: 'workflows/bug-fixing.md',
    regex: /\b(bug|fix|broken|crash|error|fail|failing|not working|work aagala|break aagudhu|issue|sari pannu|regression)\b|சரி\s*செய்|பழுது|ठीक|फिक्स|बग|खराब|修复|报错|崩溃|సరిచేయి|శരിയാക്ക/iu
  },
  {
    type: 'feature_update',
    mode: 'MAINTAIN',
    workflow: 'workflows/feature-development.md',
    regex: /\b(update|change|modify|upgrade|sync|replace|rename|mathu|mathanum|update pannu|update pannanum)\b|மாற்று|புதுப்பி|अपडेट|बदल|更新|修改|అప్డేట్|അപ്ഡേറ്റ്/iu
  },
  {
    type: 'feature_add',
    mode: 'MAINTAIN',
    workflow: 'workflows/feature-development.md',
    regex: /\b(add|implement|create|enable|support|integrate|add pannu|add pannanum|venum|build)\b|சேர்|இணை|जोड़ें|जोड़|ऐड|添加|新增|实现|జోడించు|ചേർക്ക/iu
  },
  {
    type: 'uiux_improvement',
    mode: 'MAINTAIN',
    workflow: 'workflows/uiux-improvement.md',
    regex: /\b(ui|ux|responsive|mobile|viewport|layout|contrast|css|tailwind|design|dark mode|theme|navbar|overflow|accessibility|a11y|wcag)\b|மொபைல்|வடிவமைப்பு|रेस्पॉन्सिव|मोबाइल|डिज़ाइन|响应式|移动端|界面|对比度|మొబైల్|മൊബൈൽ/iu
  },
  {
    type: 'security_audit',
    mode: 'AUDIT',
    workflow: 'workflows/security-audit.md',
    regex: /\b(security|secret|api key|pii|xss|sqli|injection|permission)\b|பாதுகாப்பு|सुरक्षा|安全|漏洞|密钥|భద్రత|సుരക്ഷ/iu
  }
];

const SURFACE_RULES = [
  { id: 'pricing_monthly', label: 'Add or update monthly subscription plan', regex: /\bmonthly\b|மாதாந்திர|महीना|मासिक|月付|每月|నెలవారీ|മാസിക/iu, tier: 'mandatory', verify: 'integration_test' },
  { id: 'pricing_yearly', label: 'Add or update yearly subscription plan', regex: /\byearly|annual\b|ஆண்டு|वार्षिक|सालाना|年付|每年|年度|వార్షిక|വാർഷിക/iu, tier: 'mandatory', verify: 'integration_test' },
  { id: 'pricing_page', label: 'Update pricing page and plan display', regex: /\bpricing|plan|subscription|billing\b|விலை|திட்டம்|कीमत|प्लान|प्राइसिंग|价格|定价|订阅|ధర|വില/iu, tier: 'mandatory', verify: 'consistency_audit' },
  { id: 'footer', label: 'Update footer references consistently', regex: /\bfooter\b|அடிக்குறிப்பு|फुटर|页脚|ఫుటర్|ഫൂട്ടർ/iu, tier: 'mandatory', verify: 'consistency_audit' },
  { id: 'faq', label: 'Update FAQ references consistently', regex: /\bfaq\b|அடிக்கடி|常见问题/iu, tier: 'implied_consistency', verify: 'consistency_audit' },
  { id: 'seo', label: 'Update SEO metadata and structured data', regex: /\bseo|metadata|meta tag|opengraph\b/iu, tier: 'implied_consistency', verify: 'consistency_audit' },
  { id: 'email_templates', label: 'Review related email/receipt templates', regex: /\bemail|invoice|receipt\b|மின்னஞ்சல்|ईमेल|邮件/iu, tier: 'implied_consistency', verify: 'manual_review' },
  { id: 'backend_api', label: 'Implement or update backend API and validation', regex: /\bapi|backend|server|endpoint|route|webhook|billing logic|validation\b|சர்வர்|接口|后端|API/iu, tier: 'mandatory', verify: 'integration_test' },
  { id: 'database', label: 'Update database schema/persistence safely', regex: /\bdatabase|db|schema|migration|persist|mongo|postgres|sql|prisma\b|தரவுத்தளம்|डेटाबेस|数据库/iu, tier: 'mandatory', verify: 'integration_test' },
  { id: 'auth', label: 'Implement or fix authentication and role authorization', regex: /\bauth|login|signin|signup|jwt|session|role|rbac|permission|password\b|உள்நுழை|लॉगिन|登录|认证|权限|లాగిన్|ലോഗിൻ/iu, tier: 'mandatory', verify: 'security_scan' },
  { id: 'responsive', label: 'Verify responsive layout across 320px-1440px viewports', regex: /\bresponsive|mobile|tablet|desktop|overflow|viewport|layout|contrast\b|மொபைல்|मोबाइल|响应式|移动端|对比度|మొబైల్|മൊബൈൽ/iu, tier: 'mandatory', verify: 'responsive_audit' },
  { id: 'security_check', label: 'Run security, secret, PII, and authorization audit', regex: /\bsecurity|secret|api key|pii|owasp|vulnerab|leak|audit\b|பாதுகாப்பு|सुरक्षा|安全|审计|漏洞|భద్రత|సుരക്ഷ/iu, tier: 'mandatory', verify: 'security_scan' },
  { id: 'user_management', label: 'Implement user management CRUD and access controls', regex: /\buser management|users?|crud|profile\b|பயனர்|यूज़र|用户/iu, tier: 'mandatory', verify: 'integration_test' },
  { id: 'optional_docs', label: 'Update documentation (optional unless requested)', regex: /\boptional\b.*\b(doc|readme|comment)\b|\bif possible\b|\bnice to have\b|கூடுதலாக|वैकल्पिक|可选/iu, tier: 'optional', verify: 'manual_review' }
];

export function redactPromptSecrets(text) {
  let out = String(text || '');
  out = out.replace(SECRET_LIKE_PATTERNS[0], (match) => redactValue(match));
  out = out.replace(SECRET_LIKE_PATTERNS[1], (full, secret) => full.replace(secret, redactValue(secret)));
  return out;
}

export function detectLanguages(text) {
  const langs = [];
  for (const { lang, regex } of SCRIPT_PATTERNS) {
    if (regex.test(text)) langs.push(lang);
  }
  const hasLatin = /[A-Za-z]/.test(text);
  const hasTanglish = TANGLISH_MARKERS.test(text);
  if (hasTanglish && !langs.includes('ta')) {
    langs.push('tanglish');
  }
  if (hasLatin) {
    langs.push('en');
  }
  if (langs.length === 0) return { languages: ['unknown'], isMixed: false };
  return {
    languages: langs,
    isMixed: langs.length > 1
  };
}

export function normalizePromptTypos(text) {
  const applied = [];
  let normalized = text;
  for (const [pattern, replacement] of TYPO_NORMALIZATION) {
    if (pattern.test(normalized)) {
      applied.push({ pattern: pattern.source, replacement });
      normalized = normalized.replace(pattern, replacement);
    }
  }
  return { normalized, typosCorrected: applied };
}

export function extractIntent(rawPrompt) {
  const safeOriginal = redactPromptSecrets(String(rawPrompt || '').trim());
  const { normalized, typosCorrected } = normalizePromptTypos(safeOriginal);
  const { languages, isMixed } = detectLanguages(normalized);

  // Detect task type & mode
  let matchedTask = {
    type: 'feature_update',
    mode: 'MAINTAIN',
    workflow: 'workflows/feature-development.md'
  };
  for (const rule of TASK_RULES) {
    if (rule.regex.test(normalized)) {
      matchedTask = { type: rule.type, mode: rule.mode, workflow: rule.workflow };
      break;
    }
  }

  const requirements = [];
  const seenLabels = new Set();
  for (const rule of SURFACE_RULES) {
    if (rule.regex.test(normalized) && !seenLabels.has(rule.id)) {
      seenLabels.add(rule.id);
      requirements.push({
        id: `REQ-${String(requirements.length + 1).padStart(3, '0')}`,
        key: rule.id,
        description: rule.label,
        tier: rule.tier,
        status: 'PENDING',
        verification_method: rule.verify
      });
    }
  }

  // Implied consistency expansion for pricing/subscription updates
  const touchesPricing = seenLabels.has('pricing_monthly') || seenLabels.has('pricing_yearly') || seenLabels.has('pricing_page');
  if (touchesPricing) {
    const implied = [
      { key: 'pricing_api', label: 'Verify subscription/pricing backend API and billing logic', verify: 'integration_test' },
      { key: 'pricing_footer', label: 'Verify footer pricing references match source of truth', verify: 'consistency_audit' },
      { key: 'pricing_faq', label: 'Verify FAQ pricing references match source of truth', verify: 'consistency_audit' },
      { key: 'pricing_seo', label: 'Verify SEO metadata pricing references match source of truth', verify: 'consistency_audit' }
    ];
    for (const item of implied) {
      const existsAlready =
        (item.key === 'pricing_footer' && seenLabels.has('footer')) ||
        (item.key === 'pricing_faq' && seenLabels.has('faq')) ||
        (item.key === 'pricing_seo' && seenLabels.has('seo')) ||
        (item.key === 'pricing_api' && seenLabels.has('backend_api'));
      if (!existsAlready) {
        requirements.push({
          id: `REQ-${String(requirements.length + 1).padStart(3, '0')}`,
          key: item.key,
          description: item.label,
          tier: 'implied_consistency',
          status: 'PENDING',
          verification_method: item.verify
        });
      }
    }
  }

  // Fallback when prompt is short or incomplete
  if (requirements.length === 0 && safeOriginal.length > 0) {
    requirements.push({
      id: 'REQ-001',
      key: 'core_request',
      description: `Fulfill core request: ${safeOriginal.slice(0, 140)}`,
      tier: 'mandatory',
      status: 'PENDING',
      verification_method: matchedTask.mode === 'AUDIT' ? 'manual_review' : 'regression_test'
    });
  }

  // Flag genuine ambiguities (never invent pricing/billing/legal numbers)
  const ambiguities = [];
  if (safeOriginal.length < 18) {
    ambiguities.push('Prompt is very brief; confirm exact scope, affected pages/APIs, and expected behavior before destructive edits.');
  }
  if (touchesPricing && !/[$₹€£¥]\s?\d+|\b\d+\s*(usd|inr|eur|gbp|rs|dollars?|rupees?)\b/i.test(normalized)) {
    ambiguities.push('Pricing/subscription amounts and currency were not specified; do not invent real billing prices.');
  }
  if (seenLabels.has('auth') && /\brole|rbac|admin|permission\b/i.test(normalized) && !/\b(admin|member|user|viewer|editor|owner)\b/i.test(normalized)) {
    ambiguities.push('Specific role names and permission matrix were not enumerated; inspect existing auth config first.');
  }
  if (matchedTask.type === 'reference_recreation' && !/https?:\/\/\S+|\.(exe|apk|asar|zip|app|dll|so)\b/i.test(normalized)) {
    ambiguities.push('Reference target URL or artifact path was not provided.');
  }

  const acceptanceCriteria = [];
  if (requirements.some((r) => r.tier === 'mandatory')) {
    acceptanceCriteria.push('All mandatory requirements are implemented and verified with evidence');
  }
  if (requirements.some((r) => r.tier === 'implied_consistency')) {
    acceptanceCriteria.push('Related shared data and cross-project references remain consistent');
  }
  if (seenLabels.has('responsive') || matchedTask.type === 'uiux_improvement') {
    acceptanceCriteria.push('Responsive behavior verified across 320px, 375px, 430px, 768px, 1024px, and 1440px (or runtime rendering disclosed as NOT_VERIFIED)');
  }
  if (seenLabels.has('security_check') || seenLabels.has('auth')) {
    acceptanceCriteria.push('No unredacted secrets, exposed PII, or authorization weaknesses introduced');
  }
  if (acceptanceCriteria.length === 0) {
    acceptanceCriteria.push('Requested task verified without breaking existing features');
  }

  return {
    task: {
      type: matchedTask.type,
      mode: matchedTask.mode,
      recommended_workflow: matchedTask.workflow,
      source_languages: languages,
      mixed_language: isMixed,
      original_prompt_redacted: safeOriginal.slice(0, 300),
      typos_normalized: typosCorrected.length
    },
    requirements,
    constraints: {
      preserve_existing_architecture: matchedTask.mode !== 'BOOTSTRAP',
      preserve_existing_features: matchedTask.mode !== 'BOOTSTRAP',
      preserve_uncommitted_changes: true,
      respond_in_user_language: true,
      max_repair_rounds: 3
    },
    ambiguities,
    acceptance_criteria: acceptanceCriteria
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const text = args.flags.text || args._.join(' ');
  const format = args.flags.format || 'yaml';
  if (!text) {
    console.error('Usage: node scripts/intent/extract-intent.mjs --text "<prompt>" [--format yaml|json]');
    process.exit(1);
  }
  const result = extractIntent(String(text));
  if (format === 'json') {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(toYaml(result));
  }
}
