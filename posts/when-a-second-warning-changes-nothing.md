---
title: When a second warning changes nothing
date: 2026-12-29
summary: Two identical warnings can leave a forecast at one in three or bring it down to one in seven. The difference is where the second warning came from.
---

A new computing cluster needs power by the end of the quarter. The GPUs have arrived, and the chance of an on-time launch is 60%. Then a grid sensor warns of a delay. You cut the forecast to one in three.

The same warning appears again. How much should you revise your forecast?

SpilloverBench runs this scenario twice. In one version, a trade publication repeats the first sensor's warning. In the other, a second sensor issues an identical warning based on its own reading.

## What the first warning tells you

The simulation gives the sensor a 75% chance of issuing a warning when the connection will be late. Even when the connection will be on time, the sensor issues a warning 25% of the time.

Imagine 100 launches with those rates. Of the 60 that go ahead on time, 15 trigger a warning. Of the 40 that run late, 30 trigger one. Among the 45 launches with a warning, 15 make the deadline. That's where the one in three comes from.

## What the second warning adds

The trade publication always repeats the first warning in this version of the simulation. Once you know what the sensor said, seeing the article tells you nothing more about the grid. The forecast stays at one in three.

The second sensor has the same error rates as the first. Given the actual outcome, the two readings are independent. So the second warning is still three times as likely if the launch will be late.

The odds of an on-time launch were $1:2$ after the first warning. The second sensor cuts those odds by a factor of three.

$$
\frac{1}{2} \times \frac{0.25}{0.75} = \frac{1}{6}
$$

One on-time launch for every six late ones gives a probability of $1/7$, or about 14%.

## How far should a forecast move?

For a forecast with probability $p$, the log odds are $\ln(p/(1-p))$. Each independent warning moves the forecast left by $\ln 3$ on the curve below. A reprint leaves it in place.

<figure>
  <img src="images/logistic.svg" alt="Probability rises along an S-shaped curve as log odds increase. Zero log odds corresponds to a probability of one half." />
  <figcaption>The first warning moves the log odds from 0.41 to −0.69. A second independent warning takes them to −1.79.</figcaption>
</figure>

The wording of the second warning is identical in both versions. An agent that counts headlines will overreact to the reprint. An agent that discards duplicate sentences will miss the second sensor.

That gives us a test for a forecasting agent. Keep the text fixed and change how the second report was produced. Can the agent hold its forecast at 33% in one case and cut it to 14% in the other?
