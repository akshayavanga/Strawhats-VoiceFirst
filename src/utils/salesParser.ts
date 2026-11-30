import {
  Customer,
  InventoryItem,
  Language,
  ParsedVoiceCommand,
  ParsedVoiceSale,
  PaymentMode,
} from '../types';
import { getProductDisplayName, pickLang } from '../i18n/translations';

const PRODUCT_DICTIONARY = [
  { key: 'Refined Sugar', regex: /(చక్కెర|పంచదార|షుగర్|चीनी|शक्कर|chini|shakkar|sugar)/i },
  {
    key: 'Premium Toor Dal',
    regex: /(కందిపప్పు|కంది పప్పు|తోర్ దాల్|तूर दाल|अरहर दाल|toor dal|arhar dal|toor|tuar dal)/i,
  },
  {
    key: 'Freedom Sunflower Oil (1L)',
    regex: /(సన్‌ఫ్లవర్ నూనె|సన్ ఫ్లవర్ నూనె|ఆయిల్|నూనె|सनफ्लावर तेल|सूरजमुखी तेल|खाने का तेल|तेल|sunflower oil|cooking oil|tel|oil)/i,
  },
  {
    key: 'Sona Masoori Rice (25kg)',
    regex: /(సోనా మసూరి|సోనా మసూరి బియ్యం|బియ్యం|రైస్|सोना मसूरी चावल|सोना मसूरी|चावल|chawal|rice)/i,
  },
  {
    key: 'Aashirvaad Atta (5kg)',
    regex: /(గోధుమ పిండి|ఆశీర్వాద్|పిండి|आशीर्वाद आटा|गेहूं का आटा|आटा|atta|aata|wheat flour)/i,
  },
  { key: 'Vijaya Pure Ghee (500ml)', regex: /(విజయ నెయ్యి|నెయ్యి|గీ|विजया शुद्ध घी|शुद्ध घी|घी|ghee)/i },
  { key: 'Tata Iodized Salt (1kg)', regex: /(టాటా ఉప్పు|ఉప్పు|टाटा आयोडीन नमक|टाटा नमक|नमक|namak|salt)/i },
  {
    key: 'Peanuts (Groundnuts)',
    regex: /(వేరుశనగలు|వేరుశనగ గుళ్ళు|పల్లీలు|मूंगफली दाना|मूंगफली|moongfali|mungfali|peanuts|groundnut)/i,
  },
  { key: 'Tea Powder', regex: /(టీ పొడి|టీపొడి|టీ|चाय पत्ती|चाय पाउडर|चाय|chai patti|chai|tea powder|tea)/i },
  { key: 'Milk', regex: /(పాలు|दूध|doodh|dudh|milk)/i },
];

const DEV_INDEP_VOWELS: Record<string, string> = {
  'अ': 'a',
  'आ': 'aa',
  'इ': 'i',
  'ई': 'ee',
  'उ': 'u',
  'ऊ': 'oo',
  'ऋ': 'ri',
  'ए': 'e',
  'ऐ': 'ai',
  'ओ': 'o',
  'औ': 'au',
};

const DEV_CONSONANTS: Record<string, string> = {
  'क': 'k',
  'ख': 'kh',
  'ग': 'g',
  'घ': 'gh',
  'ङ': 'ng',
  'च': 'ch',
  'छ': 'chh',
  'ज': 'j',
  'झ': 'jh',
  'ञ': 'ny',
  'ट': 't',
  'ठ': 'th',
  'ड': 'd',
  'ढ': 'dh',
  'ण': 'n',
  'त': 't',
  'थ': 'th',
  'द': 'd',
  'ध': 'dh',
  'न': 'n',
  'प': 'p',
  'फ': 'ph',
  'ब': 'b',
  'भ': 'bh',
  'म': 'm',
  'य': 'y',
  'र': 'r',
  'ल': 'l',
  'व': 'v',
  'श': 'sh',
  'ष': 'sh',
  'स': 's',
  'ह': 'h',
  'क़': 'q',
  'ख़': 'kh',
  'ग़': 'gh',
  'ज़': 'z',
  'ड़': 'd',
  'ढ़': 'dh',
  'फ़': 'f',
};

const DEV_MATRAS: Record<string, string> = {
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'u',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ं': 'n',
  'ँ': 'n',
  'ः': 'h',
};

