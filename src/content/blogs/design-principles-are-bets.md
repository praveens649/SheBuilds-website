---
title: Design Principles Are Bets on What Will Change
author: Preethi Durgaprasad
date: 2026-12-15
category: Engineering
excerpt: SOLID is usually taught as rules. Here, design principles are bets on what will change, backed by connascence, deep modules, contracts and unknown outcomes.
authorLink: https://github.com/preethz2567
---
Every design principle you were taught is a bet. Nobody mentions that part.

SOLID gets presented like traffic rules: follow them and you are safe. But traffic rules do not need you to predict the future, and design principles do. Each one quietly says: I believe this part of the system will change, and that part will not. Get the bet right and the code bends exactly where it needs to. Get it wrong and you carry extra structure for a change that never arrives, while the real change tears straight through your design.

This article treats principles as the bets they are, and then goes past the usual five letters into ideas that deserve to be better known. One example runs through all of it: holding a seat in a ticket booking system while the customer pays.

Picture it. You pick seat 14 in coach B3. The system holds it for ten minutes so nobody else can take it while you pay. Pay in time and the seat is yours. Run out of time and it goes back on sale. It sounds tiny, yet it contains almost every hard question in low level design.

## Start with the secret, not the task

In 1972 David Parnas compared two ways of splitting a small program into modules. The obvious way follows the steps: one module reads input, one processes it, one prints the output. The other way gives each module a design decision that might change later, such as how the data is stored, and hides it from everyone else.

When the requirements changed, the step-based version rippled through every module. The secret-based version absorbed the change in one place. This idea is called information hiding, and a lot of later advice grew out of it. A module is not a bundle of tasks. It is a secret.

Ask what the secret of a seat hold is. It is how and when a hold expires. Callers only ask one question: is this hold still valid? Whether expiry is a timestamp in a database, a timer in memory or a delayed message is nobody else's business. The day you add a second server and in-memory timers stop working, exactly one class changes.

Here is a test you can run on any class you write. State its secret in one sentence. If the best you can say is what it does, such as "it handles seat stuff", then it is a pile, not a module.

## Single Responsibility is about people

"A class should have one reason to change" is famously vague. Its author later restated it more sharply: a module should be responsible to one, and only one, actor. In other words, the reason to change is a person or a team asking for it.

In booking, railway operations decide which seats can be sold and under which quota. Finance decides fares and taxes. The payments team decides which providers to use. Suppose one class both calculates the fare and checks seat eligibility. A tax change from finance and a quota change from operations now edit the same file, get reviewed by different people and ship together. That is two stakeholders sharing one blast radius.

So the test is not "does this class do one thing?" A class can do many things for a single stakeholder and be perfectly healthy. The test is: list everyone who could ask me to change this class. If the list has more than one name, split along that line.

## Coupling has a vocabulary

The word "coupled" is as vague as the word "bad". Meilir Page-Jones gave it precise vocabulary with an idea called connascence: two parts are connascent when changing one forces you to change the other. Here are the main kinds, roughly from weakest to strongest.

- **Name.** Both sides must agree on a name. Rename tools handle this easily.
- **Type.** Both sides must agree on the type of a value.
- **Meaning.** Both sides must agree on what a raw value means. A true that secretly means "tatkal quota", or a 0 that secretly means "window seat".
- **Position.** Both sides must agree on argument order. Hold with seat, coach and user compiles happily when you swap two numbers.
- **Algorithm.** Both sides must run the same algorithm, such as the same checksum or the same expiry calculation.
- **Execution order.** One call must happen before another.
- **Timing.** Something must happen within a window of time.
- **Value.** Several places must change together, like a constant repeated in many files.

Three dials decide how much a coupling costs. **Strength** is the kind above. **Degree** is how many parts are involved. **Locality** is how far apart they are. Strong coupling is fine when it is local, for example inside one small class. The same coupling across two services is a future outage.

Look at our seat hold. The ten-minute limit appears in the hold service, in the countdown shown on the screen and in the payment timeout. That is connascence of value across three places, and someone will eventually change one of them. The fix is one owner of the number, with everyone else asking it. Meaning and position problems are fixed with small value types, so a seat number and a coach number are different types and swapping them stops compiling.

Execution order has a lovely fix too. Make the hold method return a Hold object, and make the confirm method accept only a Hold. Now nobody can call confirm before hold, because they have nothing to pass in. The type system carries the sequence so humans do not have to remember it.

Most principles you know are simply moves that lower one of these dials.

