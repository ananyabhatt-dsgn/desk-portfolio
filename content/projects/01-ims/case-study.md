title: ims, insurance made simple
tag: Mobile app that explains your health insurance
accent: #1D3BC9
lede: A guide that explains your own health policy at the moments you can still act on it.
meta: Semester project, M.Des Interaction Design · Solo, over 2 months · November 2026
cover: b1-home.png c1-declared.png d2-answer.png
problem: Health policies in India are written in legal language few people read. ==Most families meet their exclusions for the first time at the hospital==, when it is too late to act. In FY 2023-24, ==about ₹22 of every ₹100 claimed was cut or rejected==.
deck: deck.pdf
role: Solo, over 2 months. Research across reports, articles, online interviews and forum stories, then the concept, information architecture, design system, ==37 high-fidelity screens== and a clickable prototype.
outcome: A mobile guide that explains a family's own policy at four moments: when it arrives, while living with it, at the hospital and after discharge. In my self-checks, a coverage question took ==3 taps instead of 7 steps==.

---

## It isn't just a few unlucky families

Indians buy health insurance to feel protected. But the clauses that decide a claim (waiting periods, exclusions, room rent caps, co-pays, sub-limits, disclosure) are written in legal language that few people read or understand. ==Most people meet them for the first time at the hospital, when it is too late to act.==

In FY 2023-24, ==about ₹22 of every ₹100 claimed was cut or rejected==. In one platform's analysis of about 2 lakh claims, ==two-thirds of rejections came down to people not knowing what their policy said==: undisclosed illnesses, unknown exclusions, claims made before a waiting period ended.

![Where ₹1.17 lakh crore of health claims went in FY 2023-24. Sources: IRDAI Annual Report 2023-24, Lok Sabha reply (Feb 2025), Council for Insurance Ombudsmen.](03-evidence.png)

## In their own words

From interviews, videos, forum posts and articles. Separate stories, one pattern: people learned what their policy said only after it mattered.

> "I have seen people running door to door for claim settlement. It's humiliating."

> "It sounded like a scam to me."

## People feel sure. Far fewer are.

People often feel they understand their policy. When tested, far fewer do. These are different studies, places and people, so not a direct comparison. Together, they are why this project tests understanding instead of asking about it.

![86% said they understood their policy (CAG Chennai survey, 2022). 14% could explain four basic terms when tested (Loewenstein et al., 2013).](06-saydo.png)

## Simpler documents haven't fixed it

India, the US, the EU and the UK all require a simplified summary of the policy. People still misread their cover.

In India, ==existing tools help at buying and at claiming, rarely in between==. Almost none follow your own situation over time. Two gaps stood out: the first 30 days, when you can still return the policy, and the hospital desk, where a room choice decides what you pay.

![Who helps at each stage, mapped from each company's public pages (24 Nov 2026).](10-competitive.png)

![An example journey: a family with a policy bought through an agent. Thoughts and feelings are illustrative, drawn from desk research and public stories.](14-journey.png)

>> The problem isn't the wording. It's the timing.

Claims are lost on things that happen months after the policy is read, if it is read at all. ==Help today explains the policy, not the person, and arrives after the moment to act has passed.==

> How might we help families understand what their health policy means for them, at the moments when they can still act on it?

## Four moments, one policy

The same policy, brought into focus at the four points where things most often go wrong and there is still time to act: when the policy arrives, while living with it, at the hospital, and after discharge.

Five features cover them: a disclosure check, a family cover timeline, hospital mode, a before-you-file check, and "Am I covered if…?", which ties the other four together.

Three guardrails shaped every screen. ==Explain, never recommend==, because IRDAI rules don't allow advice on which policy to buy. Your data, your consent, under the DPDP Act. And mobile first: it has to work at the hospital desk.

![The four moments, and what the guide does at each.](21-moments.png)

Setup runs once. Then four tabs, each a short tree of screens. The Hospital tab follows one stay from admission to after discharge.

![Information architecture.](22-ia.png)

## Calm until it matters

The soft corner colour is the policy's weather: lilac when nothing is due, peach as a deadline nears, and none at all at the hospital, where the type gets larger and only one decision shows at a time.

Every track and bar is drawn to scale: solid for time gone, dashed for time left, a dot for today. Cobalt is for the brand and for actions; burnt orange only for risk and for what you pay, and risk is never shown by colour alone.

![The design system: three states of the policy's weather, type, colour and the core cards.](27-system.png)

## Moment 1: the first 30 days

The screens follow a sample family: the Kulkarnis from Pune, on one ₹5 lakh family policy.

Rohan's asthma was left off his proposal form. ==The app finds the mismatch and drafts the correction while the 30-day free-look is still open.==

![Home shows one deadline on a true-scale track. What was declared is checked against the form, and the letter is drafted before the window closes.](b1-home.png c1-declared.png c2-correction.png)

## Am I covered if…?

Questions are answered from your own policy, with the clause next to the answer.

AI reads the policy once and you confirm each detail. After that, ==every answer is calculated from those details, not generated==, so it can always show its clause and its arithmetic. If the policy doesn't say, Ask says so.

![A verdict with the wait on a true-scale track, the plain words above the original clause, and each person's timeline of when cover begins.](d2-answer.png d3-clause.png f2-mummy.png)

## Moment 3: at the hospital

==Hospital mode drops the colour, enlarges the type and shows one decision at a time.== In an emergency, the deadline to tell the insurer counts down in hours, with the call one tap away.

![The emergency checklist, what each room really costs under the cap, and the bill broken down so it adds up.](g3-emergency.png g6-room.png g7-share.png)

## Eleven ideas, six kept

Every idea had to pass the same four questions. Does it prevent a known cause of rejection? Does it already exist? Can it be prototyped? Does it stay within the advice rules?

Two were dropped: a plain-language explainer already exists, and comparing or recommending policies breaks the advice rules. Three were parked for later: a tool for agents (they are paid at the sale, not after it), shared family access, and help after a rejection. Some of the kept ideas changed shape on the way: the room picker became hospital mode, and the chatbot became "Am I covered if…?".

![Eleven ideas, judged on four questions: six kept, three parked, two dropped.](19-ideation.png)

## What's proven, and what isn't

I compared answering the same coverage question with the real policy wording and with the prototype. "Is Mummy's cataract surgery covered next month?" takes ==7 steps== across two documents and a date calculation with the policy, and ==3 taps with ims==. The plain version of three key clauses ==reads at grade 4, against grade 14.5 for the originals==.

==These are my own self-checks, not a user test.== The design uses one policy and a sample family, with no live insurer data, and some evidence comes from platforms and surveys rather than official sources. The next step is a paired test with 6 policyholders: the same 3 questions, policy first, then the guide, counting correct answers and confident mistakes.

![Measured so far, and what the user test will add.](31-validation.png)

## Where this could go

Help after a rejection or a partial payout, with deadlines, escalation and a clause check. Shared family access, with alerts. Regional languages. And, in time, built into an insurer's app or Bima Sugam, so the guide reaches people where their policy already lives.

## What I'd do differently

I would test the plain-language answers with policyholders earlier, before building the screens around them.

Stressful moments need fewer choices, larger type and the next step first. Decoration had to earn its place, so every chart here is to scale.

> From fine print to the next step.
