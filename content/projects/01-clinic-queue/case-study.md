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

## Thursday, 11 am: Dr Rao is 40 minutes late

The brief gave me one receptionist, 18 patients and a doctor running late. Meera has a register and a phone, and everyone asks her how long. Meera, Dr Rao and the patients are sample people.

[[stats
12 | patients booked
6 | walked in
40 | minutes late
]]

## I couldn't predict the wait, so I showed the queue

In my simulations, four ways of mixing booked and walk-in patients gave the same average wait. On forums, people said a visit can take 3 minutes or 45.

>> Show everyone the queue, and explain why it changes.

## 11:00: six people don't know yet

The app notices the delay. Meera sets how late and why, and sends one message. I made it say "at least 40 min late", because the doctor may catch up.

![alt: Meera's queue with the delay band, and the delay message ready to send](04-meera-delay.png 05-tell-people.png)

I didn't let the app send it by itself. If a message is wrong, patients blame Meera.

## 11:24: the waiting room sees the same queue

Before this screen, I tried the queue as a line and as rows of chairs. The line looked like a travel graphic. The chairs couldn't hold a long queue.

![alt: Two earlier directions: the queue as a line, and as rows of chairs](10-try-line.png 11-try-chairs.png wide)

## 11:32: Meera taps "Send in"

Farah goes in, and Suresh is next. The next token is called on the screen, and everyone's place moves up on their phones. I kept it to that one tap, because Meera works alone.

![alt: Meera's phone with Farah inside and Suresh next, and Deepak's phone with one person ahead](02-meera-phone.png 03-patient-phone.png)

## Deepak's phone: token K4, booked for 11:00

I show the people ahead and a rough range, never an exact time. Studies from the US and Japan found your place in line helps more than an estimated wait.

![alt: Deepak's phone while waiting, when he is next, and when it is his turn](07-patient-waiting.png 08-patient-next.png 09-patient-go-in.png)

## Until 11:54: Arjun's place is kept

Arjun missed his turn. Skipped people look like queue jumpers when they return, so I keep the place for 30 minutes. Holding it for 3 turns meant nobody could plan.

![alt: Arjun's phone after his turn passed, with the time his place is kept until](06-turn-passed.png phone)

## What I would do next

No receptionist has used it yet, and I've only heard from patients, forums and studies. Next, I'd spend a day beside a receptionist in a busy clinic, and test it in Meera's role, with interruptions.

An AI assistant helped with desk research, simulations, and drafting and building screens. The interviews, forum research, problem framing and final decisions are mine.

[[prototype]]
