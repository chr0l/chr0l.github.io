<script setup>
import ArticleLayout from '../components/ArticleLayout.vue'
import KerberosFlowDiagram from '../components/charts/KerberosFlowDiagram.vue'
import EtypeCostChart from '../components/charts/EtypeCostChart.vue'
import KeyDerivationDiagram from '../components/charts/KeyDerivationDiagram.vue'
import KerberoastingDiagram from '../components/charts/KerberoastingDiagram.vue'
</script>

<template>
  <ArticleLayout
    title="Kerberos cryptography: how it actually works, and why Kerberoasting still matters in 2026"
    tag="Cryptography · Active Directory"
    date="2026-12-06"
  >
    <p>
      Kerberos turns 36 this year, and it's still the backbone of authentication in
      almost every Active Directory environment on earth. It's also having a quiet
      news cycle in 2026: Microsoft is in the middle of a phased, default-changing
      rollout tied directly to a Kerberos cryptography weakness — <strong>CVE-2026-20833</strong>.
      This piece covers how the protocol's cryptography actually works, why one
      specific encryption type has been a liability for over a decade, and what
      changed this year.
    </p>

    <h2>What Kerberos actually is</h2>
    <p>
      Kerberos is a <strong>ticket-based, symmetric-key</strong> authentication
      protocol built around a trusted third party: the Key Distribution Center
      (KDC). No password ever crosses the network after the protocol starts —
      every message is encrypted with a key already known to both ends. The KDC
      has two logical roles, almost always run by the same process on a domain
      controller: the <strong>Authentication Service (AS)</strong> and the
      <strong>Ticket-Granting Service (TGS)</strong>.
    </p>

    <h2>The three exchanges</h2>
    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        Think of a large office building with one front desk and dozens of secured
        floors. You don't show ID at the front desk every time you want to visit a
        different floor. Instead: you show ID once at the front desk and get a
        wristband proving "this person already proved who they are today" — that's
        the TGT. Then, for each floor you want to visit, you show that wristband at a
        floor-specific booth and get a floor-specific pass — the service ticket. The
        floor itself only ever sees the pass, never your original ID. Kerberos is
        exactly this system, except the wristband and passes are ciphertext.
      </p>
    </div>
    <p>
      A client authenticates once to get a Ticket-Granting Ticket (TGT), then uses
      that TGT to get a fresh service ticket for each service it talks to, without
      re-entering credentials:
    </p>
    <KerberosFlowDiagram />
    <p>
      Every ticket (TGT or service ticket) is encrypted with the <em>recipient's</em>
      long-term key, not the requester's — a TGT is encrypted with the KDC's own
      <code>krbtgt</code> key, and a service ticket is encrypted with that service
      account's key. The client never gets to decrypt its own ticket; it just carries
      it to whoever can.
    </p>

    <h2>The keys, and where they come from</h2>
    <p>
      Every principal — a user, a computer, a service account — has a long-term key
      derived from its password through a <strong>string-to-key</strong> function.
      Which function runs depends on the negotiated encryption type (etype), and
      that choice turns out to matter enormously:
    </p>
    <ul>
      <li><strong>RC4-HMAC (etype 23)</strong> — the key is simply <code>MD4(UTF-16LE(password))</code>. One unsalted hash. No iteration, no stretching.</li>
      <li><strong>AES128/256-CTS-HMAC-SHA1 (etype 17/18, RFC 3962)</strong> — the key comes from PBKDF2-HMAC-SHA1 with a default of <strong>4,096 iterations</strong>, salted with the principal's realm and name.</li>
      <li><strong>AES128/256-CTS-HMAC-SHA2 (etype 19/20, RFC 8009)</strong> — PBKDF2-HMAC-SHA2, default <strong>32,768 iterations</strong>, with the etype name mixed into the salt.</li>
    </ul>
    <p>
      That's not a cosmetic difference. It's the entire reason one specific Kerberos
      attack has stayed relevant for over a decade.
    </p>
    <KeyDerivationDiagram />

    <h2>Kerberoasting, and why RC4 made it so cheap</h2>
    <p>
      <strong>Kerberoasting</strong> abuses a feature, not a bug: any authenticated
      domain user can request a TGS-REP service ticket for <em>any</em> registered
      Service Principal Name, no special privilege required. That ticket's encrypted
      portion is sealed with the service account's long-term key — and the attacker
      can walk away with it and crack it completely offline, with no further contact
      with the domain controller and no lockout risk.
    </p>
    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        Say you have an ordinary employee account on your company's Windows network —
        no admin rights, nothing special. In the building analogy above, the
        floor-specific booth will hand a pass to <em>anyone</em> who asks, for
        <em>any</em> floor — including floors run by service accounts with far more
        access than you have. The pass alone doesn't get you past that floor's real
        security, but you can take it home and, if it was sealed with a weak lock
        (RC4), pick that lock on your own laptop — no further contact with the front
        desk, no alarm raised.
      </p>
    </div>
    <KerberoastingDiagram />
    <p>
      Whether that offline crack takes minutes or is practically hopeless depends
      entirely on which etype the KDC issued:
    </p>
    <EtypeCostChart />
    <p>
      If the KDC hands out an RC4-HMAC ticket, the attacker is cracking a single
      unsalted MD4 hash per guess — fast enough to brute-force a mediocre service
      account password on a single GPU. If it hands out AES, every guess costs at
      minimum thousands of PBKDF2 rounds first. The vulnerability was never really
      "Kerberos's encryption is broken" — it's that for two decades, domain
      controllers would happily issue the cheaper RC4 ticket to anyone who asked for
      one, even for accounts fully capable of AES.
    </p>

    <h2>AS-REP Roasting — the same idea, no password required</h2>
    <p>
      A sibling technique targets accounts with <strong>"Do not require Kerberos
      preauthentication"</strong> set. For those accounts, anyone can send an
      AS-REQ with no proof of the password at all, and the KDC replies with an
      AS-REP whose encrypted part — containing the session key — is sealed with
      that account's long-term key. Same offline-cracking math, same etype
      dependency, zero authentication needed to get the crackable blob in the
      first place.
    </p>

    <h2>Where Kerberos actually breaks: trust and validation, not the cipher</h2>
    <p>
      The cryptographic primitives themselves have held up. Every serious Kerberos
      compromise technique works by acquiring or forging <em>key material</em>, not
      by attacking AES or HMAC directly:
    </p>
    <ul>
      <li><strong>Golden Ticket</strong> — compromise the <code>krbtgt</code> account's key once, and forge TGTs for any user, with any group membership, until that key is rotated (twice, to clear key history).</li>
      <li><strong>Silver Ticket</strong> — compromise one service account's key, forge tickets for just that service. Never touches the KDC, so it never shows up in KDC logs.</li>
      <li><strong>Overpass-the-Hash</strong> — an NTLM hash <em>is</em> the RC4-HMAC Kerberos key for that account; a stolen hash becomes a real AS-REQ without ever knowing the plaintext password.</li>
      <li><strong>Pass-the-Ticket</strong> — no cracking or forging at all, just replaying a legitimate ticket lifted from memory.</li>
      <li><strong>MS14-068 (2014)</strong> — the historical proof of this pattern: a flaw in how the KDC validated the PAC's signature let an ordinary user forge a PAC claiming Domain Admin membership. The cryptography was sound; the validation logic around it wasn't.</li>
    </ul>

    <h2>The 2026 RC4 phase-out</h2>
    <p>
      CVE-2026-20833 is Microsoft's formal acknowledgment that letting the KDC issue
      RC4 service tickets by default is a live Kerberoasting risk. The fix is a
      staged change to <code>DefaultDomainSupportedEncTypes</code>, rolling out in
      phases:
    </p>
    <ul>
      <li><strong>Audit phase (from Jan 13, 2026)</strong> — updates log a warning (System log, KDCSVC event IDs 201–209) wherever an account's configuration still requires RC4. No behavior change yet.</li>
      <li><strong>Enforcement begins (from Apr 2026 updates)</strong> — the KDC default flips to <strong>AES-SHA1 only (bitmask 0x18)</strong>. Still rollback-able to audit mode if something breaks.</li>
      <li><strong>Enforcement locked (Jul 2026 cumulative updates)</strong> — same behavior as April, but rollback to audit mode is no longer available.</li>
    </ul>
    <p>
      Microsoft has not removed RC4 outright — services that genuinely still need it
      can explicitly opt back in via <code>msDS-SupportedEncryptionTypes</code> — but
      the default assumption for a domain in 2026 is now AES, not "whatever the
      client asked for."
    </p>

    <h2>Practical takeaway</h2>
    <ul>
      <li>If you're assessing an AD environment: check whether RC4 is still enabled for service accounts, and whether this year's Enforcement-phase update has actually landed — "patched" and "actually AES-only" aren't guaranteed to be the same thing yet.</li>
      <li>Kerberoasting and AS-REP Roasting are detection problems, not just patching problems — both are abuses of normal protocol features, so the real mitigation is strong, randomly generated service-account passwords and disabling needless "no preauth" flags, not just forcing AES.</li>
      <li>A Golden Ticket or Silver Ticket finding means the <code>krbtgt</code> or a service account key is already compromised — the fix is key rotation, not a config flag.</li>
      <li>When reading Kerberos CVEs, separate "a cipher broke" from "a trust boundary or validation step was skipped" — in this protocol's history, it's almost always the latter.</li>
    </ul>

    <h2>Sources</h2>
    <ul class="refs">
      <li><a href="https://www.rfc-editor.org/rfc/rfc4120" target="_blank" rel="noopener noreferrer">RFC 4120 — The Kerberos Network Authentication Service (V5)</a></li>
      <li><a href="https://www.rfc-editor.org/rfc/rfc3962" target="_blank" rel="noopener noreferrer">RFC 3962 — AES Encryption for Kerberos 5 (PBKDF2, 4096 iterations)</a></li>
      <li><a href="https://www.rfc-editor.org/rfc/rfc8009" target="_blank" rel="noopener noreferrer">RFC 8009 — AES + SHA-2 Encryption Types for Kerberos 5 (32768 iterations)</a></li>
      <li><a href="https://support.microsoft.com/en-us/kb/5073381" target="_blank" rel="noopener noreferrer">Microsoft KB — Managing Kerberos KDC RC4 usage for CVE-2026-20833</a></li>
      <li><a href="https://www.microsoft.com/en-us/windows-server/blog/2025/12/03/beyond-rc4-for-windows-authentication/" target="_blank" rel="noopener noreferrer">Microsoft — Beyond RC4 for Windows authentication</a></li>
      <li><a href="https://techcommunity.microsoft.com/blog/askds/what-is-going-on-with-rc4-in-kerberos/4489365" target="_blank" rel="noopener noreferrer">Microsoft Tech Community — What is going on with RC4 in Kerberos?</a></li>
    </ul>
  </ArticleLayout>
</template>
