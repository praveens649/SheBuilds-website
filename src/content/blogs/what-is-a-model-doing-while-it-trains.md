---
title: What Is a Model Doing While It Trains?
author: Maha Gowri
date: 2026-12-15
category: AI & Data
excerpt: A neural network starts out knowing nothing, then answers questions it has never seen. What changes in between, and when does it stop memorizing? A look with some simple math.
authorLink: https://www.linkedin.com/in/mahagowri1729369/
---
Imagine two students preparing for the same exam. One memorizes every question from the last five years of papers. The other tries to understand the subject. On last year's paper, both score full marks. Then a new question appears, and only one of them can answer it.

Training a neural network is that preparation. The uncomfortable part is that a model can become both students at once, and during training they look identical. So what is actually going on inside?


## Nothing is really "stored"
When we think about a model learning something, it's easy to imagine it storing information somewhere, almost like writing notes in a notebook.

But that's not quite how neural networks work.

A neural network has a collection of numbers called parameters. You can think of these numbers as tiny adjustable knobs that control how the model processes information and produces an answer.
Mathematically, we usually represent all these parameters together using a single symbol, θ (theta).

Training is essentially the process of adjusting these knobs again and again until the model starts producing better predictions.
But how many knobs are we talking about?

Let's take a simple example.

A neural network layer that receives n inputs and produces m outputs has:

n × m + m parameters.

The first part represents the connection weights between neurons, while the second part represents something called biases (small additional values that help the network adjust its output).

Now imagine a tiny neural network with:
- 2 input neurons
- Two hidden layers, each with 64 neurons
- 1 output neuron
The total number of parameters would be:

(2 × 64 + 64) + (64 × 64 + 64) + (64 × 1 + 1) = 4,417 parameters

That's 4,417 little knobs that the model can adjust while learning.

And this is still a very small network compared to the models we use today.

Keep this number in mind. We'll come back to it when we talk about memorisation.
## How does a model know whether it's doing well?
Okay, so we have all these adjustable parameters. But how does the model know whether changing them actually makes its predictions better?
This is where something called loss comes in.
Think of loss as a score that tells us how wrong the model is. The higher the loss, the worse its predictions. The lower the loss, the closer it is getting to the correct answers. 
One commonly used method to calculate this is called Mean Squared Error (MSE).

Suppose the model makes a prediction ŷᵢ, while the actual answer is yᵢ. For N examples, the loss is calculated as:

L(θ) = (1 / N) × Σ (ŷᵢ − yᵢ)²

Don't worry if the equation looks intimidating. The idea is actually quite simple:
1. Take the difference between the predicted and actual answer.
2. Square that difference so larger mistakes count more.
3. Calculate the average across all examples.
That's it.

For example, if a model predicts 8 when the correct answer is 10, its error is 2, and its squared error is 4. The model uses this loss value as feedback. It tells the model how far off its predictions are and gives the training process a way to improve them.
A perfect prediction would give us a loss of zero.

Of course, different problems use different loss functions. Classification models, for example, commonly use something called cross-entropy loss. But the underlying idea remains the same: measure how wrong the model is, then try to reduce that error.
Learning is basically walking downhill
Now comes the interesting part.

We know that the model makes predictions, calculates its loss, and needs to adjust its parameters to reduce that loss.But how does it decide which parameters to change, and by how much?
This is where gradient descent comes in.

Imagine standing on top of a hill, surrounded by thick fog. You want to reach the lowest point in the valley, but you can't see where it is.What would you do?
You would probably feel the slope around you and take a step in the direction that goes downhill. Gradient descent works in a similar way.

The loss function creates what we can imagine as a landscape. The height of this landscape represents how much error the model is making. The gradient tells us the direction in which the loss increases most quickly. So, to reduce the loss, we move in the opposite direction.

Mathematically, this looks like:

New θ = Old θ − η × ∇L(Old θ)

There are two important things here:
- ∇L (gradient): Tells us how the loss changes when we adjust the parameters.
- η (learning rate): Controls how big each adjustment should be.
The learning rate is particularly important because taking steps that are too large can cause the model to overshoot the minimum, while taking steps that are too small can make training unnecessarily slow.

Let's understand this with a really small example.

Imagine we have just one parameter, w, and our loss function is:

L(w) = (w − 3)²

Our goal is to find the value of w that gives us the smallest possible loss. It's easy to see that the answer is 3.

The gradient of this function is:

dL/dw = 2(w − 3)
Let's start with:
- Initial value of w = 0
- Learning rate η = 0.1
Now we update the parameter.

Step 1:

Gradient = 2(0 − 3) = −6

New w = 0 − 0.1 × (−6) = 0.6

Step 2:

Gradient = 2(0.6 − 3) = −4.8

New w = 0.6 − 0.1 × (−4.8) = 1.08

Step 3:

Gradient = 2(1.08 − 3) = −3.84

New w = 1.08 − 0.1 × (−3.84) = 1.464

Notice something? The value of w keeps moving closer to 3. And as it gets closer, the gradient becomes smaller, meaning the updates also become smaller. This is why training often slows down as a model approaches a minimum.
But what happens if we choose a much larger learning rate?

Let's try η = 1.1 instead. Now, our updates become too large. The parameter jumps from one side of the minimum to the other, overshooting it every time. Instead of settling down, it keeps moving further away.

This is why choosing the learning rate matters so much. Too small, and training takes forever. Too large, and the model might never converge.
So, what does the model actually learn? At this point, we know that training involves repeatedly adjusting parameters to reduce the loss.

## But what are those parameters learning?

