---
title: My Two Cents On Engineering in the AI Era
summary: On LLM context explosion, compounding pⁿ errors, shop culture vs. school culture across abstraction layers, and why engineers must climb higher while still knowing how to verify the layer below.
badge: 01 · Engineering & AI
meta: Opinions & Perspectives · Written by hand
pills: Abstraction Layers, Verification, Economics
nav_label: Engineering in the AI Era
---

I am visually fatigued by AI news in which every single day is "shocked, slumped in my chair, like a nuke went off." Lately there have also been breakthroughs on hard mathematical problems like the Riemann Hypothesis, and quite a few people are worried sick—thinking humanity is finished, or at the very least that the system of distributing resources through labor is finished. Before making any argument or inference, let me start with one baseline premise:

> AI cannot break away from human supply and demand to create a supply and demand of its own.

Given that premise, things become much easier to reason about. Everything below was written by hand by me—if it sounds robotic, that just means I write like a robot.

The current LLM architecture (other architectures are mostly noise for now: every year a new one comes out claiming it will overthrow Transformers, and every year LLMs keep running fine) runs into structural bottlenecks. Let's look at those bottlenecks first, then how they reshape engineering training and abstraction layers.

## 1. Context Explosion, Compounding Errors, and Economics

Context explosion and stubbornly high inference costs are structural properties of current LLMs—not bugs that disappear simply because FLOPs get slightly cheaper. Once you hook an LLM up to the complex physical world, context blows up directly. Hit the context ceiling and the agent doesn't just degrade while getting far more expensive: without an experienced human steering it, it gets bogged down in minor details—essentially carving flowers on a pile of crap. Multimodal token burn is already enormous, let alone engineering projects running continuously for hours or months.

<!-- viz:probabilistic-compounding -->

If each step succeeds with probability `p`, then `n` consecutive steps without ground-truth checks give `pⁿ`. Even if you brute-force it with `best-of-k` (like moving from GPT-6 sol to GPT-6.1 sol), not only does the price multiply by `k`, the critic judging which candidate is "best" is itself right only with probability `p`.

Look at the real economics we saw around physical intelligence demos: a simple tabletop grasping task that takes a human 20 seconds, when given to GPT-6 Astra looking through a camera and reasoning over real hardware, often took around 30 minutes—costing roughly **$50–60 USD** even before scaling up. And take the famous claim of an agent completing a full PCB layout in a week "without humans directly modifying the code or drawings": a human still had to write the prompts. Imagine a complete beginner staring at 30 minutes of agent output, understanding none of it, and giving random instructions that steer the system straight into a ditch. You have to understand the output well enough to guide the next step—and reaching that bar alone can take months of focused engineering training and years of experience.

## 2. Shop Culture, School Culture, and the Abstraction Ladder

Looking across history since the First Industrial Revolution, humans have always climbed up the ladder of abstraction layers—from iron smelting to the steam engine to the telegraph to the internet—and as systems grew more complex, *more* engineers were needed, not fewer. White-collar workers in 2019 didn't need to know how Excel's internals were implemented to use spreadsheets.

From the early 19th century to the mid-20th century, engineers in Europe and America were trained starting on the workshop floor. Historians call that **"shop culture"**: learning machine operation and shop-floor process knowledge firsthand (doesn't that look a lot like the traditional big-tech CS new-grad SWE pipeline?). By the end of the 19th century, shop culture was largely replaced by **"school culture"** championed in continental Europe: engineers emerged from universities trained in advanced mathematics and theoretical mechanics. They no longer needed to smelt steel—that had been automated—so they built telegraphs, generators, and internal combustion engines on top of railway networks laid by shop-culture engineers.

<!-- viz:abstraction-ladder -->

Why does it feel like AI is squeezing engineers right now? Because we built probabilistic tools that partially automate existing workflows, **yet we have neither climbed a single step up the abstraction ladder nor updated university curricula to match.**

Since the First Industrial Revolution, life has only brought richer, cheaper industrial goods—setbacks included, it beats dying of infection or fighting neighboring feudal lords. Future products will involve processes hard to imagine today (when alternating current was first demonstrated, skeptics thought it was only good for execution). Still, there is one critical difference with LLMs: **their outputs are probabilistic.** Engineers cannot completely abandon understanding the layer below, because we have to verify what the model emits. The next abstraction layer is not blindly stacking prompts on top of LLMs.

## 3. Market Reality, Public Critical Thinking, and Taste

Whether capital markets keep infinite patience with AI labs, or whether the long-term winner is frontier AGI vs. cheaper specialized edge models, remains open. Setting aside the daily "shocked, slumped in my chair" hype cycle, Anthropic is still not profitable overall, public equities lean heavily on the AI supply chain, politics keeps introducing friction, frontier calls remain expensive, and giant software vendors still ship production outages every few days (Microsoft, looking at you).

Once pre-training data hits a wall—beyond `best-of-k`, incremental features, or new architectures—frontier labs face hard strategic choices: move on-device/edge, or become forward-deployed engineering shops? Meanwhile, engineering disciplines split apart during Cold War programs like the Manhattan Project; while EE and ME still carry steep physical barriers, future engineers will likely trend toward a broader "full-stack" systems profile operating higher up the abstraction stack.

At the same time, we should guard against **"AI-fueled public dumbing-down."** The danger isn't that AI outsmarts humanity—it's that people voluntarily stop thinking critically out of convenience. Accepting fluent output without checking its source destroys the exact verification reflex a probabilistic tool demands, and hands enormous leverage over what a generation takes as "obvious" to whoever controls the model weights, agendas, or reward-hacked averages.

As for anyone preaching that "engineering is useless" or "studying is useless," that view misses the entire point. As long as AI lacks independent intent or its own supply-and-demand loop, it remains a high-variance tool. Engineering education shouldn't stop at deriving formulas or typing syntax—it should train **engineering judgment ("taste"), system tradeoffs, cross-domain coordination, and end-to-end control over real products.**

Things will change, and those who adapt to the next layer will build what comes next.
