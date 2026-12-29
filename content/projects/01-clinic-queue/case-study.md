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
role: Solo, 3 days. I talked to family members who visit clinics often, read forums and published studies, looked at a token app and ran simulations with Claude. Then I designed the screens for ==three places==: Meera's phone, the waiting-room screen and the patient's phone.
outcome: One queue, shown in three places, that moves each time Meera taps "Send in". Patients see their place and a reason when it changes. ==No receptionist has used it yet==.

---

![alt: The waiting-room screen: the token with the doctor, the next token, and everyone after](01-waiting-room.png)

[[prototype]]

## A doctor running late, and one person answering everyone

The brief: a small clinic, one receptionist, 18 patients and a doctor 40 minutes behind. Only Meera at the desk can see the queue, so everyone asks her. All names are sample people.

[[stats
12 | patients booked
6 | walked in
40 | minutes late
]]

## Predicting the wait wasn't possible, so I showed the queue

In my simulations, four ways of mixing booked and walk-in patients gave the same average wait. On forums, people said a visit can take 3 minutes or 45.

>> Show everyone the queue, and explain why it changes.

## One queue, shown in three places

Meera's phone, the waiting-room screen and each patient's phone show the same line. When Meera taps "Send in", the next token is called and every place moves up. I kept it to that one tap, because she works alone.

![alt: Meera's phone with the full list, and a patient's phone with one person ahead](02-meera-phone.png 03-patient-phone.png)

## Telling patients about a delay before they ask

The app notices the doctor is running late. Meera sets how late and why, and sends one message. It says "at least 40 min late", because the doctor may catch up.

![alt: Meera's queue with the delay band, and the delay message ready to send](04-meera-delay.png 05-tell-people.png)

I didn't let the app send it by itself. If a message is wrong, patients blame Meera.

## Showing patients their place in line and a rough range

Studies from the US and Japan found your place in line helps more than an estimated wait. So the patient's phone leads with the people ahead.

![alt: A patient's phone while waiting, when next, and when it is their turn](07-patient-waiting.png 08-patient-next.png 09-patient-go-in.png)

## Keeping a missed turn's place

Skip someone, and when they come back they look like a queue jumper. So I keep their place for 30 minutes. Holding it for 3 turns meant nobody could plan.

![alt: A patient's phone after a missed turn, with the time their place is kept until](06-turn-passed.png phone)

## Finding a waiting-room screen everyone can read

I tried the queue as a line, which looked like a travel graphic, and as rows of chairs, which couldn't hold a long queue.

![alt: Two earlier directions: the queue as a line, and as rows of chairs](10-try-line.png 11-try-chairs.png wide)

![The final screen. Everyone has a numbered place, an empty chair means still coming, and a missed turn has its own box.](01-waiting-room.png)

## What I would test next

No receptionist has used it yet, and I've only heard from patients, forums and studies. Next, I'd spend a day beside a receptionist in a busy clinic, and test it in Meera's role, with interruptions.

An AI assistant helped with desk research, simulations, and drafting and building screens. The interviews, forum research, problem framing and final decisions are mine.

[[prototype]]
