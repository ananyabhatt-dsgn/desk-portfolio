title: SIP pause
tag: Investing app feature, designed for Groww
accent: #006B52
lede: Pause before you pause: a small change inside Groww that helps young investors decide calmly when the market first falls.
meta: Group project, Systems design, M.Des Interaction Design, DTU · Team of 4 · November 2026
cover: cover.png
problem: Young investors stop their SIPs at the first market fall, ==locking in the loss and missing the recovery== that usually follows. Of SIPs opened in 2023, 48% closed within a year, up from 35% for those opened in 2020.
deck: deck.pdf
role: Team of 4, with Abhinaba Dash, Kavita Pallavi and Mayank Saini. ==My part: the UX research==, and the UX and UI decisions it shaped. The visual UI was designed by my teammates.
outcome: Seven of Groww's screens change a little and two are new, all switched off with one toggle. Tested with 6 young investors: ==none found it pushy==, and those who had stopped SIPs before said it could calm them down.

---

!! I did not design the visual UI. My contribution was on the UX side: ==I worked on the UX research (interviews, and primary and secondary research) and used its insights to shape the UX and UI decisions: what each screen should show, and why.== For example, the team's first version showed the investor's own note every time they wanted to skip an instalment. I proposed limiting it, since a reminder at every skip would feel invasive rather than supportive. The note now appears only from the third skip in a row, and when cancelling.

## Every investing decision sits inside a system

This was a systems design project, so we started wide: an investor's journey from research to monitoring, and the outer forces around it. Regulators, apps, fund houses, family, the news. Each one matters most at a different step.

![The investor's journey and the forces that shape it, with where each matters most.](02-system.png)

## We picked the moment where helping hurts no one

We found three places where the system breaks: people who open accounts and never invest, young F&O traders who keep losing small amounts, and young investors who stop their SIPs at the first market fall.

We chose the third. ==Investor, fund house and app all gain when the investor stays==, so helping here works against no one in the system, and it happens at one clear moment: the first fall.

![Three moments where the system breaks, and how much each conflicts with the system.](03-moments.png)

## Young investors are leaving earlier

The share of SIPs closed within a year rose from 35% for accounts opened in 2020 to 48% for those opened in 2023. Only 12% of direct-plan SIPs are still running after five years, against 23% of advisor-guided ones. And 79.7% of households prefer safety of capital over higher returns.

![Early SIP closures, guidance and safety. Sources: NISM, SEBI Investor Survey 2025.](04-evidence.png)

## A loop that feeds itself

The market falls. The screen shows only red numbers. Fear and family pressure build ("how much did you lose?"), the SIP is stopped at a low point, the loss becomes real, and trust drops before the next fall. ==The investor is not the problem: the information they see at that moment is.==

![The fear loop, and where we act: between the red numbers and the fear.](06-loop.png)

>> The leverage point is timing, not information.

==Investors usually have the information. It just does not reach them at the moment they decide.== And any change has to respect the system's rules: the market will fall again, only registered advisers may advise, apps like Groww cannot recommend funds, and dark patterns that make leaving harder are not allowed.

> How might we bring the right facts to young investors at the moment they decide, without telling them what to do?

## Facts and their own words, never advice

We show only facts and the investor's own words, and we chose every phrase so nothing on screen reads as advice or pressure. "Buy the dip" was out: it is advice to invest more. So was "Don't cancel now, you'll lose out", which is pressure, and "Switch to this safer fund", which is advice (even index funds are rated very high risk).

![What we chose to show, and the words we chose not to use.](08-leverage.png)

## Fit into the system. Don't add a layer.

Seven of Groww's existing screens change a little, and two are new. ==One switch in Settings turns it all off, and Groww works exactly as before.==

![The changes across starting a SIP and a market fall: changed, new and existing screens.](09-flow.png)

## Set it up while calm

Most of the work happens before any fall. The fund page shows the worst past fall before you invest. Starting a SIP shows a goal and a plain total, with no growth guess. And an optional dip plan asks: if markets fall, what should we remind you? ==You write it while you are calm.==

![Fund page, Start SIP and the dip plan.](10-calm.png)

## Facts in plain words when fear hits

On a fall day the dashboard explains what happened: how far small caps have fallen, and that past recoveries took 7 to 25 months. The investor's own note comes back only when it matters, from the third skip in a row.

![The calm fall card, the dip plan on the SIP, and their own note on the skip sheet.](11-fear.png)

## The reason decides the help

After Groww's existing reason screen, there is at most one more screen, matched to the reason given. Not satisfied with returns: past falls and their own SIP so far. Can't invest for a while: their note, then pause, skip or lower. Fund too risky: one fact, then lower-risk funds. ==Cancel is always two taps away.==

![Groww's reason screen, then the one screen of help for each reason.](12-reason.png)

## Tested with the people it is for

We tested with 6 people aged 22 to 26. Four already use Groww, and three had skipped or cancelled a SIP before. What they told us, paraphrased:

> "The information came at the right moment, and it never felt pushy."

> "Comparing this fall with past falls was the most useful part, with my own note next to it."

![Who we tested with, and what they said.](13-test.png)

## What testing changed

Seven things changed. "Want to withdraw money" didn't match how people think, so it became "Can't invest for a few months". A "redeem some money" option encouraged inconsistent investing, so it went. A growth projection marked "not a promise" felt pointless, so it became a plain total of what you will put in. The note on every skip wasn't useful, so it now shows from the third skip in a row. And fixed alert options felt limiting, so they became a 10% to 30% slider.

![What we heard, and what we changed.](14-changes.png)

## What's proven, and what isn't

Success is a calm, informed decision, not just fewer cancellations. Testers could tell pause, skip and cancel apart, and ==none of the six said it felt pushy==. Those who had stopped SIPs before said it could calm them down.

We did not measure the stay rate (how many keep, pause or skip instead of cancelling in a simulated fall); that is the next round. The effects across the system are expected, not proven: they need a live pilot. Fund names are real; amounts and past-fall figures in the prototype are illustrative.

![Expected effects on the investor, family, Groww, the fund house, SEBI's line and the fear loop.](16-effects.png)

> See the whole system. Find the moment that matters. Change as little as possible. Keep the choice with the person.