A neural network doesn't usually store a particular fact in one specific parameter. Instead, information is distributed across many parameters working together.
As training progresses, the network starts picking up patterns from the examples it sees.
For example, imagine training an image recognition model.
Initially, the model might struggle to recognise even simple objects. But as it sees more examples, different layers can start responding to different visual patterns.
Some early layers may become sensitive to basic features such as edges, colours and textures. Deeper layers can combine these simpler features into more complex patterns, such as shapes and objects.
It's almost like building something piece by piece. Interestingly, simpler patterns often get learned before more complicated details. Researchers sometimes refer to this tendency as spectral bias.

Of course, this isn't a strict rule that applies identically to every neural network. But it helps explain why models often pick up broad patterns before learning finer details.

And here's where things get interesting. The model doesn't necessarily stop learning once it has understood the useful patterns. It can keep adjusting itself to fit even the smallest details in the training data.
And not all those details are useful.
When learning turns into memorisation
Let's say we're training a model to predict house prices.

We give it information such as the size of the house, its location, the number of rooms and the actual selling price.

There are usually some genuine relationships in this data. For example, larger houses might generally cost more.But real-world data is never perfectly clean.
Some houses might have unusually high prices because of special circumstances. Some entries might contain errors. Others might simply be exceptions to the general pattern.

We can represent this idea as:

y = f(x) + noise

Here:
- f(x) represents the actual underlying pattern we're trying to learn.
- Noise represents all the random variations, errors and unexpected details in the data.
The model can learn the underlying pattern, but it cannot predict completely random noise in a meaningful way.

However, a sufficiently flexible model can still try to fit those random details.

Think back to our network with 4,417 parameters. If we train it using only 80 examples, we have more than 50 parameters for every training example.
That's a lot of flexibility. The model has enough adjustable parameters to potentially fit the training examples almost perfectly, even if it hasn't learned anything useful about the underlying problem.This is called overfitting.
And it's not just a theoretical possibility.

In a well-known 2017 paper, researchers Zhang and colleagues trained neural networks on image datasets where the original labels had been replaced with completely random labels.
Surprisingly, the networks were still able to fit those random labels almost perfectly. Think about what that means. The labels had no meaningful relationship with the images, yet the networks managed to memorise them.

So, if a model can learn even when there is no actual pattern to learn, how do we know whether it's learning something useful?
## How do we tell the difference?
This is why we don't evaluate a model using only the data it was trained on. Instead, we keep some examples aside and let the model see them only during evaluation.

We usually divide our data into:
- Training data: Examples the model actually learns from.
- Validation data: Examples used to monitor performance and make decisions during training.
- Test data: Examples kept aside for the final evaluation.
The idea is simple.

If a model has genuinely learned useful patterns, it should perform reasonably well on examples it hasn't seen before.

We can track two important values:
1. Training loss – How wrong is the model on the examples it has already seen?
2. Validation loss – How wrong is it on examples it hasn't trained on?
The difference between these two is often referred to as the generalization gap.

Generalization gap = Validation loss − Training loss

Imagine that the training loss keeps decreasing. That's generally a good sign. But what if the validation loss stops decreasing and starts increasing? That means the model is getting better at the examples it has already seen, but its performance on new examples is getting worse.
This is a warning sign that overfitting might be happening. One way to deal with this is early stopping. Instead of allowing the model to train indefinitely, we monitor its validation performance and stop when it stops improving.
The idea is to stop training before the model starts focusing too much on the small details and noise in the training data.
But it's not always that simple
For a long time, the general understanding was that bigger models and longer training would eventually lead to overfitting.

Modern research has shown that things can be a little more complicated.

Two particularly interesting findings are:

1. Double Descent (Belkin et al., 2019)

Normally, we expect a bigger model to eventually start overfitting.

But researchers found something interesting: as model size increases, test error can initially decrease, then increase, and eventually decrease again.

In other words, making a model bigger doesn't always make its ability to generalise worse.

2. Grokking (Power et al., 2022)

This one is particularly fascinating.

Researchers observed that, in certain tasks, a model could reach almost perfect performance on its training data but still perform poorly on new examples.

Then, after training for much longer, its ability to generalise suddenly improved.

It's almost as if the model spent a long time memorising the examples before eventually discovering a pattern that actually worked on unseen data.

These findings remind us that learning and memorisation aren't two completely separate stages.

They can happen together, and the balance between them depends on several things, including the dataset, model architecture, size, training duration and training method.
Can we encourage a model to learn instead of memorise?
We can't completely prevent a model from memorising its training data, but we can make it harder for the model to rely on unnecessary details.

One common technique is called regularisation.

Let's take something called weight decay.

Remember those thousands of adjustable parameters we talked about earlier?

Weight decay adds an extra penalty to the loss function whenever the model uses large parameter values.

The new objective becomes:

Total loss = L(θ) + λ × Σ θ²

Here, λ (lambda) controls how strongly we penalise large parameter values.

## Why would we want to do this?

Because fitting individual noisy examples can sometimes require the model to make unnecessarily complicated adjustments.

By penalising large parameter values, we encourage the model to find simpler solutions instead of trying to fit every little detail.

There are also other techniques:
- Dropout: Randomly switches off some neurons during training so the network doesn't become too dependent on particular connections.
- More training data: Gives the model more examples to learn from, making it harder to simply memorise a small dataset.
- Appropriate model size: Using a model that isn't unnecessarily large for the problem can help reduce overfitting.
None of these guarantees that a model will generalise perfectly, but they help encourage more useful learning.

"So, what happens if we just keep training?"
Does a model eventually learn everything? Is there a point where it understands the data so well that there's nothing left to improve?

Not really.

Training is a process of continuously adjusting parameters to minimise a particular loss function. It doesn't necessarily mean the model is becoming better at understanding the real world with every update.


*Because learning isn't about getting every familiar answer right. It's about knowing what to do when something new shows up.*
