<script setup>
import ArticleLayout from '../components/ArticleLayout.vue'

const accounting = String.raw`// Simplified share/index accounting used by most lending markets.
// Deposits and debts are stored as "scaled" amounts; a global index grows
// with interest, so nobody's balance has to be updated every block.

uint256 public liquidityIndex = 1e27;   // starts at 1.0 (ray, 27 decimals)
uint256 public borrowIndex    = 1e27;

mapping(address => uint256) public scaledDeposit;
mapping(address => uint256) public scaledDebt;

function balanceOf(address user) public view returns (uint256) {
    return scaledDeposit[user] * liquidityIndex / 1e27;
}

function debtOf(address user) public view returns (uint256) {
    return scaledDebt[user] * borrowIndex / 1e27;
}

function deposit(uint256 amount) external {
    accrueInterest();                              // ALWAYS first
    scaledDeposit[msg.sender] += amount * 1e27 / liquidityIndex;  // rounds down
    asset.transferFrom(msg.sender, address(this), amount);
}`

const healthFactor = String.raw`// Health factor: how safe a position is. Below 1.0 it can be liquidated.
//
//            sum( collateral_i * price_i * liquidationThreshold_i )
//   HF  =   --------------------------------------------------------
//                       sum( debt_j * price_j )
//
// Example: 10 ETH collateral at $3,000, liquidation threshold 80%,
//          borrowed 20,000 USDC.
//
//   HF = (10 * 3000 * 0.80) / 20000 = 24000 / 20000 = 1.2   -> safe
//
// If ETH drops to $2,400:
//   HF = (10 * 2400 * 0.80) / 20000 = 19200 / 20000 = 0.96  -> liquidatable`

const entryPoints = String.raw`| Function            | Who can call | Moves tokens | Changes debt | Checks HF after? |
|---------------------|--------------|--------------|--------------|------------------|
| deposit             | anyone       | in           | no           | n/a              |
| withdraw            | owner        | out          | no           | YES (must)       |
| borrow              | owner        | out          | +            | YES (must)       |
| repay               | anyone       | in           | -            | n/a              |
| liquidate           | anyone       | in + out     | - (victim)   | on victim        |
| flashLoan           | anyone       | out then in  | no           | fee + repayment  |
| transfer (receipt)  | owner        | none         | no           | YES (must)       |
| setCollateralFactor | admin        | none         | no           | affects everyone |`

const invariants = String.raw`Solvency
  I1  total borrows <= total deposits + accrued interest (per market)
  I2  contract token balance >= total deposits - total borrows + reserves
  I3  no account can end a transaction with HF < 1 unless it was already
      liquidatable before

Accounting
  I4  sum of all users' scaled deposits == total scaled deposits
  I5  indexes never decrease
  I6  accrueInterest() runs before any state change that reads balances

Liquidation
  I7  liquidation never increases the victim's debt
  I8  a healthy position (HF >= 1) can never be liquidated
  I9  the liquidator never receives more collateral than the victim has

Access
  I10 only the position owner (or an approved delegate) can borrow or
      withdraw against that position`

const forkTest = String.raw`// test/Fork.t.sol: start every audit with a mainnet fork
// forge test --fork-url $RPC_URL --match-contract ForkTest -vvv

import "forge-std/Test.sol";

contract ForkTest is Test {
    IPool pool = IPool(0x...);           // the deployed market you audit
    IERC20 weth = IERC20(0x...);
    IERC20 usdc = IERC20(0x...);
    address alice = makeAddr("alice");

    function setUp() public {
        deal(address(weth), alice, 10 ether);   // give Alice 10 WETH
    }

    function test_depositBorrowRepay() public {
        vm.startPrank(alice);
        weth.approve(address(pool), type(uint256).max);
        pool.deposit(address(weth), 10 ether);
        pool.borrow(address(usdc), 5_000e6);
        console.log("health factor", pool.healthFactor(alice));
        vm.stopPrank();
    }
}`
</script>

