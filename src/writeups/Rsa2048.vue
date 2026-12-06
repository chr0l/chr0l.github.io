<script setup>
import ArticleLayout from '../components/ArticleLayout.vue'
import RsaKeygenDiagram from '../components/charts/RsaKeygenDiagram.vue'
import RsaFlowDiagram from '../components/charts/RsaFlowDiagram.vue'
import GnfsCostChart from '../components/charts/GnfsCostChart.vue'
import QubitChart from '../components/charts/QubitChart.vue'
</script>

<template>
  <ArticleLayout
    title="RSA-2048, in detail — and did AI actually break it?"
    tag="Cryptography · Fact Check"
    date="2026-12-06"
  >
    <p>
      In late November 2026, a rumor spread fast enough that Elon Musk amplified it and
      Germany's federal cybersecurity agency opened a review: that a frontier AI lab had
      quietly cracked RSA-2048, the asymmetric encryption scheme underneath most of the
      internet's key exchange, SSH, and code-signing infrastructure. This piece does two
      things: explains how RSA-2048 actually works, and then checks the claim against
      what's publicly verifiable.
    </p>

    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        If you've ever logged into your bank's website, SSH'd into a server, or seen a
        padlock icon next to a web address, you've relied on something built the same
        way RSA is. That's exactly why this rumor got taken seriously enough for a
        national cybersecurity agency to open a review: if RSA-2048 were really broken,
        it wouldn't just matter to cryptographers — any one of those everyday
        connections could, in principle, be read by whoever broke it.
      </p>
    </div>

    <h2>What RSA actually is</h2>
    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        Think of RSA like a mailbox with a slot in the front. Anyone can drop a letter
        in — that's the public key, and it's fine for everyone to have it. But only the
        person holding the actual key to the box can open it and read what's inside —
        that's the private key. The "hard math problem" behind RSA is: if someone hands
        you the mailbox and nothing else, can you work out a key that opens it? For a
        2048-bit mailbox, the honest answer today is no — this piece shows exactly how
        big that gap is, in real numbers, not hand-waving.
      </p>
    </div>
    <p>
      RSA is a <strong>trapdoor function</strong>: easy to compute in one direction, and
      believed to be computationally infeasible to reverse without a secret — unless you
      can solve a specific hard math problem. For RSA, that problem is
      <strong>integer factorization</strong>: given a large number <code>n</code> that is
      the product of two large primes, recover those primes.
    </p>
    <p>
      "2048" refers to the bit-length of <code>n</code> — a 2048-bit modulus, roughly 617
      decimal digits. Doubling the bit-length doesn't double the difficulty of factoring
      it; the best known classical algorithm scales <strong>sub-exponentially</strong>,
      which is exactly why the gap between "we factored an 896-bit number" and "we broke
      a 2048-bit key" is so much larger than it sounds.
    </p>

    <h2>Key generation</h2>
    <p>
      Generating an RSA key pair comes down to five steps. The two primes are the only
      real secret; everything else is derived from them.
    </p>
    <RsaKeygenDiagram />

    <h2>Encryption and decryption</h2>
    <p>
      Once the keys exist, the actual cryptographic operation is modular exponentiation
      — fast, and the same operation in both directions, just with a different exponent.
    </p>
    <RsaFlowDiagram />
    <p>
      The entire security claim rests on one asymmetry: computing <code>c = mᵉ mod n</code>
      is fast given <code>n</code> and <code>e</code> (both public), but computing
      <code>d</code> from <code>n</code> and <code>e</code> alone requires knowing
      <code>φ(n)</code> — which requires knowing <code>p</code> and <code>q</code> — which
      requires factoring <code>n</code>. No one has published a way to skip that step.
    </p>

    <h2>Why 2048 bits specifically</h2>
    <p>
      1024-bit RSA was the old default; NIST deprecated it for new use around 2013 as
      factoring hardware and techniques improved. 2048-bit has been the practical
      minimum recommendation since, with 3072- and 4096-bit used where a longer security
      horizon is wanted. The jump from 1024 to 2048 bits isn't cosmetic — under the
      General Number Field Sieve (GNFS), the best known classical factoring algorithm,
      it represents a cost increase of many orders of magnitude, not a doubling.
    </p>

    <h2>The November 2026 rumor, chronologically</h2>
    <ul>
      <li><strong>Nov 28, 2026</strong> — developer Franz Bruckhoff posted on X that he'd heard rumors a frontier AI lab had cracked 2048-bit RSA, and suggested precautions like rotating RSA-based SSH keys. No lab was named, no evidence was shown.</li>
      <li><strong>Nov 29, 2026</strong> — Elon Musk replied that he'd "heard this from a few people," without naming a source or offering evidence of his own.</li>
      <li><strong>Following days</strong> — Germany's BSI (its federal information-security agency) said its cryptography team was reviewing the claim, declining further comment until it concluded. Reuters reported no public, verifiable evidence existed that any lab had broken RSA-2048. UCL computer science professor Steven Murdoch was quoted saying the result "currently looking like the result is no."</li>
    </ul>
    <p>
      As of this writing, nothing has changed that assessment: no AI lab has published a
      factored RSA-2048 modulus, a broken real-world key, or any artifact that would
      constitute evidence.
    </p>

    <h2>What actually happened with AI and factoring</h2>
    <p>
      The rumor almost certainly grew out of a real, much smaller result. Over September
      2026, two AI-assisted factoring records were set — using AI coding agents as
      <strong>engineering labor</strong>, not as a new cryptanalytic method:
    </p>
    <ul>
      <li>
        <strong>Sep 3, 2026</strong> — Eric Lu, a researcher at Cognition, used the
        company's Devin agent to port the open-source <code>CADO-NFS</code> factoring
        toolkit to run on GPUs, and posted a factor of RSA-260 (862 bits).
      </li>
      <li>
        <strong>Sep 19, 2026</strong> — Stephen Weis, an engineer at Anthropic, published
        the full factorization of RSA-896 (896 bits, a 270-digit number from the original
        RSA Factoring Challenge), using Claude to do the same kind of GPU port and to
        orchestrate roughly 2,048 GPUs over about 30 GPU-years of compute, spread across
        roughly 10 days of idle data-center capacity.
      </li>
    </ul>
    <p>
      Both used the same algorithm that's been state-of-the-art since the 1990s — GNFS,
      via CADO-NFS. <strong>No new mathematics was involved.</strong> The AI's contribution
      was writing and debugging the GPU port and managing the compute cluster; the
      factoring itself ran on ordinary, publicly known techniques. The previous record,
      RSA-250 (829 bits), was set in 2020 on CPUs alone, at roughly 2,700 CPU core-years
      of compute.
    </p>

    <h2>How big is the actual gap to RSA-2048?</h2>
    <p>
      This is the number that matters, and it's where the rumor falls apart. Using the
      standard GNFS heuristic complexity formula — the same model the field uses to
      compare key sizes — normalized to the real 2020 RSA-250 record:
    </p>
    <GnfsCostChart />
    <p>
      RSA-896 took roughly 6.7× the effort of RSA-250 — consistent with what was actually
      spent (2,700 CPU core-years versus about 30 GPU-years, with the GPU port and better
      tooling accounting for most of the efficiency gain, not a smaller problem). RSA-2048
      is modeled at roughly <strong>2.33 × 10¹¹ times</strong> that baseline cost — on
      the order of hundreds of billions of times harder than the record AI-assisted
      run from September 2026. Both the GPU-years-to-date and the compute budgets of even
      the largest AI labs are nowhere near closing that gap classically.
    </p>

    <h2>What about quantum computers?</h2>
    <p>
      The only known method that breaks RSA in <em>polynomial</em> time rather than
      sub-exponential time is Shor's algorithm, run on a fault-tolerant quantum computer
      — a fundamentally different threat model from "more GPUs." Estimates for what that
      requires have fallen sharply as the error-correction schemes have improved:
    </p>
    <QubitChart />
    <p>
      Even the most optimistic 2026 preprint estimate — tens of thousands of physical
      qubits with specific error rates, sustained for the computation — is roughly
      two orders of magnitude beyond the largest machines that exist today. Logical
      qubit counts (the error-corrected, "useful" qubits after overhead) have stayed in
      the thousands since Stephane Beauregard's 2003 circuit design; it's the physical
      qubit overhead for error correction that keeps shrinking. "RSA-2048 falls to a
      quantum computer" remains a real, planned-for future event — just not a 2026 one.
    </p>

    <h2>Practical takeaway</h2>
    <p>
      Nothing here changes what a working pentester or bug bounty hunter should actually
      do:
    </p>
    <ul>
      <li>Deployed RSA-2048 keys are not at risk from this record, classically or via any public quantum result.</li>
      <li>RSA-1024, if you still find it in the wild (old certs, legacy embedded systems, some SSH host keys), is a legitimately weaker target than it was five years ago — AI-accelerated classical factoring narrows that gap faster than RSA-2048's.</li>
      <li>Post-quantum migration is a real, separate, already-scheduled industry shift — NIST has pointed to 2030 as a target for beginning to retire RSA/ECC in favor of PQC algorithms — and it has nothing to do with this rumor cycle.</li>
      <li>Treat unsourced "AI broke encryption" claims the way you'd treat an unverified CVE: check for a published artifact (a factored modulus, a decrypted ciphertext, reproducible steps) before updating your threat model.</li>
    </ul>

    <blockquote>
      No new math, no broken assumption — just better engineering applied to an old
      algorithm, at a scale still many orders of magnitude short of the target.
    </blockquote>

    <h2>Sources</h2>
    <ul class="refs">
      <li><a href="https://securityaffairs.com/204348/hacking/bsi-reviews-unproven-rsa-2048-cracking-claim.html" target="_blank" rel="noopener noreferrer">Germany's BSI reviews unproven RSA-2048 cracking claim — Security Affairs</a></li>
      <li><a href="https://x.com/elonmusk/status/2127095392907248028" target="_blank" rel="noopener noreferrer">Elon Musk's reply to Franz Bruckhoff — X</a></li>
      <li><a href="https://quantumzeitgeist.com/factoring-rsa-896-using-claude/" target="_blank" rel="noopener noreferrer">RSA-896 factored using Claude — Stephen Weis, via Quantum Zeitgeist</a></li>
      <li><a href="https://postquantum.com/security-pqc/rsa-896-factored-claude-gpus/" target="_blank" rel="noopener noreferrer">RSA-896 factored with Claude on GPUs — PostQuantum.com</a></li>
      <li><a href="https://blog.google/security/tracking-cost-of-quantum-factori/" target="_blank" rel="noopener noreferrer">Tracking the cost of quantum factoring — Google Security Blog</a></li>
      <li><a href="https://socradar.io/blog/rsa-2048-break-rumor-ai-cryptanalysis/" target="_blank" rel="noopener noreferrer">RSA-2048 break rumor and AI cryptanalysis — SOCRadar</a></li>
    </ul>
  </ArticleLayout>
</template>
