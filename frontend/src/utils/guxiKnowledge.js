/**
 * Guxi Knowledge Base & Local FAQ Rule Engine
 * 100% Client-side - No external AI, no API keys, zero data sent to external servers.
 * Matches normalized user queries against GuardX features and FAQs.
 */

export const QUICK_REPLIES = [
  'What is GuardX?',
  'Check QR Safety',
  'Fake Payment Screenshot',
  'Scam Message Safety',
  'OTP Protection',
  'Account Security',
];

export const FALLBACK_MESSAGE =
  "I'm still learning my GuardX FAQs 😊 Try asking me about QR safety, payment verification, scam messages, OTP protection, or account security!";

export const SENSITIVE_INPUT_WARNING =
  "⚠️ Security Alert: Please NEVER share passwords, OTP codes, credit/debit card numbers, or UPI PINs in chat! GuardX staff and automated assistants will never ask for them.";

// Common stop words to exclude from keyword overlap calculations
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'in', 'on', 'at', 'to', 'for', 'from', 'with', 'by', 'about', 'can',
  'could', 'would', 'should', 'do', 'does', 'did', 'have', 'has', 'had', 'i',
  'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
  'my', 'your', 'his', 'its', 'our', 'their', 'this', 'that', 'these', 'those'
]);

export const GUXI_FAQS = [
  // --- Greetings & Small Talk ---
  {
    id: 'greeting',
    keywords: [
      'hi', 'hello', 'hey', 'heya', 'howdy', 'greetings', 'good morning',
      'good afternoon', 'good evening', 'sup', 'namaste'
    ],
    patterns: [
      /^(hi|hello|hey|heya|howdy|sup|greetings|namaste)\b/i,
      /\b(good (morning|afternoon|evening))\b/i,
    ],
    response:
      "Hey there! 👋 I'm Guxi, your little GuardX security buddy! I'm here to help you navigate our fraud prevention tools, verify payments, and keep your transactions safe. What would you like to explore today?",
    suggestions: ['What is GuardX?', 'Check QR Safety', 'Fake Payment Screenshot']
  },
  {
    id: 'how_are_you',
    keywords: ['how are you', 'how r u', 'how are you doing', 'hows it going', 'how are u', 'whats up'],
    patterns: [
      /\bhow (are|r) (you|u)\b/i,
      /\bhow (is|'s) it going\b/i,
      /\bwhat'?s up\b/i,
    ],
    response:
      "All security protocols are running at 100%! 🛡️ My cryptographic sensors are active and ready to help you spot scams and verify payment proofs. How are you doing today?",
    suggestions: ['What is GuardX?', 'Check QR Safety']
  },
  {
    id: 'name_identity',
    keywords: ['what is your name', 'who are you', 'what are you', 'your name', 'who made you', 'guxi'],
    patterns: [
      /\b(who|what) are you\b/i,
      /\bwhat('s| is) your name\b/i,
      /\bare you (a robot|ai|bot)\b/i,
    ],
    response:
      "I'm Guxi! 🤖 Your friendly GuardX robot mascot and automated security guide. I run 100% locally in your browser to help you learn about payment verification, QR safety, and fraud prevention.",
    suggestions: ['What is GuardX?', 'How does payment verification work?']
  },
  {
    id: 'thank_you',
    keywords: ['thank you', 'thanks', 'thx', 'thank u', 'appreciate it', 'grateful', 'awesome thanks', 'tysm'],
    patterns: [
      /\b(thanks|thank you|thx|tysm|appreciate it)\b/i,
    ],
    response:
      "You're very welcome! 😊 Always happy to help. Stay vigilant against scams, and never hesitate to run a quick safety check with GuardX!",
    suggestions: ['Check QR Safety', 'Account Security']
  },
  {
    id: 'goodbye',
    keywords: ['bye', 'goodbye', 'cya', 'see you', 'see ya', 'take care', 'good night', 'have a good day'],
    patterns: [
      /\b(bye|goodbye|cya|see you|take care|good night)\b/i,
    ],
    response:
      "Goodbye! 👋 Stay safe, keep your UPI PIN private, and remember to double-check unfamiliar payment requests. Have a great day ahead!",
    suggestions: []
  },

  // --- GuardX Platform & Core Concepts ---
  {
    id: 'what_is_guardx',
    keywords: [
      'what is guardx', 'about guardx', 'what does guardx do', 'tell me about guardx',
      'guardx platform', 'what is this website', 'purpose of guardx'
    ],
    patterns: [
      /\bwhat is guardx\b/i,
      /\btell me about guardx\b/i,
      /\bwhat does guardx do\b/i,
      /\babout guardx\b/i,
    ],
    response:
      "GuardX is a modern cybersecurity and payment fraud defense platform. We protect regular users, merchants, and vulnerable family members against fake UPI screenshots, deceptive QR codes, phishing messages, and unauthorized transaction claims.",
    links: [
      { label: 'Explore User Safety Hub', path: '/user' },
      { label: 'Help Center', path: '/help' }
    ],
    suggestions: ['How does payment verification work?', 'Check QR Safety', 'Fake Payment Screenshot']
  },
  {
    id: 'how_does_verification_work',
    keywords: [
      'how does payment verification work', 'how does verification work', 'payment verification',
      'verify payment', 'verify payments', 'how guardx verifies', 'cryptographic verification'
    ],
    patterns: [
      /\b(payment verification|verify payment|verify payments)\b/i,
      /\bhow (does|do) (payment|you) (verification|verify)\b/i,
      /\bhow (do|does) guardx verify\b/i,
    ],
    response:
      "GuardX verifies payments using time-locked cryptographic tokens and merchant-isolated ledgers. Unlike static QR stickers or easily faked photo receipts, transactions are cryptographically signed and matched against live gateway webhook events to eliminate duplicate or fraudulent claims.",
    links: [
      { label: 'Check Payment Proof', path: '/user/payment-proof' }
    ],
    suggestions: ['Fake Payment Screenshot', 'How does merchant verification work?']
  },

  // --- User Safety Features ---
  {
    id: 'fake_screenshot',
    keywords: [
      'fake payment screenshot', 'fake screenshot', 'fake payment', 'screenshot scam',
      'fake receipt', 'tampered screenshot', 'fake upi screenshot', 'identify fake payment',
      'screenshot check', 'fake payment screenshots'
    ],
    patterns: [
      /\bfake (payment|screenshot|receipt|upi)\b/i,
      /\b(identify|detect|check) fake (payment|screenshot|receipt)\b/i,
      /\bpayment proof check\b/i,
    ],
    response:
      "Scammers often use fake UPI APKs or photo editors to generate convincing 'Payment Successful' screenshots. With GuardX's **Payment Proof Check**, you can upload any receipt to analyze font inconsistencies, altered UTR/reference IDs, alignment flaws, and digital tampering.",
    links: [
      { label: 'Open Payment Proof Check', path: '/user/payment-proof' }
    ],
    suggestions: ['Check QR Safety', 'How does payment verification work?']
  },
  {
    id: 'qr_safety',
    keywords: [
      'check qr safety', 'qr safety', 'qr code', 'suspicious qr', 'malicious qr',
      'check qr', 'qr scam', 'fake qr', 'scan qr', 'qr code safety', 'suspicious qr codes'
    ],
    patterns: [
      /\b(qr safety|qr code|qr scam|check qr|suspicious qr)\b/i,
      /\bhow (can|do) i check (a |suspicious )?qr\b/i,
    ],
    response:
      "Never scan an unverified QR code requesting money or PIN entry! GuardX's **QR Safety Check** lets you scan or upload any QR code to inspect the raw UPI handle, detect dangerous URL redirects, verify merchant names, and flag suspicious payment intents before you pay.",
    links: [
      { label: 'Open QR Safety Check', path: '/user/qr-check' }
    ],
    suggestions: ['Fake Payment Screenshot', 'Scam Message Safety']
  },
  {
    id: 'scam_messages',
    keywords: [
      'scam message safety', 'scam message', 'scam messages', 'detect scam messages',
      'phishing message', 'sms scam', 'whatsapp scam', 'fake sms', 'lottery message',
      'electricity bill scam', 'bank message scam'
    ],
    patterns: [
      /\b(scam message|phishing message|sms scam|whatsapp scam|detect scam)\b/i,
      /\bhow (do|can) i detect scam message\b/i,
    ],
    response:
      "Fraudulent messages often create artificial urgency—like 'Electricity bill unpaid, power cut tonight!' or 'KYC expired'. GuardX's **Scam Message Check** analyzes text for psychological urgency tricks, suspicious short links, spoofed sender IDs, and credential theft traps.",
    links: [
      { label: 'Open Scam Message Check', path: '/user/message-check' }
    ],
    suggestions: ['OTP Protection', 'Check QR Safety']
  },
  {
    id: 'otp_protection',
    keywords: [
      'otp protection', 'otp fraud', 'otp scam', 'protect otp', 'never share otp',
      'stay safe from otp', 'otp theft', 'upi pin', 'share otp', 'otp security'
    ],
    patterns: [
      /\b(otp protection|otp fraud|otp scam|otp safety)\b/i,
      /\bhow (do|can) i stay safe from otp\b/i,
      /\b(share|give) (my )?otp\b/i,
    ],
    response:
      "Remember this crucial rule: **No bank, merchant, or police officer will ever ask for your OTP or UPI PIN to transfer money to you!** Entering your UPI PIN always DEBITS money. Use GuardX's **OTP Scam Check** to verify if a received message is an unauthorized login attempt.",
    links: [
      { label: 'Open OTP Scam Check', path: '/user/otp-check' }
    ],
    suggestions: ['Scam Message Safety', 'Account Security']
  },
  {
    id: 'shield_scan',
    keywords: [
      'shield scan', 'what is shield scan', 'device scan', 'security scan',
      'browser scan', 'diagnostics scan', 'safety scan'
    ],
    patterns: [
      /\bwhat is shield scan\b/i,
      /\bshield scan\b/i,
      /\b(device|browser|security) scan\b/i,
    ],
    response:
      "GuardX **Shield Scan** is a quick one-click security diagnostic tool. It inspects your active browser environment, permissions, clipboard risk exposure, and connectivity hygiene to give you an immediate safety scorecard and recommendations.",
    links: [
      { label: 'Run Shield Scan', path: '/user/shield-scan' }
    ],
    suggestions: ['Account Security', 'What is GuardX?']
  },
  {
    id: 'merchant_verification',
    keywords: [
      'how does merchant verification work', 'merchant verification', 'merchant mode',
      'for merchants', 'merchant protection', 'merchant qr', 'isolated database', 'merchant isolation'
    ],
    patterns: [
      /\bmerchant (verification|mode|protection|qr|isolation)\b/i,
      /\bhow (does )?merchant verification work\b/i,
      /\bfor merchants\b/i,
    ],
    response:
      "For business owners, GuardX provides **Merchant Mode** with cryptographically isolated ledgers, dynamic customer payment links (`/pay/:merchantId`), real-time signature checks, and dedicated fraud analytics so staff are never duped by fake payment confirmation sounds or screenshots.",
    links: [
      { label: 'Help Center & Docs', path: '/help' }
    ],
    suggestions: ['How does payment verification work?', 'Fake Payment Screenshot']
  },
  {
    id: 'guardian_protection',
    keywords: [
      'guardian protection', 'guardian', 'protect parents', 'family protection',
      'guardian dashboard', 'guardian account', 'protect elderly'
    ],
    patterns: [
      /\bguardian (protection|mode|account|dashboard|network)\b/i,
      /\bprotect (family|parents|elderly)\b/i,
    ],
    response:
      "GuardX's **Guardian Protection** links at-risk or elderly individuals to a trusted family member (Guardian). When the protected user runs a check that triggers a HIGH or CRITICAL risk alert, their Guardian is notified in real time to intervene before funds are lost.",
    links: [
      { label: 'Guardian Info & Login', path: '/guardian/login' }
    ],
    suggestions: ['Account Security', 'What is GuardX?']
  },
  {
    id: 'account_security',
    keywords: [
      'account security', 'protect account', 'protect my account', 'how do i protect my account',
      'secure account', 'password safety', 'login security', 'security settings'
    ],
    patterns: [
      /\b(protect|secure) (my )?account\b/i,
      /\baccount (security|safety)\b/i,
    ],
    response:
      "To keep your GuardX account secure: use a unique password, keep Login Alerts enabled in your Profile settings, monitor recent activity, and if you are helping family members, link them through Guardian Protection so critical alerts are shared instantly.",
    links: [
      { label: 'User Safety Hub', path: '/user' },
      { label: 'Sign In / Register', path: '/#top' }
    ],
    suggestions: ['OTP Protection', 'Shield Scan', 'What is GuardX?']
  },

  // --- General Assistance & Onboarding ---
  {
    id: 'register_login',
    keywords: [
      'how do i register', 'how do i sign in', 'register', 'sign in', 'login', 'signup',
      'create account', 'how to register', 'how to login', 'join guardx', 'create profile'
    ],
    patterns: [
      /\bhow (do|can) i (register|sign in|login|signup|create an? account)\b/i,
      /\b(how to register|how to sign in|how to login)\b/i,
      /\b(sign in|log in|register account|create profile)\b/i,
    ],
    response:
      "You can register or sign in right from this homepage! Click **Sign In** or **Get Started** at the top right. You can choose between Email, Phone Number with secure OTP, or Google Sign-In. You can register as a User, Merchant, or Guardian.",
    suggestions: ['What is GuardX?', 'How do I use GuardX?']
  },
  {
    id: 'how_to_use',
    keywords: [
      'how do i use guardx', 'how to use guardx', 'how to use', 'getting started',
      'user guide', 'how does it work', 'how it works'
    ],
    patterns: [
      /\bhow (do|can) i use guardx\b/i,
      /\bhow (does it|to) work\b/i,
      /\bgetting started\b/i,
    ],
    response:
      "GuardX is super easy to use:\n1. **Instant Safety Checks**: Head to the Safety Hub (`/user`) without any setup to check suspicious QRs, SMS texts, and screenshots.\n2. **Merchant Protection**: Sign in as a merchant to generate validated payment QRs.\n3. **Guardian Care**: Link your family members to receive scam alerts.",
    links: [
      { label: 'Explore Safety Hub', path: '/user' }
    ],
    suggestions: ['Check QR Safety', 'Fake Payment Screenshot', 'What is GuardX?']
  },
  {
    id: 'update_profile',
    keywords: [
      'how do i update my profile', 'update profile', 'edit profile', 'change password',
      'profile settings', 'change name', 'update phone'
    ],
    patterns: [
      /\b(update|edit|change) (my )?profile\b/i,
      /\bchange (my )?password\b/i,
      /\bprofile settings\b/i,
    ],
    response:
      "Once you log in, navigate to **Profile** (`/profile`) in the dashboard navigation. From there you can update your name, phone number, business details, change your password, and customize your login alert preferences.",
    suggestions: ['How do I delete my account?', 'Account Security']
  },
  {
    id: 'delete_account',
    keywords: [
      'how do i delete my account', 'delete account', 'delete my account', 'remove account',
      'close account', 'erase data', 'cancel account'
    ],
    patterns: [
      /\b(delete|remove|close|cancel) (my )?account\b/i,
    ],
    response:
      "If you wish to delete your account: sign in and go to your **Profile** (`/profile`). Scroll to the bottom **Danger Zone** and click **Delete Account**. You will be prompted to confirm your credentials, and all your personal profile records will be permanently erased.",
    suggestions: ['How do I update my profile?', 'Where can I get help?']
  },
  {
    id: 'get_help',
    keywords: [
      'where can i get help', 'help', 'support', 'contact', 'customer service',
      'help desk', 'contact us', 'support team', 'need assistance'
    ],
    patterns: [
      /\b(where can i get help|need help|get help|contact support|help desk)\b/i,
      /\b(customer (support|service)|contact us)\b/i,
    ],
    response:
      "You can visit our **Help Center** (`/help`) for architecture guides and FAQs, review our **Terms** (`/terms`) and **Privacy Policy** (`/privacy`), or ask me any question here about GuardX's safety tools!",
    links: [
      { label: 'Visit Help Center', path: '/help' },
      { label: 'Open Safety Hub', path: '/user' }
    ],
    suggestions: ['What is GuardX?', 'Check QR Safety', 'OTP Protection']
  }
];

/**
 * Escapes regex special characters
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Tests for whole-word / phrase match
 */
function hasWholePhraseMatch(text, phrase) {
  const pattern = new RegExp(`(^|\\s)${escapeRegExp(phrase)}(\\s|$)`, 'i');
  return pattern.test(text);
}

/**
 * Clean & normalize input string
 */
export function normalizeQuery(query) {
  if (!query || typeof query !== 'string') return '';
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ') // replace punctuation with spaces
    .replace(/\s+/g, ' ')      // collapse whitespace
    .trim();
}

/**
 * Checks if the user is typing sensitive credentials (credit card, 6-digit OTP, password)
 */
export function detectSensitiveInput(text) {
  if (!text) return false;
  const normalized = text.toLowerCase();
  
  const passwordPatterns = /\b(my password is|password:|pwd:)\b/i;
  const otpSharePatterns = /\b(my otp is|otp is \d{4,8}|here is my otp)\b/i;
  const ccPatterns = /\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/;
  const pinSharePatterns = /\b(my upi pin is|pin is \d{4,6})\b/i;

  return (
    passwordPatterns.test(normalized) ||
    otpSharePatterns.test(normalized) ||
    ccPatterns.test(text) ||
    pinSharePatterns.test(normalized)
  );
}

/**
 * Score-based FAQ matcher with normalized rule evaluation
 */
export function matchGuxiFaq(userQuery) {
  if (!userQuery || !userQuery.trim()) {
    return {
      matched: false,
      id: 'fallback',
      response: FALLBACK_MESSAGE,
      suggestions: QUICK_REPLIES.slice(0, 4)
    };
  }

  // Safety first: Warn if sensitive data detected
  if (detectSensitiveInput(userQuery)) {
    return {
      matched: true,
      id: 'sensitive_guard',
      response: SENSITIVE_INPUT_WARNING,
      suggestions: ['OTP Protection', 'Account Security']
    };
  }

  const normalized = normalizeQuery(userQuery);
  const words = normalized.split(' ').filter(w => w.length > 1 && !STOP_WORDS.has(w));

  let bestMatch = null;
  let highestScore = 0;

  for (const faq of GUXI_FAQS) {
    let score = 0;

    // 1. Direct Regex Pattern Match (highest priority: 100 pts)
    if (faq.patterns) {
      for (const pattern of faq.patterns) {
        if (pattern.test(userQuery) || pattern.test(normalized)) {
          score += 100;
          break;
        }
      }
    }

    // 2. Exact or whole-phrase match with keywords
    for (const kw of faq.keywords) {
      const normKw = normalizeQuery(kw);
      if (normalized === normKw) {
        score += 85;
      } else if (hasWholePhraseMatch(normalized, normKw)) {
        score += 55;
      } else {
        // Multi-word keyword subset check (all words of keyword present in user input)
        const kwWords = normKw.split(' ').filter(w => !STOP_WORDS.has(w));
        if (kwWords.length >= 2 && kwWords.every(kwW => words.includes(kwW))) {
          score += 40;
        }
      }
    }

    // 3. Meaningful content-word hits (only non-stop words)
    const contentKeywords = faq.keywords
      .map(normalizeQuery)
      .join(' ')
      .split(' ')
      .filter(w => w.length >= 3 && !STOP_WORDS.has(w));
    
    const uniqueContentKw = new Set(contentKeywords);
    let hitCount = 0;
    for (const word of words) {
      if (uniqueContentKw.has(word)) {
        hitCount++;
      }
    }
    score += hitCount * 6;

    if (score > highestScore) {
      highestScore = score;
      bestMatch = faq;
    }
  }

  // Sensitivity threshold: Avoid false positives on random queries
  const MIN_MATCH_SCORE = 30;

  if (bestMatch && highestScore >= MIN_MATCH_SCORE) {
    return {
      matched: true,
      id: bestMatch.id,
      response: bestMatch.response,
      links: bestMatch.links || [],
      suggestions: bestMatch.suggestions || QUICK_REPLIES.slice(0, 3)
    };
  }

  // Fallback
  return {
    matched: false,
    id: 'fallback',
    response: FALLBACK_MESSAGE,
    suggestions: QUICK_REPLIES.slice(0, 4)
  };
}