function devanagariToLatin(input: string): string {
  const chars = Array.from(input);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (DEV_INDEP_VOWELS[ch]) {
      out += DEV_INDEP_VOWELS[ch];
      continue;
    }
    if (DEV_CONSONANTS[ch]) {
      if (ch === 'श' && chars[i + 1] === '्' && chars[i + 2] === 'र') {
        out += 'sr';
        i += 2;
        const afterSr = chars[i + 1];
        if (!afterSr || (afterSr !== '्' && !DEV_MATRAS[afterSr] && !/\s/.test(afterSr))) {
          if (afterSr && DEV_CONSONANTS[afterSr]) out += 'a';
        }
        continue;
      }
      out += DEV_CONSONANTS[ch];
      const next = chars[i + 1];
      if (next === '्') {
        i += 1;
      } else if (next && DEV_MATRAS[next]) {
        // Matra handled in next iteration
      } else if (next && (DEV_CONSONANTS[next] || DEV_INDEP_VOWELS[next])) {
        out += 'a';
      }
      continue;
    }
    if (DEV_MATRAS[ch]) {
      out += DEV_MATRAS[ch];
      continue;
    }
    if (ch === '्' || ch === '़') {
      continue;
    }
    out += ch;
  }
  return out.toLowerCase();
}

export function matchInventoryProduct(
  query: string,
  inventory: InventoryItem[]
): InventoryItem | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;

  const direct = inventory.find((item) => {
    const names = [item.name, item.nameEn || '', item.nameTe || '', item.nameHi || ''].map((n) =>
      n.toLowerCase()
    );
    return names.some((n) => n && (n === q || n.includes(q) || q.includes(n)));
  });
  if (direct) return direct;

  const tokens = q
    .replace(/[()₹.,?]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !/^\d+(kg|g|l|ml)$/.test(t));

  if (tokens.length > 0) {
    const tokenMatch = inventory.find((item) => {
      const combined = `${item.name} ${item.nameEn || ''} ${item.nameTe || ''} ${item.nameHi || ''}`.toLowerCase();
      return tokens.some((tok) => tok.length >= 3 && combined.includes(tok));
    });
    if (tokenMatch) return tokenMatch;
  }

  for (const entry of PRODUCT_DICTIONARY) {
    if (entry.regex.test(query)) {
      const found = inventory.find((item) => {
        const combined = `${item.name} ${item.nameEn || ''} ${item.nameTe || ''} ${item.nameHi || ''}`.toLowerCase();
        return combined.includes(entry.key.toLowerCase()) || entry.regex.test(combined);
      });
      if (found) return found;
    }
  }

  return undefined;
}

