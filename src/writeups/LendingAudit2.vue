<script setup>
import ArticleLayout from '../components/ArticleLayout.vue'

const oracleBad = String.raw`// BAD: collateral priced from an AMM's spot reserves.
// One flash loan can move this price within the same transaction.
function getPrice(address token) public view returns (uint256) {
    (uint112 r0, uint112 r1, ) = IUniswapV2Pair(pair).getReserves();
    return uint256(r1) * 1e18 / uint256(r0);
}`

const oracleGood = String.raw`// BETTER: Chainlink with the checks auditors look for.
function getPrice() public view returns (uint256) {
    (uint80 roundId, int256 answer, , uint256 updatedAt, uint80 answeredInRound)
        = feed.latestRoundData();

    require(answer > 0, "bad price");
    require(block.timestamp - updatedAt <= MAX_DELAY, "stale price");   // heartbeat
    require(answeredInRound >= roundId, "stale round");

    // On L2s: also check the sequencer uptime feed and a grace period.
    // For long-tail assets: compare against the feed's min/max bounds.
    return uint256(answer) * 1e10;   // 8 -> 18 decimals: check every feed!
}`

const emptyMarket = String.raw`// Compound v2 style: exchangeRate = (cash + borrows - reserves) / totalSupply
//
// 1. A new market is listed with zero supply.
// 2. Attacker mints, then redeems almost everything, leaving 2 wei of shares.
// 3. Attacker DONATES a large amount of the underlying directly to the
//    contract (plain transfer, no mint). Cash jumps, totalSupply stays 2.
//    Now 1 wei of shares is "worth" a huge amount.
// 4. Those 2 wei of shares are used as collateral to borrow other assets
//    from the protocol.
// 5. Attacker calls redeemUnderlying(amount) for slightly less than the
//    value of one share. The shares to burn are computed as
//        amount * 1e18 / exchangeRate
//    which ROUNDS DOWN to 1 wei instead of ~2. The attacker withdraws
//    nearly all the donation while keeping the borrowed assets.
//
// The borrow is now under-collateralized and the protocol eats the loss.`

const emptyFix = String.raw`// Fixes you should expect to see (and test):
// - Seed every new market with a small deposit and burn those shares
//   ("dead shares"), in the same transaction as listing.
// - Track cash internally instead of reading balanceOf(this), so
//   donations don't move the exchange rate.
// - Round up when converting assets -> shares on redeem/withdraw.
// - Virtual shares/assets offset (OpenZeppelin ERC4626 style).`

const missingCheck = String.raw`// Euler Finance (March 2023, about $197M) in one picture:
//
// donateToReserves(subAccountId, amount) burned the caller's eTokens
// (their collateral) and gave them to reserves... but did NOT check the
// caller's health factor afterwards.
//
// Attacker:
//  1. flash-loans DAI, deposits, and leverages up with mint()
//  2. donates a large chunk of eTokens -> own position is now deeply
//     insolvent (debt > collateral)
//  3. liquidates themself from a second account. Euler's liquidation
//     discount grew with how unhealthy the position was, so the
//     liquidator side received collateral worth more than the debt
//     it took on
//  4. withdraws the profit, repays the flash loan
//
// Lesson: EVERY function that reduces collateral or increases debt
// must end with a health check. Search for all of them.`

const reentrancy = String.raw`// Classic CEI violation in a borrow function:
function borrow(uint256 amount) external {
    require(isHealthyAfter(msg.sender, amount), "unhealthy");
    payable(msg.sender).call{value: amount}("");   // INTERACTION first
    accountDebt[msg.sender] += amount;             // EFFECT after: too late
}
// During the call, the attacker re-enters and borrows again (or exits the
// market / withdraws collateral) while their debt is still unrecorded.
//
// Where to look:
// - native ETH sends (call, transfer)
// - tokens with hooks: ERC777, ERC1155, some ERC721 receivers
// - flash loan callbacks
// - cross-function: re-entering a DIFFERENT function that trusts the
//   same not-yet-updated state
// - read-only: a view function (e.g. an LP token price) read from inside
//   another protocol's callback while its state is mid-update`

const liquidationList = String.raw`Liquidation questions to answer for every protocol:

  Math
  - Can bonus + repaid amount ever exceed the victim's collateral?
    -> liquidator reverts or the remainder becomes bad debt
  - Are decimals normalised (USDC 6, WBTC 8, most tokens 18)?
  - Is the close factor enforced, or can one call wipe the whole position?
  - Can a position be left with dust that no one will ever liquidate?

  Who and when
  - Can someone liquidate themself for profit?
  - Can a healthy position be liquidated (wrong price, stale index)?
  - Is liquidation possible while repay is paused? (users can't save
    themselves, liquidators still can = unfair)

  Can liquidation be blocked? (this causes bad debt)
  - Collateral token reverts on transfer to the liquidator
    (USDC/USDT blacklist, paused token)
  - Victim has so many tiny positions that the loop runs out of gas
  - Victim front-runs with a 1-wei repay so the liquidation reverts
  - Liquidation reads an oracle that is reverting or stale`

