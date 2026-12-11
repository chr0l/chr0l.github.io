// Single source of truth for identity, links, track record and arsenal.
// Update here; every section of the site reads from this file.

export const identity = {
  name: 'pwvux',
  role: 'Bug Hunter / Security Researcher',
  motto: 'Trust God. Fuzz Code.',
}

export const socials = [
  { label: 'GitHub', icon: 'github', href: 'https://github.com/chr0l' },
  { label: 'X', icon: 'x', href: 'https://x.com/pwvuxsec' },
  { label: 'dev.to', icon: 'devto', href: 'https://dev.to/chr0l' },
  { label: 'Medium', icon: 'medium', href: 'https://medium.com/@chr0l' },
]

export const platforms = [
  { label: 'HackerOne', handle: '0xpwvux', href: 'https://hackerone.com/0xpwvux' },
  { label: 'Sherlock', handle: '0x97', href: 'https://audits.sherlock.xyz/watson/0x97' },
  { label: 'Code4rena', handle: 'pwvux', href: 'https://code4rena.com/@pwvux' },
]

export const asOf = '10 Dec 2026'

export const stats = [
  { value: '6', label: 'Valid Medium findings across Sherlock and Code4rena' },
  { value: '10', label: 'Paid audit contests' },
  { value: '#5', label: 'Best contest finish (Summer.fi)' },
  { value: '5', label: 'Top 25 finishes' },
]

// Severity per finding, by source.
export const severityBySource = [
  { source: 'Sherlock contests', cells: ['M', 'M', 'M', 'M'] },
  { source: 'Code4rena contests', cells: ['M', 'M'] },
]

export const standing = [
  {
    platform: 'Sherlock',
    handle: '0x97',
    href: 'https://audits.sherlock.xyz/watson/0x97',
    rows: [
      ['Valid findings', '4 Medium'],
      ['Paid contests', '9'],
      ['Best finish', '#5, Summer.fi Governance v2'],
      ['Top 25 finishes', '4'],
      ['Active since', '2025'],
    ],
  },
  {
    platform: 'Code4rena',
    handle: 'pwvux',
    href: 'https://code4rena.com/@pwvux',
    rows: [
      ['Valid findings', '2 Medium'],
      ['Paid contests', '1'],
      ['Best finish', '#10, Fluid'],
      ['Active since', 'Aug 2025'],
    ],
  },
]

// Every paid contest. `note` is bold when a valid finding landed.
export const contests = [
  { name: 'Summer.fi', what: 'Governance v2.', note: 'Ranked #5 with a valid Medium.', platform: 'Sherlock', strong: true },
  { name: 'Fluid', what: 'Lending protocol.', note: 'Ranked #10 with 2 valid Mediums.', platform: 'Code4rena', strong: true },
  { name: 'Index Fun', what: 'On-chain order book.', note: 'Ranked #12 with a valid Medium.', platform: 'Sherlock', strong: true },
  { name: 'Saffron', what: 'Fixed income vaults.', note: 'Ranked #15.', platform: 'Sherlock' },
  { name: 'Monolith', what: 'Stablecoin factory.', note: 'Ranked #20 with a valid Medium.', platform: 'Sherlock', strong: true },
  { name: 'stNXM by EaseDeFi', what: 'Staking vault.', note: 'Ranked #42 with a valid Medium.', platform: 'Sherlock', strong: true },
  { name: 'OpenCover', what: 'Insured vaults.', note: 'Ranked #44.', platform: 'Sherlock' },
  { name: 'Flying Tulip', what: 'DeFi protocol.', note: 'Ranked #64.', platform: 'Sherlock' },
  { name: 'DRE App', what: 'dreUSD stablecoin.', note: 'Ranked #89.', platform: 'Sherlock' },
  { name: 'Tare', what: 'DeFi protocol.', note: 'Paid.', platform: 'Sherlock' },
]

