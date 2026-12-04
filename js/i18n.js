export const STRINGS = {
  en: {
    tagline: 'How long would your password really hold?',
    intro: 'Type a password to see how an attacker would approach it. Everything is computed in your browser.',
    label: 'Password to test',
    placeholder: 'Type or paste a password',
    show: 'Show', hide: 'Hide',
    verdicts: ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'],
    empty: 'Waiting for a password',
    length: 'Length', charset: 'Character pool', entropy: 'Estimated entropy', bits: 'bits',
    timesTitle: 'Time to crack, on average',
    scenarios: {
      onlineThrottled: ['Online, rate-limited', '100 guesses / hour'],
      onlineFast: ['Online, no limit', '10 guesses / second'],
      offlineSlow: ['Stolen database, slow hash', '10 thousand guesses / second (bcrypt)'],
      offlineFast: ['Stolen database, fast hash', '10 billion guesses / second (GPU)'],
    },
    weakTitle: 'What gives it away',
    noWeak: 'No common pattern found.',
    patterns: {
      common: 'It is one of the most used passwords in the world.',
      commonVariant: 'It is a common password with letters swapped for symbols (P@ssw0rd). Attackers try these first.',
      repeat: 'It repeats the same character several times.',
      sequence: 'It contains a sequence such as "abcd", "1234" or "qwerty".',
      year: 'It contains a year, which is easy to guess.',
      shape: 'It follows the usual "Word + digits + symbol" shape.',
      short: 'It is shorter than 8 characters.',
      digitsOnly: 'It uses only digits.',
    },
    breachTitle: 'Has it leaked?',
    breachInfo: 'Checks Have I Been Pwned. Only the first 5 characters of the SHA-1 hash are sent, never the password.',
    breachBtn: 'Check leaks',
    breachWorking: 'Checking…',
    breachNone: 'Not found in known leaks.',
    breachFound: (n) => `Found ${n.toLocaleString('en')} times in leaks. Do not use it.`,
    breachError: 'The check could not reach the service. Try again later.',
    genTitle: 'Generate a passphrase',
    genIntro: 'Random words are easier to remember and harder to guess than a short jumble of symbols.',
    words: 'Words', separator: 'Separator', capitalize: 'Capitalise words', number: 'Add a number',
    generate: 'New passphrase', copy: 'Copy', copied: 'Copied', test: 'Test it',
    genBits: (b) => `${b} bits of real randomness`,
    footer: 'No tracking, no cookies, no third-party scripts. Source on GitHub.',
    units: { instant: 'instantly', second: 'second', minute: 'minute', hour: 'hour', day: 'day', month: 'month', year: 'year', century: 'centuries' },
  },
  fr: {
    tagline: 'Votre mot de passe tiendrait combien de temps ?',
    intro: 'Tapez un mot de passe pour voir comment un attaquant l\'aborderait. Tout est calculé dans votre navigateur.',
    label: 'Mot de passe à tester',
    placeholder: 'Tapez ou collez un mot de passe',
    show: 'Afficher', hide: 'Masquer',
    verdicts: ['Très faible', 'Faible', 'Moyen', 'Solide', 'Très solide'],
    empty: 'En attente d\'un mot de passe',
    length: 'Longueur', charset: 'Jeu de caractères', entropy: 'Entropie estimée', bits: 'bits',
    timesTitle: 'Temps moyen pour le casser',
    scenarios: {
      onlineThrottled: ['En ligne, limité', '100 essais / heure'],
      onlineFast: ['En ligne, sans limite', '10 essais / seconde'],
      offlineSlow: ['Base volée, hachage lent', '10 000 essais / seconde (bcrypt)'],
      offlineFast: ['Base volée, hachage rapide', '10 milliards d\'essais / seconde (GPU)'],
    },
    weakTitle: 'Ce qui le trahit',
    noWeak: 'Aucun motif courant détecté.',
    patterns: {
      common: 'C\'est l\'un des mots de passe les plus utilisés au monde.',
      commonVariant: 'C\'est un mot de passe courant avec des lettres remplacées par des symboles (P@ssw0rd). Les attaquants les testent en premier.',
      repeat: 'Il répète plusieurs fois le même caractère.',
      sequence: 'Il contient une suite comme « abcd », « 1234 » ou « azerty ».',
      year: 'Il contient une année, facile à deviner.',
      shape: 'Il suit le schéma classique « Mot + chiffres + symbole ».',
      short: 'Il fait moins de 8 caractères.',
      digitsOnly: 'Il n\'utilise que des chiffres.',
    },
    breachTitle: 'A-t-il fuité ?',
    breachInfo: 'Vérifie sur Have I Been Pwned. Seuls les 5 premiers caractères du hachage SHA-1 sont envoyés, jamais le mot de passe.',
    breachBtn: 'Vérifier les fuites',
    breachWorking: 'Vérification…',
    breachNone: 'Absent des fuites connues.',
    breachFound: (n) => `Trouvé ${n.toLocaleString('fr')} fois dans des fuites. Ne l'utilisez pas.`,
    breachError: 'Le service est injoignable. Réessayez plus tard.',
    genTitle: 'Générer une phrase de passe',
    genIntro: 'Des mots au hasard se retiennent mieux et se devinent moins bien qu\'une courte suite de symboles.',
    words: 'Mots', separator: 'Séparateur', capitalize: 'Majuscule à chaque mot', number: 'Ajouter un nombre',
    generate: 'Nouvelle phrase', copy: 'Copier', copied: 'Copié', test: 'La tester',
    genBits: (b) => `${b} bits d'aléa réel`,
    footer: 'Aucun pistage, aucun cookie, aucun script tiers. Code source sur GitHub.',
    units: { instant: 'instantanément', second: 'seconde', minute: 'minute', hour: 'heure', day: 'jour', month: 'mois', year: 'an', century: 'des siècles' },
  },
};

const PLURAL = { en: (w) => w + 's', fr: (w) => (w === 'mois' ? w : w + 's') };

/** Human-readable duration such as "3 days" or "2 mois". */
export function formatDuration(seconds, lang) {
  const u = STRINGS[lang].units;
  if (seconds < 1) return u.instant;
  const steps = [
    ['second', 1], ['minute', 60], ['hour', 3600], ['day', 86400],
    ['month', 2629800], ['year', 31557600],
  ];
  if (seconds >= 31557600 * 100) return u.century;
  let [unit, size] = steps[0];
  for (const s of steps) if (seconds >= s[1]) [unit, size] = s;
  const n = Math.round(seconds / size);
  const word = u[unit];
  return `${n} ${n > 1 ? PLURAL[lang](word) : word}`;
}
