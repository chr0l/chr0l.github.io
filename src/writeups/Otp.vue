<script setup>
import ArticleLayout from '../components/ArticleLayout.vue'
import OtpFlowDiagram from '../components/charts/OtpFlowDiagram.vue'
import TwoTimePadDiagram from '../components/charts/TwoTimePadDiagram.vue'
import BitFlipDiagram from '../components/charts/BitFlipDiagram.vue'
</script>

<template>
  <ArticleLayout
    title="One-Time Pad: the only cipher with a proof, and the two mistakes that erase it"
    tag="Cryptography · Applied Crypto Lab"
    date="2026-12-06"
  >
    <p>
      The One-Time Pad is the one cipher in this field with an actual
      mathematical proof behind it: used correctly, it is unbreakable, full
      stop, even against an attacker with unlimited computing power. It's also
      the easiest cipher to break completely by accident. I built
      <a href="https://github.com/chr0l/OTP" target="_blank" rel="noopener noreferrer">a small C/C++ lab</a>
      around exactly that gap — a correct OTP implementation in C, and an
      attack laboratory in C++ that reproduces, byte by byte, what happens the
      moment OTP's rules are broken. Everything below is runnable against that
      repo; none of the hex values are illustrative — they're the project's own
      regression-tested worked example.
    </p>

    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        Say you and a friend set up a messaging account together, and before you ever
        send a single message, you both secretly write down the exact same long list
        of random numbers on paper — a "pad." To send a message, you add each letter
        to the next number on the pad; your friend, holding an identical pad, subtracts
        the same numbers back off to read it. Use each page exactly once, then burn it,
        and this is mathematically unbreakable — not "hard to break," actually
        unbreakable, even against unlimited computing power. The rest of this article
        is about what happens the instant someone reuses a page.
      </p>
    </div>

    <h2>What OTP actually is</h2>
    <p>
      OTP is the simplest possible symmetric cipher: take a key made of truly
      random bytes, at least as long as the message, and XOR it byte-for-byte
      against the plaintext. That's the entire algorithm — no rounds, no
      substitution boxes, no key schedule. The repo's C implementation,
      <code>otp_xor()</code>, is a single loop over <code>uint8_t</code> bytes.
    </p>
    <p>
      XOR has a property that makes this cipher work at all: it's its own
      inverse. <code>A ⊕ B ⊕ B = A</code>. That means encryption and decryption
      are the identical operation run twice:
    </p>
    <OtpFlowDiagram />

    <h2>Perfect secrecy — the actual proof</h2>
    <p>
      Claude Shannon formalized this in 1949: a cipher has <strong>perfect
      secrecy</strong> if the ciphertext gives an observer zero information
      about the plaintext — the probability of any given plaintext stays the
      same whether or not you've seen the ciphertext. OTP achieves this
      exactly when four conditions all hold:
    </p>
    <ul>
      <li>the key is truly random — not a PRNG, not anything seeded from a predictable source;</li>
      <li>the key is at least as long as the message;</li>
      <li>the key is secret, known only to sender and receiver; and</li>
      <li>the key is used for <strong>exactly one</strong> message, ever.</li>
    </ul>
    <p>
      Every real cipher in production use today — AES, ChaCha20, all of
      them — trades this information-theoretic guarantee for a short, reusable
      key, because requiring a true random pad as long as every message you'll
      ever send is not practical at any scale. Their security is
      computational (secure because breaking them is infeasible); OTP's,
      when used correctly, is absolute.
    </p>
    <p>
      "When used correctly" is the entire rest of this article. Break
      condition four and the proof doesn't degrade gracefully — it collapses
      completely, and the collapse is reproducible with nothing more than a
      calculator.
    </p>

    <h2>The two-time pad: what key reuse actually leaks</h2>
    <p>
      The moment the same key encrypts two messages, an eavesdropper holding
      <em>only the two ciphertexts</em> — no key, no plaintext — can cancel the
      key out algebraically:
    </p>
    <pre><code>C1 ⊕ C2 = (M1 ⊕ K) ⊕ (M2 ⊕ K) = M1 ⊕ M2 ⊕ (K ⊕ K) = M1 ⊕ M2</code></pre>
    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        Say your messaging account above reuses page 1 of the pad for a second
        message instead of burning it after the first use. Anyone who intercepts
        both encrypted messages — without ever seeing the pad itself — can combine
        them and strip the pad out completely, leaving only the difference between
        the two original messages. That's not a theoretical risk; it's exact,
        guaranteed algebra, and below is the literal byte-for-byte version of it.
      </p>
    </div>
    <p>
      Here's that happening to real bytes. Alice sends two messages under the
      same reused key, <code>K = 3a71c40955a218</code>:
    </p>
    <TwoTimePadDiagram />
    <p>
      Run it yourself against the compiled binary —
      <code>otp_attack xor --c1 6a309d33649228 --c2 6a309d336c9228</code>
      returns <code>00000000080000</code>. Six of seven bytes land on
      <code>0x00</code> because the key cancelled <em>and</em> the underlying
      plaintext bytes happened to match. That one nonzero byte,
      <code>0x08</code>, is the single most misread value in this whole
      exercise: it is not "the character that was really there." It's purely
      <code>'1' ⊕ '9'</code> — proof the two plaintexts differ at that
      position, nothing more, until outside knowledge pins down which
      plaintext is which.
    </p>
    <p>
      That outside knowledge is exactly what a <strong>known-plaintext
      attack</strong> supplies. If the attacker already knows <code>M1</code>
      (a predictable header, a guessed format, a leak), they recover the key
      directly — <code>K = C1 ⊕ M1</code> — and then the second plaintext in
      full: <code>M2 = C2 ⊕ K</code>. Against the same example:
    </p>
    <pre><code>otp_attack known-plaintext --c1 6a309d33649228 --p1 5041593a313030 --c2 6a309d336c9228
