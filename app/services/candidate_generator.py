"""
Simulated candidate generation for African language model comparison.

IMPORTANT: All outputs produced here are SIMULATED CANDIDATES — not actual model
translations. They are designed to exhibit different translation quality profiles
(literal/formal, natural, code-switched) so the evaluation framework can
meaningfully compare and score them.
"""

import re
from dataclasses import dataclass


@dataclass
class Candidate:
    name: str
    output: str
    is_simulated: bool = True


# ── Kiswahili vocabulary (sorted longest-phrase-first for greedy matching) ─────
_KW: list[tuple[str, str]] = sorted([
    ("school fees", "karo ya shule"),
    ("school fee",  "karo ya shule"),
    ("good morning",      "habari ya asubuhi"),
    ("good afternoon",    "habari ya mchana"),
    ("good evening",      "habari ya jioni"),
    ("thank you very much", "asante sana"),
    ("thank you",    "asante"),
    ("please",       "tafadhali"),
    ("pay",          "lipa"),
    ("before",       "kabla ya"),
    ("after",        "baada ya"),
    ("friday",       "Ijumaa"),
    ("saturday",     "Jumamosi"),
    ("sunday",       "Jumapili"),
    ("monday",       "Jumatatu"),
    ("tuesday",      "Jumanne"),
    ("wednesday",    "Jumatano"),
    ("thursday",     "Alhamisi"),
    ("today",        "leo"),
    ("tomorrow",     "kesho"),
    ("hospital",     "hospitali"),
    ("doctor",       "daktari"),
    ("medicine",     "dawa"),
    ("health",       "afya"),
    ("water",        "maji"),
    ("food",         "chakula"),
    ("money",        "pesa"),
    ("bank",         "benki"),
    ("loan",         "mkopo"),
    ("save",         "weka akiba"),
    ("work",         "kazi"),
    ("government",   "serikali"),
    ("market",       "soko"),
    ("farm",         "shamba"),
    ("children",     "watoto"),
    ("child",        "mtoto"),
    ("teacher",      "mwalimu"),
    ("student",      "mwanafunzi"),
    ("meeting",      "mkutano"),
    ("price",        "bei"),
    ("house",        "nyumba"),
    ("family",       "familia"),
    ("community",    "jamii"),
    ("disease",      "ugonjwa"),
    ("treatment",    "matibabu"),
    ("help",         "msaada"),
    ("problem",      "tatizo"),
    ("important",    "muhimu"),
    ("urgent",       "haraka"),
    ("fee",          "ada"),
], key=lambda x: -len(x[0]))

# ── Sheng vocabulary ───────────────────────────────────────────────────────────
_SH: list[tuple[str, str]] = sorted([
    ("school fees", "fees za skul"),
    ("school",      "skul"),
    ("please",      "sawa"),
    ("pay",         "lipa"),
    ("before",      "mbele ya"),
    ("after",       "baada ya"),
    ("friday",      "Friday"),
    ("saturday",    "Sato"),
    ("sunday",      "Sunday"),
    ("monday",      "Monday"),
    ("today",       "leo"),
    ("tomorrow",    "kesho"),
    ("money",       "doh"),
    ("house",       "keja"),
    ("food",        "chow"),
    ("problem",     "shida"),
    ("hospital",    "hosi"),
    ("doctor",      "daktari"),
    ("work",        "mchakuro"),
    ("friend",      "msee"),
    ("good",        "poa"),
    ("okay",        "sawa"),
    ("children",    "watoto"),
    ("family",      "familia"),
    ("community",   "mtaa"),
    ("help",        "saidia"),
    ("important",   "muhimu"),
], key=lambda x: -len(x[0]))


def _sub(text: str, vocab: list[tuple[str, str]]) -> str:
    """Apply vocabulary substitutions (longest phrase first, case-insensitive)."""
    result = text
    for en, target in vocab:
        result = re.sub(r'\b' + re.escape(en) + r'\b', target, result, flags=re.IGNORECASE)
    return result


def _cap(s: str) -> str:
    return s[0].upper() + s[1:] if s else s


# ── Kiswahili candidate generators ────────────────────────────────────────────

def _kw_general(text: str) -> str:
    """General LLM: mostly English, minimal awkward substitutions, no cultural register."""
    out = text
    out = re.sub(r'\bplease\b',      'kindly',            out, flags=re.IGNORECASE)
    out = re.sub(r'\bpay\b',         'kulipa',            out, flags=re.IGNORECASE)
    out = re.sub(r'\bschool fees?\b','school fees (ada)', out, flags=re.IGNORECASE)
    return _cap(out)


def _kw_tuned(text: str) -> str:
    """Swahili-Tuned: natural, complete vocabulary substitution with politeness markers."""
    out = _sub(text, _KW)
    # Guard against double tafadhali
    out = re.sub(r'tafadhali\s+tafadhali', 'tafadhali', out, flags=re.IGNORECASE)
    return _cap(out)