<template>
  <ArticleLayout
    title="How to audit a lending protocol, part 1: the mental model and the workflow"
    tag="Smart Contracts · Lending · Beginner"
    date="2026-12-10"
  >
    <p>
      Lending protocols hold more value than almost anything else in DeFi, and they
      break in surprisingly repeatable ways. This is the first of two articles. Part 1
      gives you the mental model and a step-by-step workflow. You'll learn what a
      lending protocol really does, which numbers must always stay true, and how to
      walk into a 20,000-line codebase without drowning.
      <RouterLink to="/writeups/lending-audit-2">Part 2</RouterLink> covers the attack
      classes that have actually drained lending markets, and how to hunt for each one.
    </p>

    <div class="callout">
      <p class="callout-label">In plain terms</p>
      <p>
        A lending protocol is a bank with no staff. People deposit money and earn interest.
        Other people borrow that money, but only after locking up more value than they
        borrow. If the locked value falls too far, anyone can repay part of the loan and
        take some of the collateral at a discount. Your job as an auditor is to find any
        sequence of actions where someone walks away with more than they put in.
      </p>
    </div>

    <h2>1. The four actors</h2>
    <ul>
      <li><strong>Lenders (suppliers)</strong> deposit assets and receive a receipt (cTokens, aTokens or vault shares) that grows in value as interest accrues.</li>
      <li><strong>Borrowers</strong> deposit collateral, then borrow other assets against it. They pay interest.</li>
      <li><strong>Liquidators</strong> are bots that repay unhealthy loans and receive collateral plus a bonus. They keep the system solvent.</li>
      <li><strong>Admins and governance</strong> list assets, set risk parameters (collateral factors, caps, oracles) and can often upgrade contracts.</li>
    </ul>
    <p>
      Every serious bug lets one of these actors take value from another, or from the
      protocol itself. Keep asking: <strong>who loses money if this line is wrong?</strong>
    </p>

    <h2>2. How the money is counted</h2>
    <p>
      Almost every lending market (Compound, Aave and most of their forks) avoids updating
      every user's balance every block. Instead it stores <em>scaled</em> balances and a
      global <strong>index</strong> that grows with interest. Your real balance is
      <code>scaled × index</code>.
    </p>
    <pre><code>{{ accounting }}</code></pre>
    <p>Three things to notice right away, because each one is a classic bug location:</p>
    <ul>
      <li><strong>Interest must accrue first.</strong> If any function reads balances before calling <code>accrueInterest()</code>, it uses a stale index and someone gets a discount.</li>
      <li><strong>Division rounds.</strong> Converting amounts to shares divides. The protocol must round <em>against</em> the user: fewer shares on deposit, more shares burned on withdraw, more debt on borrow.</li>
      <li><strong>The first depositor sets the exchange rate.</strong> When a market is empty, the rate is easiest to manipulate. Part 2 shows how this drained several Compound forks.</li>
    </ul>

    <h2>3. Health factor and liquidation</h2>
    <p>
      Collateral counts only partly. Each asset has a <strong>collateral factor</strong>
      (how much you can borrow against it) and a <strong>liquidation threshold</strong>
      (when you can be liquidated). The health factor combines them:
    </p>
    <pre><code>{{ healthFactor }}</code></pre>
    <p>
      When HF drops below 1, a liquidator repays part of the debt and receives collateral
      worth that amount <em>plus a bonus</em> (often 5–10%). In Aave v3, a liquidator can
      repay up to 50% of the debt in one call. That limit is the <strong>close
      factor</strong>. It rises to 100% when HF falls below 0.95.
    </p>
    <p>
      The bonus is a deliberate transfer from the borrower to the liquidator. If the math
      around it is wrong, either liquidators stop showing up (bad debt) or borrowers get
      over-liquidated (theft).
    </p>

    <h2>4. The invariants: write these down before reading code</h2>
    <p>
      An <strong>invariant</strong> is something that must be true after every single
      transaction. Writing them down first is the most important habit in auditing. You
      stop reading code passively and start hunting for the one path that breaks a rule.
    </p>
    <pre><code>{{ invariants }}</code></pre>
    <p>
      Not every protocol states these openly. Derive them from the docs and the
      whitepaper. A finding usually means one of these lines can be made false.
    </p>

    <h2>5. The workflow, step by step</h2>

    <h3>Step 1: Read before you open the code (2–4 hours)</h3>
    <ul>
      <li>Read the docs and the whitepaper. Write a one-page summary in your own words.</li>
      <li>Read every previous audit report. Note what was fixed and what was "acknowledged" (left unfixed on purpose).</li>
      <li>If it's a fork, find the parent (Compound v2, Aave v2/v3, Morpho, Euler) and <strong>diff it</strong>. The bugs usually live in what changed.</li>
    </ul>

    <h3>Step 2: Map the system (half a day)</h3>
    <p>
      List every contract, what it holds and who can call it. Then build an entry-point
      table. This table becomes your checklist for the rest of the audit.
    </p>
    <pre><code>{{ entryPoints }}</code></pre>
    <p>
      Pay special attention to anything that moves value <em>without</em> a health check.
      Receipt-token transfers, donations and "helper" functions added by the fork are
      frequent offenders.
    </p>

    <h3>Step 3: Follow the money (1–2 days)</h3>
    <p>
      Trace one full lifecycle line by line: deposit, borrow, interest accrues, price
      drops, liquidation, repay, withdraw. For every state variable that changes, ask:
    </p>
    <ul>
      <li>Is the index updated before this line reads it?</li>
      <li>Which direction does this division round, and who benefits?</li>
      <li>Is the price fresh, and could someone move it in the same transaction?</li>
      <li>Is the health check done <em>after</em> every change, including inside callbacks?</li>
      <li>What happens at the edges: zero amounts, the full balance, an empty market, one wei?</li>
    </ul>

    <h3>Step 4: Prove it on a fork</h3>
    <p>
      Never report a lending bug without a proof of concept. Fork mainnet with Foundry,
      give yourself tokens with <code>deal</code>, and replay the attack against the real
      deployed state.
    </p>
    <pre><code>{{ forkTest }}</code></pre>

    <h3>Step 5: Write the report</h3>
    <ul>
      <li><strong>Title:</strong> state the impact, not the code. "Attacker can borrow without collateral via X" beats "Missing check in Y".</li>
      <li><strong>Root cause:</strong> the exact line, and which invariant it breaks.</li>
      <li><strong>Impact:</strong> who loses, how much, and under what conditions.</li>
      <li><strong>PoC:</strong> a runnable Foundry test.</li>
      <li><strong>Fix:</strong> the smallest change that restores the invariant.</li>
    </ul>

    <h2>6. Beginner checklist</h2>
    <ul>
      <li>Every external function: does it call <code>accrueInterest()</code> first?</li>
      <li>Every <code>withdraw</code>, <code>borrow</code> and receipt <code>transfer</code>: is the health factor checked after the change?</li>
      <li>Every share conversion: does it round in the protocol's favor?</li>
      <li>Every price read: is it from an oracle, and is it checked for staleness?</li>
      <li>Every new market: what happens when it is empty?</li>
      <li>Every admin function: what is the worst value an admin could set?</li>
    </ul>

    <div class="callout">
      <p class="callout-label">Next</p>
      <p>
        You now have the map. <RouterLink to="/writeups/lending-audit-2">Part 2</RouterLink>
        goes through the seven attack classes behind most lending exploits (oracles,
        empty markets, missing health checks, reentrancy, liquidation math, interest
        accrual and configuration), with real incidents and a Foundry invariant harness.
      </p>
    </div>

    <h2>Sources</h2>
    <ul class="refs">
      <li><a href="https://github.com/compound-finance/compound-protocol" target="_blank" rel="noopener noreferrer">Compound v2 protocol source code</a></li>
      <li><a href="https://github.com/aave/aave-v3-core" target="_blank" rel="noopener noreferrer">Aave v3 core source code</a></li>
      <li><a href="https://github.com/foundry-rs/foundry" target="_blank" rel="noopener noreferrer">Foundry: the toolkit used for every test above</a></li>
    </ul>
  </ArticleLayout>
</template>