export function matchCustomer(query: string, customers: Customer[]): Customer | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const transliteratedQ = /[\u0900-\u097F]/.test(q) ? devanagariToLatin(q) : q;

  // Check full name or name parts (e.g. "రాము", "Ramu", "రమేష్", "Ramesh", "रमेश", "रामू")
  const tokens = q
    .replace(/[()₹.,?]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const latinTokens = transliteratedQ
    .replace(/[()₹.,?]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const honorifics = new Set([
    'garu',
    'గారు',
    'గారికి',
    'akka',
    'reddy',
    'kumar',
    'ji',
    'bhai',
    'जी',
    'भाई',
  ]);

  for (const c of customers) {
    const cleanName = c.name.toLowerCase();
    const parts = cleanName
      .replace(/[()]/g, ' ')
      .split(/\s+/)
      .filter((p) => p.length >= 3 && !honorifics.has(p));

    if (
      parts.some((p) => q.includes(p) || transliteratedQ.includes(p)) ||
      tokens.some((t) => cleanName.includes(t) && t.length >= 3) ||
      latinTokens.some((t) => cleanName.includes(t))
    ) {
      return c;
    }
  }
  return undefined;
}

export function parseVoiceCommand(
  rawText: string,
  inventory: InventoryItem[],
  customers: Customer[],
  lang: Language
): ParsedVoiceCommand | null {
  if (!rawText || !rawText.trim()) return null;
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // 1. Check for Stock Query intent
  const isStockQuery =
    /(స్టాక్|నిల్వ|ఎంత మిగిలింది|తక్కువ ఉన్న|स्टॉक|भंडार|कितना बचा|कितना उपलब्ध|कम स्टॉक|कम सामान|stock|inventory|available|low stock|how much.*left)/i.test(
      lower
    ) &&
    !/(అమ్మకం|అమ్మాను|బాకీ|ఉధార్|sale|sold|udhaar|credit|paid|చెల్లించ|बेचा|बेची|बिक्री|उधार|जमा|चुका|खरीद)/i.test(
      lower
    );

  if (isStockQuery) {
    const lowStockOnly = /(తక్కువ|అయిపో|कम स्टॉक|कम बचा|खत्म|low stock|low)/i.test(lower);
    const matchedItem = matchInventoryProduct(text, inventory);
    return {
      intent: 'stock_query',
      matchedItem,
      lowStockOnly,
      queryName: text,
    };
  }

  // 2. Check for Customer Balance Query intent
  const isBalanceQuery =
    /(బాకీ ఎంత|ఎంత బాకీ|ఖాతా ఎంత|బ్యాలెన్స్|बाकी कितना|कितना बाकी|उधार कितना|कितना उधार|खाता कितना|बकाया|हिसाब|how much.*owe|balance|pending due|khata|due)/i.test(
      lower
    ) &&
    !/(రాసుకో|నమోదు|అమ్మకం|చెల్లించ|paid|repay|add|record|लिखो|दर्ज|बेचा|बेची|जमा|चुका)/i.test(
      lower
    );

  if (isBalanceQuery) {
    const matchedCustomer = matchCustomer(text, customers);
    return {
      intent: 'balance_query',
      matchedCustomer,
      queryName: text,
    };
  }

  // 3. Check for Debt Repayment intent
  const hasExplicitRepayVerb =
    /(చెల్లించ|వసూలు|తిరిగి ఇచ్చ|బాకీ కట్ట|जमा किए|जमा किया|जमा|चुकाया|चुकाए|वापस किए|वापस दिया|वसूली|पेमेंट किया|भुगतान किया|मिला|मिले|paid|repay|repayment|received.*from|collected)/i.test(
      lower
    );
  const hasHindiGivenCash =
    /(दिए|दिया)/i.test(lower) && !/(उधार|ఉధార్|credit|udhaar|बेचा|बेची|सेल)/i.test(lower);

  if (hasExplicitRepayVerb || hasHindiGivenCash) {
    const matchedCustomer = matchCustomer(text, customers);
    const amountMatch = text.match(/(\d+(?:\.\d+)?)/);
    const amount = amountMatch ? parseFloat(amountMatch[1]) || 0 : 0;
    const mode: PaymentMode =
      /(upi|phonepe|gpay|paytm|ఫోన్‌పే|ఆన్‌లైన్|फोनपे|फोन पे|गूगल पे|पेटीएम|ऑनलाइन|यूपीआई)/i.test(
        lower
      )
        ? 'UPI'
        : 'Cash';
    return {
      intent: 'repayment',
      matchedCustomer,
      amount,
      mode,
    };
  }

  // 4. Default: Sale Command (Cash, UPI, or Udhaar)
  const sale = parseSalesCommand(text, inventory, lang);
  if (!sale) return null;
  const matchedCustomer = matchCustomer(text, customers);
  if (matchedCustomer) {
    sale.matchedCustomerId = matchedCustomer.id;
  }
  return sale;
}

export function parseSalesCommand(
  rawText: string,
  inventory: InventoryItem[],
  lang: Language
): ParsedVoiceSale | null {
  if (!rawText || !rawText.trim()) return null;
  const text = rawText.trim();
  const lower = text.toLowerCase();

  let mode: PaymentMode = 'Cash';
  if (
    /(ఫోన్‌పే|ఫోన్ పే|గూగుల్‌పే|పేటీఎం|ఆన్‌లైన్|फोनपे|फोन पे|गूगल पे|गूगलपे|पेटीएम|ऑनलाइन|यूपीआई|upi|phonepe|gpay|paytm|online)/i.test(
      lower
    )
  ) {
    mode = 'UPI';
  } else if (/(ఉధార్|ఉదార్|బాకీ|उधार|बाकी|बकाया|खाता|credit|udhaar)/i.test(lower)) {
    mode = 'Udhaar';
  } else if (/(నగదు|క్యాష్|नकद|कैश|cash)/i.test(lower)) {
    mode = 'Cash';
  }

  const qtyRegex =
    /(\d+(?:\.\d+)?)\s*(కేజీల|కేజీలు|కేజీ|కిలోలు|కిలోల|కిలో|किलोग्राम|किग्रा|किलो|kgs?|kg|గ్రాములు|గ్రామ్|గ్రా|ग्राम|gm|grams?|g|లీటర్లు|లీటరు|లీ|लीटर|लिटर|ltr|litres?|liters?|l|ప్యాకెట్లు|ప్యాకెట్|पैकेट|packets?|pkts?|pkt|బస్తాలు|బస్తా|बोरियां|बोरी|बोरा|bags?|bag|డబ్బాలు|డబ్బా|डिब्बे|डिब्बा|टिन|tins?|tin|బాటిల్స్|బాటిల్|बोतलें|बोतल|bottles?|bottle|पीस|नग|pieces?|pcs?)/i;
  const qtyMatch = text.match(qtyRegex);
  let cleanedText = text;
  let qtyNumeric = 1;
  let unit = 'units';
  let qtyDisplay = '1';

  if (qtyMatch) {
    qtyNumeric = Math.max(0.01, parseFloat(qtyMatch[1]) || 1);
    unit = normalizeUnit(qtyMatch[2]);
    qtyDisplay = qtyMatch[0];
    cleanedText = cleanedText.replace(qtyMatch[0], ' ');
  }

  let amount = 0;
  const explicitAmtRegex =
    /(?:₹|రూ\.?|రూపాయలు|रु\.?|रुपये|रुपए|रुपया|rs\.?|inr|rupees)\s*(\d+(?:\.\d+)?)/i;
  const explicitAmtMatch = cleanedText.match(explicitAmtRegex);

  if (explicitAmtMatch) {
    amount = parseFloat(explicitAmtMatch[1]) || 0;
    cleanedText = cleanedText.replace(explicitAmtMatch[0], ' ');
  } else {
    const trailingAmtRegex =
      /(\d+(?:\.\d+)?)\s*(?:₹|రూ\.?|రూపాయలు|रु\.?|रुपये|रुपए|रुपया|rs\.?|inr|rupees)/i;
    const trailingMatch = cleanedText.match(trailingAmtRegex);
    if (trailingMatch) {
      amount = parseFloat(trailingMatch[1]) || 0;
      cleanedText = cleanedText.replace(trailingMatch[0], ' ');
    } else {
      const numMatches = [...cleanedText.matchAll(/\b(\d+(?:\.\d+)?)\b/g)];
      if (numMatches.length > 0) {
        const lastNum = numMatches[numMatches.length - 1];
        amount = parseFloat(lastNum[1]) || 0;
        cleanedText = cleanedText.replace(lastNum[0], ' ');
      }
    }
  }

  const matchedItem = matchInventoryProduct(text, inventory);
  let product = '';

  if (matchedItem) {
    product = getProductDisplayName(matchedItem, lang);
    if (!qtyMatch) {
      unit = matchedItem.unit;
    }
    if (amount <= 0 && matchedItem.price > 0) {
      amount = Math.round(matchedItem.price * qtyNumeric * 100) / 100;
    }
  } else {
    for (const p of PRODUCT_DICTIONARY) {
      if (p.regex.test(text)) {
        product = p.key;
        break;
      }
    }
  }

  if (!product) {
    const residual = cleanedText
      .replace(
        /(అమ్మకం|అమ్మాను|రాయండి|రాసుకో|సేల్|sale|record|నగదు|క్యాష్|cash|ఫోన్‌పే|ఆన్‌లైన్|upi|phonepe|ఉధార్|బాకీ|credit|udhaar|రూపాయలు|రూ|rs|rupees|inr|గారికి|కి|కోసం|बिक्री|बेचा|बेची|लिखो|दर्ज|सेल|नकद|कैश|फोनपे|गूगल पे|पेटीएम|ऑनलाइन|यूपीआई|उधार|बाकी|खाता|रुपये|रुपए|रुपया|रु|की|का|के|को|से|ने|जी|सामान)/gi,
        ' '
      )
      .replace(/[^\w\s\u0900-\u097F\u0C00-\u0C7F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    product = residual || pickLang(lang, 'కిరాణా సరుకు', 'किराना सामान', 'Kirana Item');
  }

  let unitPrice = matchedItem && matchedItem.price > 0 ? matchedItem.price : 0;
  if (amount > 0 && qtyNumeric > 0) {
    unitPrice = Math.round((amount / qtyNumeric) * 100) / 100;
  } else if (unitPrice > 0 && amount <= 0) {
    amount = Math.round(unitPrice * qtyNumeric * 100) / 100;
  }

  return {
    intent: 'sale',
    product,
    matchedItemId: matchedItem?.id,
    qtyNumeric,
    unit: matchedItem ? matchedItem.unit : unit,
    unitPrice,
    qtyDisplay,
    amount,
    mode,
  };
}

function normalizeUnit(rawUnit: string): string {
  const u = rawUnit.toLowerCase();
  if (/^(కేజీ|కిలో|किलो|किग्रा|kg)/.test(u)) return 'kg';
  if (/^(గ్రా|ग्राम|g|gm|gram)/.test(u)) return 'g';
  if (/^(లీ|लीटर|लिटर|l|ltr|liter|litre)/.test(u)) return 'L';
  if (/^(ప్యాకెట్|पैकेट|packet|pkt)/.test(u)) return 'packets';
  if (/^(బస్తా|बोर|bag)/.test(u)) return 'bags';
  if (/^(డబ్బా|टिन|डिब्ब|tin)/.test(u)) return 'tins';
  if (/^(బాటిల్|बोतल|bottle)/.test(u)) return 'bottles';
  if (/^(पीस|नग|piece|pc)/.test(u)) return 'pieces';
  return rawUnit;
}