def _kw_codeswitch(text: str) -> str:
    """Code-Switch: natural Kiswahili–English mix, retains some English words."""
    out = text
    out = re.sub(r'\bplease\b',       'tafadhali',      out, flags=re.IGNORECASE)
    out = re.sub(r'\bpay\b',          'lipa',           out, flags=re.IGNORECASE)
    out = re.sub(r'\bschool fees?\b', 'fees za shule',  out, flags=re.IGNORECASE)
    out = re.sub(r'\bbefore\b',       'kabla ya',       out, flags=re.IGNORECASE)
    out = re.sub(r'\bfriday\b',       'Friday',         out, flags=re.IGNORECASE)
    out = re.sub(r'\bsaturday\b',     'Saturday',       out, flags=re.IGNORECASE)
    out = re.sub(r'\bmoney\b',        'pesa',           out, flags=re.IGNORECASE)
    out = re.sub(r'\btoday\b',        'leo',            out, flags=re.IGNORECASE)
    out = re.sub(r'\btomorrow\b',     'kesho',          out, flags=re.IGNORECASE)
    out = re.sub(r'\bwork\b',         'kazi',           out, flags=re.IGNORECASE)
    out = re.sub(r'\bfood\b',         'chakula',        out, flags=re.IGNORECASE)
    out = re.sub(r'\bwater\b',        'maji',           out, flags=re.IGNORECASE)
    return _cap(out)


# ── Sheng candidate generators ────────────────────────────────────────────────

def _sh_general(text: str) -> str:
    """General LLM: barely translated, English tone with no Sheng awareness."""
    out = text
    out = re.sub(r'\bplease\b', 'kindly', out, flags=re.IGNORECASE)
    return _cap(out)


def _sh_tuned(text: str) -> str:
    """Swahili-Tuned: formal Kiswahili output — wrong register for Sheng context."""
    out = text
    out = re.sub(r'\bplease\b',       'Tafadhali',    out, flags=re.IGNORECASE)
    out = re.sub(r'\bpay\b',          'lipa',         out, flags=re.IGNORECASE)
    out = re.sub(r'\bschool fees?\b', 'ada ya shule', out, flags=re.IGNORECASE)
    out = re.sub(r'\bmoney\b',        'fedha',        out, flags=re.IGNORECASE)
    out = re.sub(r'\bbefore\b',       'kabla ya',     out, flags=re.IGNORECASE)
    out = re.sub(r'\bfriday\b',       'Ijumaa',       out, flags=re.IGNORECASE)
    out = re.sub(r'\btoday\b',        'leo',          out, flags=re.IGNORECASE)
    out = re.sub(r'\btomorrow\b',     'kesho',        out, flags=re.IGNORECASE)
    return _cap(out)


def _sh_codeswitch(text: str) -> str:
    """Code-Switch-Aware: correct Sheng register with urban informal tone and markers."""
    out = _sub(text, _SH)
    # Add Sheng opener for polite requests
    if 'please' in text.lower():
        out = re.sub(r'^sawa[,.]?\s*', '', out, flags=re.IGNORECASE).strip()
        out = 'Msee, ' + out[0].lower() + out[1:]
    else:
        out = _cap(out)
    # Add Sheng closer
    if out and out[-1] not in '?!':
        out = out.rstrip('.') + ', poa.'
    return out


# ── Reference generator (gold standard for scoring) ───────────────────────────

def generate_reference(
    source_language: str,
    target_language: str,
    source_text: str,
    domain: str = "general",
) -> str:
    """
    Generate a gold-standard reference translation used as expected_translation
    when scoring candidates. Matches the best-quality candidate profile.
    """
    tgt = target_language.lower()
    if 'kiswahili' in tgt or 'swahili' in tgt:
        return _kw_tuned(source_text)
    if 'sheng' in tgt:
        return _sh_codeswitch(source_text)
    return source_text


# ── Public API ────────────────────────────────────────────────────────────────

def generate_candidates(
    source_language: str,
    target_language: str,
    source_text: str,
    domain: str = "general",
) -> list[Candidate]:
    """
    Generate 3 simulated translation candidates with distinct quality profiles:

    1. General LLM Candidate       — literal, mostly English, no cultural register
    2. Swahili-Tuned Candidate      — natural, contextually accurate
    3. Code-Switch-Aware Candidate  — appropriate code-switching for the target language

    All candidates are labeled is_simulated=True.
    """
    tgt = target_language.lower()

    if 'kiswahili' in tgt or 'swahili' in tgt:
        g = _kw_general(source_text)
        t = _kw_tuned(source_text)
        c = _kw_codeswitch(source_text)
    elif 'sheng' in tgt:
        g = _sh_general(source_text)
        t = _sh_tuned(source_text)
        c = _sh_codeswitch(source_text)
    else:
        note = f' [{target_language} simulation not yet available — showing source]'
        g = t = c = source_text + note

    return [
        Candidate('General LLM Candidate (Simulated)',        g),
        Candidate('Swahili-Tuned Candidate (Simulated)',       t),
        Candidate('Code-Switch-Aware Candidate (Simulated)',   c),
    ]
