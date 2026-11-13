# I wanted health to feel simpler. So I built Sprigsy.

Sprigsy is an AI-powered mobile app that uses your health profile to answer everyday health questions and check whether a food you want to eat is suitable for you. It also helps you take small steps towards a healthier life through guided sessions.

## How it started

Before I get into how Sprigsy works, let me tell you how it started. I spend a lot of time reading about longevity, and one recommendation I kept coming across was to get some daylight soon after waking up. As I looked into the reasoning behind it and its connection to the body clock, I started wondering whether I could build something that helped people understand and practise a simple morning routine.

A guided session felt like a good place to start because I already used Calm and loved that experience, although I found the subscription expensive. I wanted to explore a guided experience of my own, built around the things I was learning. That became the starting point for Morning Recharge, before Talk or Food Checker entered the picture.

As the idea developed, I also thought about what frustrated me in the health apps I had used. Often, I would open an app for something simple and find myself working through a crowded dashboard, filling in fields or moving between screens before getting there. I wanted Sprigsy to be easier to use, and useful more regularly than the occasional medicine order or appointment booking.

That is how it grew beyond the morning session. Talk gave people a way to ask everyday health questions, while Food Checker helped them think through something as ordinary as what they were about to eat. A saved health profile could give those interactions context without making people explain their circumstances every time.

With those features taking shape, the main interaction needed to stay simple. Shazam was a reference I kept coming back to: you open it, see one obvious button and know what to do. That influenced the central Talk button on Sprigsy’s home screen. I wanted someone opening the app to have that same sense of ease, even as more experiences were added around it.

![The daytime home screen in a private test build, 5 November. Personal fields are redacted.](../public/assets/sprigsy/home.webp)
![Talk to Sprigsy using a fictional demo profile, 6 November. This is a historical test answer.](../public/assets/sprigsy/talk.webp)

## Four experiences, one saved profile

Sprigsy has four connected experiences. Talk to Sprigsy answers everyday health questions and supports follow-ups. Food Checker takes a photo, a required food name and optional details, then gives a short recommendation with a reason. Morning Recharge offers ten active minutes of guidance. Nightfall is a fifteen-minute relaxation session.

The food experience needed a clear promise. It should help someone judge whether a food is broadly reasonable for them now, using what it appears to be, general food knowledge and their saved profile. Requiring a full recipe or nutrition label for every ordinary question would make that experience much harder to use. Exact nutrients and hidden ingredients were beyond what the photo could establish.

The app runs as a hosted Next.js application, with a Swift shell bringing it onto the iPhone. Server-side handlers load the relevant profile and conversation context, call the AI services and return the result. SQLite stores profiles, session records and the information needed to inspect test runs.

I kept the guided routines separate from live AI generation. Their narration and music are prepared in advance. Code handles the timeline, pause, resume, skipping the introduction and recording a completed session. Morning and Nightfall share the same player, so a reliability fix can serve both.

![A Food Checker result for pumpkin seeds, 6 November. The profile is fictional; this capture demonstrates the interface, not independently verified advice.](../public/assets/sprigsy/food-yes.webp)
![A contrasting chips result from the same demo session. Both product photos were displayed on a screen during testing.](../public/assets/sprigsy/food-no.webp)

## The decisions that shaped it

### A saved profile has to reach the answer

Personalisation took more than adding a profile form.

During testing, generic meal and snack questions were leaving out relevant saved restrictions. In another case, a dinner time proposed in the conversation came back as though it was already part of the saved routine.

I required the system to distinguish what was saved, what the person had just proposed, and what was still unknown. The repair changed how relevant fields were selected and labelled before the model saw them.

A seven-question conversation recorded six initial passes and one dinner-time failure. After the correction, that specific question passed its retest. That closed the observed error; it still left broader answer quality to evaluate.

### A larger model had to earn the extra step

Food Checker uses a preliminary lookup to help identify a named food, followed by a separate assessment using the person's profile. I wanted to know whether using a larger model for the lookup would improve the complete result enough to justify changing it.

I ran five matched pairs. Within each pair, the photo, food name, details, fictional profile and assessment time stayed the same. Only the lookup model changed; the final assessment model stayed fixed.

All ten runs completed, and each pair reached the same verdict. The larger model gave a more photo-specific description for the momos example, but the improvement was inconsistent across the set.

| Lookup route | Mean complete-run time | Verdict agreement |
| --- | --- | --- |
| Smaller lookup model | 6.86 seconds | Matched in all five pairs |
| Larger lookup model | 8.49 seconds | Matched in all five pairs |