const interest = String.raw`// Bugs around interest accrual:
//
// 1) Path that skips accrueInterest():
function liquidate(address user) external {
    // missing accrueInterest() -> debt and index are stale
    uint256 debt = debtOf(user);    // too low: interest not included
    ...
}
//
// 2) Rate model edge cases:
//    - utilization = borrows / (cash + borrows - reserves)
//      can it exceed 100% when reserves grow? divide by zero at empty?
//    - interest per second * huge elapsed time -> overflow after a
//      long pause?
//
// 3) Index precision with flash loans in a fresh market
//    (Radiant Capital, January 2024, about $4.5M): repeated flash
//    loans in an almost empty market pumped the liquidity index, and a
//    rounding error in withdraw turned it into profit.`

const handler = String.raw`// test/invariant/Handler.sol: bounded actions the fuzzer can call
contract Handler is Test {
    Pool pool;
    MockERC20 asset;
    MockOracle oracle;
    address[] actors;

    // ghost variables: the handler's own record of what SHOULD be true
    uint256 public lastBorrowIndex;
    uint256 public sumScaledDeposits;

    constructor(Pool _p, MockERC20 _a, MockOracle _o) {
        pool = _p; asset = _a; oracle = _o;
        for (uint i; i < 5; i++) actors.push(makeAddr(string(abi.encode(i))));
    }

    function deposit(uint256 who, uint256 amt) external {
        address a = actors[who % actors.length];
        amt = bound(amt, 1, 1e30);
        asset.mint(a, amt);
        vm.startPrank(a);
        asset.approve(address(pool), amt);
        pool.deposit(amt);
        vm.stopPrank();
    }

    function borrow(uint256 who, uint256 amt) external {
        address a = actors[who % actors.length];
        amt = bound(amt, 1, pool.maxBorrow(a) + 1);
        vm.prank(a);
        try pool.borrow(amt) {} catch {}
    }

    function movePrice(uint256 bps) external {
        bps = bound(bps, 5_000, 15_000);           // -50% .. +50%
        oracle.setPrice(oracle.price() * bps / 10_000);
    }

    function warp(uint256 secs) external {
        vm.warp(block.timestamp + bound(secs, 1, 30 days));
    }

    function liquidate(uint256 liq, uint256 victim) external {
        address l = actors[liq % actors.length];
        address v = actors[victim % actors.length];
        vm.prank(l);
        try pool.liquidate(v) {} catch {}
    }
}`

const invariantTest = String.raw`// test/invariant/Lending.invariant.t.sol
contract LendingInvariants is StdInvariant, Test {
    Pool pool; Handler handler;

    function setUp() public {
        // deploy pool, asset, oracle ...
        handler = new Handler(pool, asset, oracle);
        targetContract(address(handler));
    }

    // I2: the pool can always pay back what it owes
    function invariant_solvency() public view {
        assertGe(
            asset.balanceOf(address(pool)) + pool.totalBorrows(),
            pool.totalDeposits() + pool.totalReserves()
        );
    }

    // I5: indexes never go down
    function invariant_indexMonotonic() public view {
        assertGe(pool.borrowIndex(), handler.lastBorrowIndex());
    }

    // I4: sum of users == total
    function invariant_sumOfBalances() public view {
        assertEq(handler.sumScaledDeposits(), pool.totalScaledDeposits());
    }
}
// foundry.toml
// [invariant]
// runs = 512
// depth = 100
// fail_on_revert = false`
</script>