## Make impossible states impossible

Model a seat the obvious way and you get flags and fields: is held, is booked, held by, held until, booked by. That allows combinations that make no sense. Booked and held at the same time. Held, but with no expiry. Every method must defend itself against these, and every defence is a chance to forget one.

Instead, model three states, each carrying only its own data. Available carries nothing. Held carries who and until when. Booked carries who. The nonsense combinations cannot even be constructed.

Modern Java makes this pleasant. A sealed interface with record types for the states, plus a switch that uses pattern matching over them, gives you exhaustive checking. When someone later adds a fourth state, say blocked for maintenance, the compiler lists every switch that forgot to handle it. A bug that would have appeared in production shows up at build time.

### Open/Closed has a direction

This quietly contradicts a famous piece of advice. Open/Closed says you should add new behaviour by adding new classes, not by editing old code. That is perfect for payment methods, where new ones keep arriving. For seat states it is exactly wrong: the set of states is small and closed, and you want the compiler to force every operation to deal with a new one.

The underlying issue is known as the expression problem. Polymorphism makes it cheap to add new types and expensive to add new operations. A sealed type with switches does the opposite. So the real design question is not "is this open for extension?" It is "which direction will this grow?" Choose the structure that makes that direction cheap.

## Every call to the outside has three answers

A payment call has two outcomes in the textbook: it worked or it failed. In real life there is a third. The request is sent, the network times out, and you do not know whether the money moved.

If your method returns true or false, it is forced to lie. Treat the unknown as a failure and a retry may charge the customer twice. Treat it as a success and you hand out a seat nobody paid for. The honest design has three outcomes: succeeded, declined and unknown. Now the caller is forced to decide what unknown means. Typically that means a pending state in the seat's life, a retry that carries an idempotency key so that repeating the request cannot charge twice, and a reconciliation job that later asks the provider what really happened.

There is a second trap in the same flow. When payment confirms, the code checks whether the hold is still yours and then marks the seat as booked. Between that check and that update, the hold can expire and a different customer can grab the seat. Check-then-act is a bug in disguise whenever other things can happen in between.

The fix is to put the rule where the data lives. Do one conditional update that marks the seat booked only if it is currently held by this customer and has not expired, then look at whether it changed anything. If correctness depends on two steps not being interleaved, make them one step.

## Deep modules beat many tiny ones

You may be worried that all of this fragments into a hundred classes. It can, and that is a design failure too. John Ousterhout describes a module's interface as its cost and the functionality it hides as its benefit. A deep module has a small interface hiding a lot. A shallow module has an interface about as complicated as what it hides. A swarm of shallow classes, each wrapping a single call, makes a system harder to read, not easier.

A seat hold class with three methods, hold, confirm and release, hiding expiry, concurrency and storage, is deep. Twelve tiny classes that each do one line of it are shallow. Here is the test for any class you are about to add. After it exists, does a caller need to know less than before? If not, do not add it.

This also settles the earlier question about Single Responsibility. Responsibility means one stakeholder or one secret. It does not mean one method.

## Liskov is about contracts the compiler cannot see

Matching types is not enough for one class to stand in for another. Barbara Liskov's idea is about behaviour: a replacement may demand no more than the original demanded, and must promise no less than the original promised.

Say the payment contract states that charging twice with the same key charges only once. A new provider integration has the same method names and the same types, and it compiles, but it charges twice. Every caller that relied on the contract is now broken, and the compiler had no way to notice.

The practical answer is to write the contract down as a shared test suite and run every implementation through it: each real provider in its sandbox, and your in-memory fake too. That last part matters. A fake that is more forgiving than the real thing is the classic reason tests pass and production fails.

## Write the bet down

If principles are bets, then record them. For each important module, write two or three lines in the README or the pull request: the change I am betting will happen, the change I am betting will not, and what would show me I was wrong. When a bet loses, refactor at that point, not before. Waiting until the same kind of change has happened a couple of times before building an abstraction is cheap insurance, because a wrong abstraction costs more than a little duplication. Everyone ends up bending code around it.

Before you close the editor, keep these six questions in your pocket.

- What is the secret of this class, in one sentence?
- Who could ask me to change it?
- Which couplings here are strong, and do they cross a boundary?
- Which states are impossible, and can the types forbid them?
- What are the three outcomes of every call to the outside world?
- Could a different implementation pass the same contract test?

None of these are laws. They are ways of making your bets about change explicit, so that when the change arrives, it costs a little instead of a lot.