I kept the smaller lookup model. Five examples were enough to decide against switching at that point. They did not establish general food accuracy, and agreeing verdicts could still be wrong.

![The original comparison tool showing both pipelines on the fifth matched pair, 8 November. This is a testing screen, not the consumer interface.](../public/assets/sprigsy/lookup-comparison.webp)
![The original accounting and input-matching diagnostics for the first pair. Cost figures are usage estimates, not verified billed spend.](../public/assets/sprigsy/lookup-accounting.webp)

### Voice should make input easier to correct

Regional food names were another practical problem. On ten selected recordings, the local recogniser identified five correctly. Hosted transcription identified nine correctly when the same recordings were reviewed for food identity.

That supported using hosted transcription, but one wrong food name was enough reason to keep the user in control. Speech becomes editable text. Recording does not send the question or trigger a food assessment. The user reviews the words and explicitly submits them.

The comparison was small and used selected recordings. I treated it as evidence for an input choice, with room to correct mistakes built into the experience.

## The tests that changed the product

### The timer had to keep its promise

For Morning Recharge, I chose ten active minutes, with preparation outside the timer. Skipping the introduction should still leave the full routine. Nightfall followed the same principle for its fifteen minutes.

That sounds straightforward until the experience depends on narration, music, media readiness, pauses and a phone browser agreeing about time.

![Morning Recharge during preparation, 5 November. The ten-minute active session has not started.](../public/assets/sprigsy/morning.webp)
![Nightfall during preparation, 10 November. Its fifteen active minutes sit after the introduction.](../public/assets/sprigsy/nightfall.webp)

### Desktop passes did not settle the iPhone experience

One Nightfall test failed to load audio. Later, controlled desktop recovery checks passed, but my iPhone testing still exposed narration and music starting apart.

The diagnostic captures explained why a successful playback call was a poor finish line. Both tracks could report that playback had started while the music clock stayed still. In one Morning capture, their reported positions ended roughly 13.6 seconds apart.

I supplied the phone captures and kept the issue open. The next repair waited for actual movement in both tracks before running the guide and paused them together if shared progress broke down.

In repeated iPhone checks, approximately five to six starts per Morning mode, I then observed music and narration beginning together within one to two seconds. Repeated Skip Intro checks also worked. Those were my observations on the tested device, rather than a timing guarantee for every phone.

![An actual Nightfall loading failure captured on iPhone, 11 November. The retry state is visible; the later successful checks are documented separately.](../public/assets/sprigsy/nightfall-failure.webp)

Audio balance needed its own acceptance step. I rejected a later mix because the music still felt too subdued on the phone, even though its digital measurements passed. The following revision passed 79 focused audio, player and diagnostics checks, followed by my listening and full-session acceptance across both Morning modes and Nightfall.

The automated checks and the listening test answered different questions. I needed both before closing the session work.

### A convincing answer could still be wrong

Food testing exposed a different limit. One non-food photo correctly prompted the app to ask for a corrected food name. A separate laptop photo, labelled as chicken biryani, received a confident “Yes”.

The request had carried the image correctly. The model had accepted the wrong identity, and the app had accepted its answer.

I kept that failure in the record. The two screenshots below are different inputs, so the successful rejection cannot stand in as a fix for the false acceptance.

![A non-food photo labelled Juice correctly receives a clarification, 5 November.](../public/assets/sprigsy/food-guard.webp)
![A separate laptop photo labelled chicken biryani incorrectly receives a Yes result on the same date. Screen contents are redacted. This failure remains open.](../public/assets/sprigsy/food-false-accept.webp)

## Where I drew the release line

By the latest recorded release on 12 November, Sprigsy was a deployed private MVP running through an installed iPhone development shell. All four experiences were implemented. I had accepted the guided sessions for the startup, skipping, full-session operation and music-balance scope I tested.

Talk and Food Checker had working flows and specific tested improvements. Their medical-answer boundaries, recognition errors and broader recommendation quality still needed work. Sprigsy remained in private testing, with no claim of public adoption or validated health outcomes.

My next step would be to resolve those AI-quality boundaries against a fixed set of fictional profiles and cases, expand real-device checks, and then test with external users. The useful measures would be whether people reach a helpful first interaction, return to the product, and can be served at a sustainable cost.

Sprigsy taught me to define the finish line more carefully. An answer arriving, a timer moving and a test passing each tell part of the story. The product has to make sense in the moment someone uses it. My job was to keep bringing the work back to that moment.
