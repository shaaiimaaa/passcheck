# Passcheck

A small, privacy-first web app that tells you how long a password would really resist an attacker, checks whether it has appeared in a data breach, and generates strong passphrases. English and French.

**Live demo:** https://shaaiimaaa.github.io/passcheck/

![Passcheck screenshot](docs/screenshot.png)

## Features

- **Strength estimate as you type.** Length, character pool, estimated entropy and a 5-level verdict.
- **Realistic crack times** for four attack scenarios, from a rate-limited login form to a GPU cracking a fast hash offline.
- **Explains the weaknesses** it finds: top-100 passwords, leetspeak variants (`P@ssw0rd`), keyboard and alphabet sequences (`qwerty`, `1234`, `azerty`), repeated characters, years, and the classic `Word2024!` shape.
- **Leak check with k-anonymity.** The password is hashed with SHA-1 in the browser (Web Crypto API) and only the first 5 hex characters are sent to the [Have I Been Pwned range API](https://haveibeenpwned.com/API/v3#PwnedPasswords). The check is opt-in, behind a button.
- **Passphrase generator** using `crypto.getRandomValues` with rejection sampling (no modulo bias), with the real entropy shown.
- **Bilingual UI** (EN / FR), picked from the browser language and remembered.
- **Accessible and responsive:** semantic HTML, labelled controls, live regions for results, visible focus, reduced-motion support, mobile layout.

## Privacy and security choices

- No framework, no build step, no dependencies, no third-party fonts or scripts.
- A strict Content-Security-Policy allows network requests only to `api.pwnedpasswords.com`.
- Nothing is stored except the language preference (`localStorage`).
- Results are rendered with `textContent`, never `innerHTML`.

## Run it locally

ES modules need to be served over HTTP, so open it through any static server:

```bash
npm start            # or: python3 -m http.server 8080
```

Then open http://localhost:8080.

## Tests

The logic lives in plain ES modules, tested with Node's built-in test runner (Node 18+), no packages to install:

```bash
npm test
```

GitHub Actions runs the same tests on every push.

## Project structure

```
index.html          markup and Content-Security-Policy
css/styles.css      layout and theme (CSS custom properties, grid)
js/app.js           UI wiring
js/strength.js      pattern detection, guess estimate, crack times
js/breach.js        SHA-1 + Have I Been Pwned range query
js/generator.js     unbiased random passphrases
js/i18n.js          English and French strings, duration formatting
js/wordlist.js      326 short words for passphrases
tests/              node:test suite
```

## How the estimate works

The app starts from a brute-force estimate (`length × log2(pool size)`), then lowers it for each predictable pattern it finds, because attackers try those first. A known common password is treated as found within a few thousand guesses. The result is converted into crack times by dividing half of the search space by each scenario's guess rate. It is an educational estimate, intentionally simple and explainable, not a replacement for a full model such as zxcvbn.

## License

MIT
