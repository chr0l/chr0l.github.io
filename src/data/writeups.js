// Add a new entry at the top of this array for each published writeup.
// `href` starting with "/" routes internally; a full URL (dev.to/Medium mirror)
// opens in a new tab.
export const writeups = [
  {
    title: 'How to audit a lending protocol, part 2: where they actually break',
    tag: 'Smart Contracts · Lending · Mid level',
    summary:
      'Seven attack classes behind real lending exploits (oracles, empty markets, missing health checks, reentrancy, liquidation, interest, config), with incidents and a Foundry invariant harness.',
    date: '2026-12-10',
    href: '/writeups/lending-audit-2',
  },
  {
    title: 'How to audit a lending protocol, part 1: the mental model and the workflow',
    tag: 'Smart Contracts · Lending · Beginner',
    summary:
      'Share and index accounting, health factor, liquidation, the invariants to write before reading code, and a step-by-step audit workflow.',
    date: '2026-12-10',
    href: '/writeups/lending-audit-1',
  },
  {
    title: 'One-Time Pad: the only cipher with a proof, and the two mistakes that erase it',
    tag: 'Cryptography · Applied Crypto Lab',
    summary:
      'A from-scratch OTP implementation plus a key-reuse and malleability attack lab — the real worked example, byte by byte.',
    date: '2026-12-06',
    href: '/writeups/otp',
  },
  {
    title: 'Kerberos cryptography: how it actually works, and why Kerberoasting still matters in 2026',
    tag: 'Cryptography · Active Directory',
    summary:
      'The AS/TGS/AP exchanges, why RC4-HMAC made Kerberoasting cheap, and the 2026 default change tied to CVE-2026-20833.',
    date: '2026-12-06',
    href: '/writeups/kerberos',
  },
  {
    title: 'RSA-2048, in detail — and did AI actually break it?',
    tag: 'Cryptography · Fact Check',
    summary:
      'How RSA key generation and encryption actually work, and a sourced look at the November 2026 "AI cracked RSA-2048" rumor.',
    date: '2026-12-06',
    href: '/writeups/rsa-2048',
  },
]