<template>
  <ArticleLayout
    title="How to audit a lending protocol, part 2: where they actually break"
    tag="Smart Contracts · Lending · Mid level"
    date="2026-12-10"
  >
    <p>
      In <RouterLink to="/writeups/lending-audit-1">part 1</RouterLink> we built the
      mental model: share/index accounting, health factor, liquidation, the invariant
      list and a workflow. This part is the hunting guide. It covers seven attack
      classes behind most real lending exploits. For each one you get the mechanism,
      a real incident, what to grep for, and how to prove it.
    </p>

    <div class="callout">
      <p class="callout-label">How to use this</p>
      <p>
        Don't read the codebase top to bottom. Take one class at a time, find every place
        in the code where it could apply, and either rule it out or write a PoC. A
        checked-off list of "ruled out, and why" is worth as much as a finding: it's
        where you spend your time next week.
      </p>
    </div>

    <h2>1. Oracle manipulation</h2>
    <p>
      The protocol values collateral with a price. If an attacker can move that price,
      even for one transaction, they can borrow far more than their collateral is
      really worth.
    </p>
    <pre><code>{{ oracleBad }}</code></pre>
    <p>
      <strong>Real incidents:</strong> Mango Markets (October 2022, over $110M) was
      drained after the attacker pumped the price of the MNGO token and borrowed against
      it. Cream Finance (October 2021, about $130M) was drained by inflating the price of
      a yield-bearing vault token through a donation. Inverse Finance (April 2022, about
      $15M) used a TWAP oracle whose window was short enough to manipulate.
    </p>
    <pre><code>{{ oracleGood }}</code></pre>
    <p><strong>What to check:</strong></p>
    <ul>
      <li>Where does every price come from? AMM spot reserves or <code>balanceOf</code>-based prices are almost always exploitable with a flash loan.</li>
      <li>Chainlink: staleness check per feed (heartbeats differ), positive answer, correct decimals per feed.</li>
      <li>Circuit breakers: some feeds stop at a minimum price. In May 2022, when LUNA crashed, protocols such as Venus and Blizz Finance kept valuing it at the floor and lost millions.</li>
      <li>L2 deployments: is the sequencer uptime feed checked, with a grace period after it comes back?</li>
      <li>Vault and LP tokens used as collateral: can their price per share be pumped by a donation?</li>
    </ul>

    <h2>2. Empty markets and exchange-rate inflation</h2>
    <p>
      This is the most repeated lending exploit of the last few years, mostly against
      Compound v2 forks. It needs a market with (almost) zero supply, usually one that
      was just listed.
    </p>
    <pre><code>{{ emptyMarket }}</code></pre>
    <p>
      <strong>Real incidents:</strong> Hundred Finance (April 2023, about $7M) and Sonne
      Finance (May 2024, about $20M) both lost funds this way. In Sonne's case the attack
      happened right after a new market was activated, before anyone had deposited.
    </p>
    <pre><code>{{ emptyFix }}</code></pre>
    <p>
      <strong>What to check:</strong> how new markets are listed (in one transaction with a
      seed deposit, or over several governance steps an attacker can front-run), whether
      cash is tracked internally or read from <code>balanceOf</code>, and the rounding
      direction of every share conversion. ERC4626 vaults used as collateral have the
      same "first depositor" problem.
    </p>

    <h2>3. Missing health checks</h2>
    <p>
      Teams check health in <code>borrow</code> and <code>withdraw</code>. They forget the
      less obvious functions that also reduce collateral or add debt.
    </p>
    <pre><code>{{ missingCheck }}</code></pre>
    <p><strong>What to check:</strong> list every function that does any of the following, and confirm each one ends with a health check:</p>
    <ul>
      <li>burns or transfers receipt tokens (transfer, transferFrom, donate, redeem)</li>
      <li>mints debt (borrow, leverage/mint helpers, flash loan "open position" modes)</li>
      <li>disables an asset as collateral or exits a market</li>
      <li>changes which sub-account or delegate owns a position</li>
    </ul>

    <h2>4. Reentrancy</h2>
    <p>
      Lending protocols send tokens out in the middle of complex state updates, so the
      checks-effects-interactions order matters a lot.
    </p>
    <pre><code>{{ reentrancy }}</code></pre>
    <p>
      <strong>Real incidents:</strong> Rari Capital's Fuse pools (April 2022, about $80M)
      sent ETH before updating borrow state, so the attacker re-entered and pulled their
      collateral out. Cream Finance (August 2021, about $18M) was re-entered through the
      ERC777-style hook of the AMP token. dForce (February 2023, about $3.6M) was hit by
      <strong>read-only reentrancy</strong>: it read a Curve LP price while Curve was
      mid-update.
    </p>
    <p>
      <strong>What to check:</strong> every external call and token transfer, and what state
      has <em>not</em> been updated yet at that moment. A <code>nonReentrant</code> modifier
      on one function does not protect a different function, or another protocol reading
      your view functions.
    </p>

    <h2>5. Liquidation logic</h2>
    <p>
      Liquidation is where the most math and the most money meet. Bugs here either let
      someone steal from borrowers, or stop liquidations so bad debt builds up.
    </p>
    <pre><code>{{ liquidationList }}</code></pre>
    <p>
      Blocked liquidations are easy to dismiss as "just DoS". In lending, a liquidation
      that can't execute during a price crash turns directly into <strong>bad debt</strong>
      for lenders, and that is usually High severity.
    </p>

    <h2>6. Interest accrual and rounding</h2>
    <p>
      Interest bugs are quiet. They rarely look dangerous line by line, but they compound.
    </p>
    <pre><code>{{ interest }}</code></pre>
    <p><strong>What to check:</strong></p>
    <ul>
      <li>Every entry point calls accrue first, including liquidate, flash loan, and view functions used by other contracts.</li>
      <li>Rounding direction in all four conversions: deposit, withdraw, borrow, repay. Each must favor the protocol.</li>
      <li>Zero and one-wei edge cases: deposit 1 wei, repay more than the debt, withdraw everything.</li>
      <li>Rate model at 0% and 100% utilization, and after a long period with no interactions.</li>
    </ul>

    <h2>7. Configuration, tokens and admin</h2>
    <p>
      Many losses come from correct code with dangerous settings, or from token behavior
      the code didn't expect.
    </p>
    <ul>
      <li><strong>Collateral factors for thin assets:</strong> a token with low on-chain liquidity can't be liquidated without crashing its price. Look for missing supply and borrow caps.</li>
      <li><strong>Weird tokens:</strong> fee-on-transfer (received less than sent), rebasing (balance changes on its own), tokens with hooks, tokens that revert on zero transfers, non-18 decimals.</li>
      <li><strong>Admin power:</strong> can an admin change the oracle, upgrade the contracts or seize funds without a timelock? Even when it's "trusted", say so in the report.</li>
      <li><strong>Pausing:</strong> which actions can be paused separately? Pausing repay without pausing liquidation is a bug.</li>
    </ul>

    <h2>8. Let a fuzzer attack your invariants</h2>
    <p>
      Manual review finds the logic. Invariant fuzzing finds the sequence you didn't think
      of. Turn the invariants from part 1 into code, and give the fuzzer a handler with
      realistic, bounded actions: deposit, borrow, move the price, warp time, liquidate.
    </p>
    <pre><code>{{ handler }}</code></pre>
    <pre><code>{{ invariantTest }}</code></pre>
    <p>
      When an invariant breaks, Foundry prints the exact call sequence. Shrink it, replay it
      on a mainnet fork, and you have your PoC. Keep the handler <strong>realistic</strong>:
      a fuzzer that can set any price will "break" solvency in ways no attacker could. Bound
      the inputs to what is actually possible on-chain, then report only what survives.
    </p>

    <h2>9. A time plan for a real audit</h2>
    <ul>
      <li><strong>Day 1:</strong> docs, previous audits, diff against the parent protocol, invariant list (part 1).</li>
      <li><strong>Days 2–3:</strong> classes 1–3 (oracles, empty markets, health checks). Most critical bugs live here.</li>
      <li><strong>Days 4–5:</strong> classes 4–6 (reentrancy, liquidation, interest and rounding).</li>
      <li><strong>Day 6:</strong> invariant fuzzing running in the background while you review configuration and admin (class 7).</li>
      <li><strong>Last day:</strong> PoCs for everything, then write reports. An unproven finding is a guess.</li>
    </ul>

    <h2>10. How to practise</h2>
    <p>
      The fastest way to get good is to reproduce real exploits. Pick one incident from
      this article, read the post-mortem, then rebuild the attack yourself on a fork at the
      block before it happened, without looking at the exploit code. Only when you're stuck,
      compare with the public reproduction.
    </p>

    <div class="callout">
      <p class="callout-label">The one rule</p>
      <p>
        Every lending exploit in this article broke one invariant from part 1. Write the
        invariants first, then spend your whole audit trying to break them.
      </p>
    </div>

    <h2>Sources</h2>
    <ul class="refs">
      <li><a href="https://github.com/SunWeb3Sec/DeFiHackLabs" target="_blank" rel="noopener noreferrer">DeFiHackLabs: Foundry reproductions of real DeFi exploits</a></li>
      <li><a href="https://rekt.news/leaderboard/" target="_blank" rel="noopener noreferrer">rekt.news leaderboard: post-mortems of the largest incidents</a></li>
      <li><a href="https://docs.chain.link/data-feeds" target="_blank" rel="noopener noreferrer">Chainlink Data Feeds documentation (heartbeats, L2 sequencer feeds)</a></li>
      <li><a href="https://docs.openzeppelin.com/contracts/5.x/erc4626" target="_blank" rel="noopener noreferrer">OpenZeppelin: ERC4626 and the inflation attack</a></li>
      <li><a href="https://github.com/compound-finance/compound-protocol" target="_blank" rel="noopener noreferrer">Compound v2 protocol source code</a></li>
      <li><a href="https://github.com/aave/aave-v3-core" target="_blank" rel="noopener noreferrer">Aave v3 core source code</a></li>
    </ul>
  </ArticleLayout>
</template>