export const findings = [
  {
    severity: 'Medium',
    target: 'Summer.fi Governance v2',
    title: 'Unbacked xSUMR minting after token recall',
    cls: 'Supply / accounting',
    href: 'https://audits.sherlock.xyz/contests/1176/voting/365',
  },
  {
    severity: 'Medium',
    target: 'Monolith Stablecoin Factory',
    title: 'Debt write-off deletion creates unbacked stablecoin supply',
    cls: 'Solvency',
    href: 'https://audits.sherlock.xyz/contests/1212/voting/363',
  },
  {
    severity: 'Medium',
    target: 'Index Fun Order Book',
    title: 'Precision loss in payment calculations breaks economic invariants',
    cls: 'Economic invariant',
    href: 'https://audits.sherlock.xyz/contests/1197/voting/101',
  },
  {
    severity: 'Medium',
    target: 'stNXM by EaseDeFi',
    title: 'Missing tranche tracking after extendDeposit() underreports assets',
    cls: 'State accounting',
    href: 'https://audits.sherlock.xyz/contests/1203/voting/212',
  },
  {
    severity: 'Medium ×2',
    target: 'Fluid · Code4rena',
    title: 'Two Medium findings in a lending protocol audit, ranked #10',
    cls: 'Lending',
    href: 'https://code4rena.com/audits/2025-08-fluid',
  },
]

export const expertise = [
  {
    label: 'Application & API Security',
    items: [
      'Broken object & function-level authorization (BOLA / BFLA)',
      'Multi-tenant isolation and cross-org data access',
      'Business-logic abuse: roles, invites, billing, workflows',
      'AI agent security: prompt injection to tool abuse',
    ],
  },
  {
    label: 'Smart Contract Security',
    items: [
      'Accounting, solvency and supply integrity',
      'Economic and invariant violations in DeFi',
      'Precision and rounding exploitation',
      'Stateful fuzzing and invariant testing',
    ],
  },
  {
    label: 'Reverse Engineering',
    items: [
      'Static and dynamic binary analysis',
      'Mobile app reversing to expose hidden APIs',
      'Runtime instrumentation and hooking',
      'Network protocol and traffic analysis',
    ],
  },
]

export const methodology = [
  { step: 'Model', text: 'Map trust boundaries, roles, state and invariants.' },
  { step: 'Question', text: 'List every assumption the system relies on, then attack each one.' },
  { step: 'Reverse', text: 'Binaries, apps and traffic to uncover hidden attack surface.' },
  { step: 'Fuzz', text: 'Invariant and stateful fuzzing to stress what reasoning flags.' },
  { step: 'Prove', text: 'Minimal, reproducible PoC with concrete impact.' },
  { step: 'Report', text: 'Clear root cause, impact and remediation.' },
]

export const arsenal = [
  {
    domain: 'Web & API',
    tools: ['Burp Suite', 'Caido'],
    use: 'Interception, replay, multi-role authorization testing',
  },
  {
    domain: 'Smart Contracts',
    tools: ['Foundry', 'Echidna', 'Slither'],
    use: 'PoCs, invariant and stateful fuzzing, static analysis',
  },
  {
    domain: 'Reverse Engineering',
    tools: ['Ghidra', 'IDA Free', 'Frida'],
    use: 'Decompilation, runtime hooking, mobile app internals',
  },
  {
    domain: 'Network',
    tools: ['Wireshark', 'Nmap', 'Metasploit'],
    use: 'Traffic and protocol analysis, recon, validation',
  },
  {
    domain: 'AI Red Teaming',
    tools: ['PyRIT', 'garak', 'Promptfoo'],
    use: 'LLM and agent probing: injection, leakage, tool abuse',
  },
  {
    domain: 'Languages',
    tools: ['Solidity', 'Rust', 'Python', 'Go', 'JavaScript', 'PHP', 'C', 'C++', 'Assembly'],
    use: 'Reading targets, writing PoCs and tooling',
  },
  {
    domain: 'Environment',
    tools: ['Linux', 'Docker'],
    use: 'Isolated labs, reproducible PoCs',
  },
]
