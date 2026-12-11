---
title: My Two Cents On Engineering in the AI Era
summary: AI can speed up parts of engineering, but context, cost, and error checking still matter. My thoughts on what engineers should learn next.
badge: 01 · Engineering & AI
meta: Personal essay · Engineering & AI
pills: Abstraction Layers, Verification, Economics
nav_label: Engineering in the AI Era
---

I'm tired of the daily AI news cycle. Every demo gets some version of "shocked, slumped in my chair, like a nuke went off." Then comes the prediction that work—or maybe all of society—is over. AI has also been making headlines for work on hard mathematical problems like the Riemann Hypothesis. I get why people are worried about jobs and how we'll distribute resources. But before predicting the end of work, I start with one thought:

> AI doesn't have needs of its own. It still depends on what people want and what people can provide.

That doesn't mean AI can't change work. It means we should be specific about what it can do and where it still depends on people.

For now, most of the debate is about LLMs. New architectures keep getting announced as Transformer replacements, but Transformers are still widely used. They have real limits, and those matter more than the hype around each new model.

## 1. Costs, context, and compounding errors

LLMs have two practical limits: they need more context as tasks get messier, and running them costs money. Cheaper hardware helps, but it doesn't make either problem go away. Give a model a physical task and it has to keep track of camera input, machine state, past actions, and instructions. Keep that going for hours or months and the context piles up. When the model loses the thread, it can spend ages on small details while the main task stays broken—like carving flowers on a pile of crap. Multimodal input already uses tokens quickly; long engineering jobs make the bill and the context bigger.

If each step has an independent chance `p` of being right, then an unchecked chain of `n` steps has a `pⁿ` chance of getting everything right. Sampling `k` candidates may find a better answer, but it also multiplies the cost. And a model that scores those candidates isn't ground truth; it can pick the wrong one, too.

The economics show up in physical-intelligence demos. A tabletop grasp that takes a person about 20 seconds can take GPT-6 Astra around 30 minutes when it has to work from camera input and reason about real hardware. That can cost **$50–60 USD** before scaling up. There's also the claim of an agent finishing a full PCB layout in a week "without humans directly modifying the code or drawings." Someone still had to set the task and write prompts. That's a very different thing from a beginner handing over work they can't judge. If you don't understand the output, it's easy to steer the system in the wrong direction. Learning enough to catch those problems takes focused study and experience.

## 2. Engineering keeps moving up a layer

I don't buy the idea that every new tool simply removes the need for engineers. Over time, a lot of work has moved up a layer: from ironmaking to engines, railways, telegraphs, and the internet. The work changed as systems got more complex. In 2019, for example, most people using Excel didn't need to know how it was built. Someone still had to build and maintain it.

In the 19th and early 20th centuries, many engineers learned on the workshop floor. Historians call this **"shop culture"**: learning how machines and production worked by doing the work. It has a bit in common with the old big-tech new-grad pipeline, where you learned by joining a team and shipping software. Later, universities put more weight on math and theoretical mechanics—the **"school culture"** approach. Engineers who no longer had to make their own steel could design telegraphs, generators, and engines on top of industrial infrastructure built by earlier generations. The two kinds of training overlapped, but the balance shifted.

I think that's part of why AI feels like it's squeezing engineers. It automates pieces of today's work, but we haven't moved the job itself up to a new level, and university programs haven't caught up either. LLMs produce plausible answers, not guaranteed ones. Engineers still need enough knowledge of the layer below to check what the model made. Adding another layer of prompts isn't the same as moving up the abstraction ladder.

I can't predict what products people will build next; earlier generations couldn't either. But LLMs have a practical difference from many older tools: **their output is probabilistic.** It can be wrong and still look convincing. Engineers can't stop understanding the layer below if they're responsible for checking that output.

## 3. What engineers still need to do

It's too early to know which AI businesses will last, or whether frontier models or smaller edge models will matter more. Anthropic still isn't profitable overall; public markets are heavily exposed to the AI supply chain; policy can slow deployment; and frontier inference is expensive. Meanwhile, giant software companies still ship production outages (Microsoft, I'm looking at you). The daily certainty about who wins feels premature.

If pre-training data stops delivering big gains, labs may have to choose between building smaller on-device models and working closely with customers to build systems. Big projects have also pushed engineering into specialties—the Manhattan Project is one example. EE and ME still involve steep physical constraints, but software engineers may find themselves working across more of the stack.

I'm less worried about AI outsmarting people than about people getting out of practice at thinking for themselves. If we accept a fluent answer without checking it, we lose the habit of checking. That's a problem with a tool whose output can be wrong, and it gives the people who control the model and its incentives a lot of influence over what starts to seem "obvious."

Engineering isn't useless, and neither is studying. Knowing formulas and syntax is a start. Engineers also need practice making tradeoffs, judging output, coordinating across fields, and taking responsibility for a product end to end. I call that engineering judgment, or **taste**. Whatever the tools can do, someone still has to decide whether the system actually works.

The work will change. I'd rather learn how to build and check the next thing than guess that engineering is over.