# Recovered key:              3a71c40955a218
# Recovered second plaintext: 5041593a393030  ("PAY:900")</code></pre>
    <p>
      Without a confirmed known plaintext, the fallback is <strong>crib
      dragging</strong>: XOR a guessed fragment ("PAY:", "From:", a JSON brace)
      against a slice of <code>M1 ⊕ M2</code> and see whether the candidate
      that pops out looks like real text. It's iterative and judgment-driven,
      not automatic — a wrong crib just produces plausible-looking noise with
      no warning that it's wrong.
    </p>

    <h2>The other failure: malleability has nothing to do with key reuse</h2>
    <p>
      It's tempting to think "don't reuse keys" is the whole lesson. It isn't.
      XOR ciphers have a second, completely independent weakness:
      <strong>malleability</strong>. An attacker who can intercept and modify
      one single ciphertext in transit — never needing a second message, the
      key, or the plaintext — can force a chosen, predictable change in
      whatever the receiver decrypts:
    </p>
    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        Picture a bare-bones chat app where your friend's device sends commands like
        <code>"PAY:100"</code> to approve a $100 payment — literally the message from
        the worked example above. An attacker intercepting that ciphertext doesn't
        need the key, doesn't need a second message, and doesn't even need to know
        what <code>"PAY:100"</code> means. They just flip a few bits, and the
        receiving device decrypts something else entirely, with zero warning anything
        was tampered with — exactly what the diagram below shows, turning
        <code>"PAY:100"</code> into <code>"HAY:100"</code>.
      </p>
    </div>
    <BitFlipDiagram />
    <pre><code>C' = C ⊕ Δ
