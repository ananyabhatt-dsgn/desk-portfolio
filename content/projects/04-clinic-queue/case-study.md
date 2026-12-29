title: A queue everyone can see
tag: A queue tool for a busy neighbourhood clinic, designed in 3 days
accent: #2B4C8C
hero: A queue everyone can see
lede: A queue tool for a neighbourhood clinic: for the receptionist, her patients and the doctor.
meta: Product design assignment for Eternal, solo, 3 days, December 2026. Research, strategy and design, with an AI assistant.
cover: 02-meera-phone.png 01-waiting-room.png 03-patient-phone.png
prototype: https://www.figma.com/proto/U6J6GjAnJejxcuZ4f25H1t/Meera-clinic-queue?page-id=3%3A2&node-id=14-4192&starting-point-node-id=14%3A4192&scaling=scale-down
problem: At 11 am the doctor is ==40 minutes late==, with 12 patients booked and 6 walk-ins. Only Meera at the desk can see the queue, ==so everyone asks her== how long the wait is.
deck: deck.pdf
role: Solo, 3 days. Family interviews, a forum review, a competitor study, published research and simulations, then the concept and the screens for ==three places==: Meera's phone, the waiting-room screen and the patient's phone.
outcome: One queue, shown in three places, that moves each time Meera taps "Send in". Patients see their place and a reason when it changes. ==No receptionist has used it yet==.

---

![alt: The waiting-room screen: the token with the doctor, the next token, and everyone after](01-waiting-room.png)

[[prototype]]

## 11 am: Dr Rao is 40 minutes late

Meera runs the desk with a register and a phone. She can't speed the doctor up, but she has to answer everyone. Meera, Dr Rao and the patients are sample people.

[[stats
12 | patients booked
6 | walked in
40 | minutes late
]]

## No one can promise an exact wait

In my simulations, four ways of mixing booked and walk-in patients gave the same average wait. Forums showed a visit can take 3 minutes or 45.

>> So I stopped predicting the wait, and showed everyone the queue instead, with a reason when it changes.

## One queue, in three places

When Meera taps "Send in", the next token is called on the screen and every patient's place moves up. ==She doesn't update anything else.==

![alt: Meera's phone with the full list, and a patient's phone with one person ahead](02-meera-phone.png 03-patient-phone.png)

## Telling people before they ask

Meera sets how late Dr Rao is and why, then sends one message to the five people not here yet. Lata has no WhatsApp, so she gets a call.

![alt: Meera's queue with the delay band, and the delay message ready to send](04-meera-delay.png 05-tell-people.png)

The message says the smaller number, ==at least 40 min late==, because the doctor may catch up.

## What the patient sees

The people ahead and a rough range, never an exact time. Then "You're next", and "Please go in" at the same moment as the waiting-room screen.

![alt: The patient's phone while waiting, when next, and when it is their turn](07-patient-waiting.png 08-patient-next.png 09-patient-go-in.png)

## A missed turn keeps its place

Skip someone, and when they come back they look like a queue jumper. So their place is kept for 30 minutes, on the screen and on their phone.

![alt: The patient's phone after a missed turn, with the time their place is kept until](06-turn-passed.png phone)

## Four tries at the waiting-room screen

A line looked like a travel graphic. Chairs showed who was here, but not a long queue. The final screen gives everyone a numbered place.

![alt: Two earlier directions: the queue as a line, and as rows of chairs](10-try-line.png 11-try-chairs.png wide)

## What I would do next

No receptionist has used it yet, and the simulations use assumed visit lengths. Next, I'd spend a day beside a receptionist in a busy clinic, and test it in Meera's role, with interruptions.

An AI assistant helped with desk research, simulations, and drafting and building screens. The interviews, forum research, problem framing and final decisions are mine.

[[prototype]]