M' = C' ⊕ K = (C ⊕ Δ) ⊕ K = (C ⊕ K) ⊕ Δ = M ⊕ Δ</code></pre>
    <p>
      The receiver's decrypted message differs from the real one by exactly
      the attacker's chosen <code>Δ</code> — and there is no error, no
      exception, nothing to flag it. OTP has no concept of a malformed
      ciphertext: every byte string of the right length decrypts to
      <em>some</em> plaintext. This is a confidentiality cipher with
      <strong>zero</strong> integrity or authentication guarantee, and
      key reuse has nothing to do with why.
    </p>

    <h2>This isn't a toy problem — it's the actual history of broken crypto</h2>
    <p>
      Both failure modes have real-world casualties:
    </p>
    <ul>
      <li><strong>WEP</strong> reused short RC4 keystreams across packets through a tiny IV space — a direct instance of the two-time pad.</li>
      <li>Various "encrypted" file formats and legacy Office/PDF schemes shipped a single hardcoded or reused XOR/RC4 key across every file they produced — the exact attack in the diagram above, against any two files from the same tool.</li>
      <li><strong>Stream-cipher nonce reuse</strong> (reusing an AES-CTR or ChaCha20 nonce under the same key) reduces a modern cipher to the same two-time-pad math — any stream cipher is structurally "OTP with a pseudorandom, nonce-derived pad," and inherits OTP's key-reuse fragility exactly.</li>
      <li><strong>Padding-oracle and bit-flipping attacks</strong> against unauthenticated CBC-mode encryption (early SSL/TLS, pre-hardening JWT libraries) are direct descendants of the malleability principle above.</li>
    </ul>
    <p>
      Which is why every serious system today reaches for
      <strong>authenticated encryption</strong> (AEAD) instead of raw XOR
      streams. AES-GCM and ChaCha20-Poly1305 both still generate a
      pseudorandom pad and XOR it against the plaintext — structurally the
      same move as <code>otp_xor()</code> — but they add two things OTP
      doesn't have: the pad is derived from a short key plus a
      <strong>per-message nonce</strong> instead of requiring true randomness
      as long as the message, and an authentication tag closes the exact
      integrity hole the bit-flipping diagram demonstrates. Tamper with the
      ciphertext and the tag fails to verify — the receiver discards the
      message instead of silently decrypting attacker-controlled bytes.
      Neither achieves OTP's information-theoretic perfect secrecy; both trade
      that for keys that are short, reusable, and practical at real traffic
      volumes.
    </p>

    <h2>Practical takeaway</h2>
    <ul>
      <li>"Encrypted" and "secure" are not synonyms — OTP proves this more starkly than any other cipher, because its confidentiality really is perfect while its integrity is literally zero.</li>
      <li>If you ever see a system with a single hardcoded key reused across files or sessions, that's a two-time pad waiting to be XORed — check for it directly with the cancellation above.</li>
      <li>If you see raw XOR or an unauthenticated stream cipher protecting anything that crosses a trust boundary, assume it's bit-flippable until proven otherwise.</li>
      <li>Nonce reuse in AES-GCM or ChaCha20-Poly1305 isn't a theoretical nitpick — it's the same catastrophic failure in this article, just one key-derivation step removed.</li>
    </ul>

    <h2>Sources</h2>
    <ul class="refs">
      <li><a href="https://github.com/chr0l/OTP" target="_blank" rel="noopener noreferrer">chr0l/OTP — OTP implementation + key-reuse/malleability attack lab (source for every hex value above)</a></li>
      <li><a href="https://www.cs.virginia.edu/~evans/pdf/shannon1949.pdf" target="_blank" rel="noopener noreferrer">Claude Shannon, "Communication Theory of Secrecy Systems" (1949) — origin of perfect secrecy</a></li>
      <li><a href="https://csrc.nist.gov/pubs/sp/800/38/d/final" target="_blank" rel="noopener noreferrer">NIST SP 800-38D — the AES-GCM specification</a></li>
      <li><a href="https://www.rfc-editor.org/rfc/rfc8439" target="_blank" rel="noopener noreferrer">RFC 8439 — ChaCha20 and Poly1305 for IETF Protocols</a></li>
    </ul>
  </ArticleLayout>
</template>
