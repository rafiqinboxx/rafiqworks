# I wanted health to feel simpler. So I built Sprigsy.

Sprigsy is an AI-powered mobile app that uses your health profile to answer everyday health questions and check whether a food you want to eat is suitable for you. It also helps you take small steps towards a healthier life through guided sessions.

## How it started

Before I get into how Sprigsy works, let me tell you how it started. I spend a lot of time reading about longevity, and one recommendation I kept coming across was to get some daylight soon after waking up. As I looked into the reasoning behind it and its connection to the body clock, I started wondering whether I could build something that helped people understand and practise a simple morning routine.

A guided session felt like a good place to start because I already used Calm and loved that experience, although I found the subscription expensive. I wanted to explore a guided experience of my own, built around the things I was learning. That became the starting point for Morning Recharge, before Talk or Food Checker entered the picture.

As the idea developed, I also thought about what frustrated me in the health apps I had used. Often, I would open an app for something simple and find myself working through a crowded dashboard, filling in fields or moving between screens before getting there. I wanted Sprigsy to be easier to use, and useful more regularly than the occasional medicine order or appointment booking.

That is how it grew beyond the morning session. Talk gave people a way to ask everyday health questions, while Food Checker helped them think through something as ordinary as what they were about to eat. A saved health profile could give those interactions context without making people explain their circumstances every time.

With those features taking shape, the main interaction needed to stay simple. Shazam was a reference I kept coming back to: you open it, see one obvious button and know what to do. That influenced the central Talk button on Sprigsy’s home screen. I wanted someone opening the app to have that same sense of ease, even as more experiences were added around it.

![Arjun’s home screen, captured on 13 November. The central Talk button keeps the main action easy to find.](../public/assets/sprigsy/home-arjun.webp)

## Giving the app some context

Once Talk and Food Checker became part of Sprigsy, the saved profile became important. Someone asking about a snack should not have to repeat their health circumstances and goals every time. I wanted them to enter that context once, update it when needed, and have the app use the relevant details in its answers.

The walkthrough continues with the Arjun demo account introduced on the home screen. The profile screens below show the details saved for that account, including prediabetes and goals around stamina and weight loss. Food Checker and Talk use that same saved context, so someone does not have to explain it again with every question.

![Arjun’s expanded health profile, including measurements and reported prediabetes.](../public/assets/sprigsy/profile-health.webp)
![The continuation of the same profile, showing allergies, personal goals and the weight goal.](../public/assets/sprigsy/profile-goals.webp)

## Checking a food before eating it

I wanted Food Checker to answer a simple question: can I have this, and why? I did not want another screen full of calorie, protein and sodium estimates. A photograph alone cannot reliably establish the exact ingredients, quantities or preparation behind a meal, and precise-looking numbers could suggest more certainty than the app had. Someone should be able to share a photo with a simple food label and get a short, useful recommendation based on their saved health profile.

The recommendation also considers the time of day and the saved sleep schedule. A heavy meal close to bedtime, for example, can prompt a nudge about timing. The aim is to make the next decision easier, with a reason someone can understand, rather than ask them to interpret a nutrition dashboard.

The chocolate and pumpkin-seed examples show that experience with the same demo profile. Chocolate receives “No — skip”, with an explanation tied to the reported prediabetes and weight-loss goal. Pumpkin seeds receive “Yes — have”, with a reminder about portion size. The reason matters as much as the short verdict: it helps someone understand what informed the answer.

### Chocolate: from input to recommendation

![Chocolate submitted with its photo and food name, ready for an explicit check.](../public/assets/sprigsy/food-chocolate-input.webp)
![The chocolate result: “No — skip”, followed by the app’s explanation for this demo profile.](../public/assets/sprigsy/food-chocolate-result.webp)

### Pumpkin seeds: the contrasting example

![Pumpkin seeds submitted through the same input flow.](../public/assets/sprigsy/food-seeds-input.webp)
![The pumpkin-seed result: “Yes — have”, with guidance to keep the portion modest.](../public/assets/sprigsy/food-seeds-result.webp)

### What happens when someone checks a food

1. The request reaches the backend. The photo, food label and any additional details are checked and prepared for analysis.
2. A lookup gathers basic food information. For a named dish or product, the image and label help establish its likely identity and general characteristics.
3. The backend loads the relevant saved context. That includes health conditions, allergies, preferences and goals, along with the available local-time and sleep-schedule context.
4. The final assessment receives the combined information. The backend brings together the image, label, optional details, lookup clues and personal context for the assessment model.
5. The app returns a short recommendation. The response is checked and presented as a have-or-skip recommendation with a reason, and a timing nudge when relevant.

### Choosing the lookup model

Behind this flow, a preliminary lookup helps identify the named food before a separate assessment uses the profile. I wanted to know whether a larger lookup model improved the complete result enough to justify changing it. I compared five matched pairs, keeping the photo, name, details, fictional profile and assessment time the same within each pair. Only the lookup model changed.

All ten runs completed and the verdicts matched in all five pairs. The larger lookup produced a more photo-specific description for one momos example, but the benefit was inconsistent across the set and complete runs took longer on average.

| Lookup route | Mean complete-run time | Verdict agreement |
| --- | --- | --- |
| Smaller lookup model | 6.86 seconds | Matched in all five pairs |
| Larger lookup model | 8.49 seconds | Matched in all five pairs |

![The actual comparison tool showing both pipelines on the fifth matched pair, captured on 8 November.](../public/assets/sprigsy/lookup-comparison.webp)

I kept the smaller lookup model. This was a limited comparison for a specific decision, rather than a general accuracy score. Agreement alone could not establish correctness: separate testing had shown a laptop photo, labelled as chicken biryani, receiving a confident “Yes”. Another non-food input correctly triggered clarification, but that was a different case and did not close the false acceptance. The failure stayed open.

## Asking Sprigsy a question

Talk offers a more open way to use the same saved context. In this example, Arjun asks for evening snacks. The response refers to his reported prediabetes, stamina and weight-loss goals, and bedtime. That is the connection I wanted between the profile and the conversation: someone should be able to ask a normal question and still get an answer that considers what they have already entered.

![The evening-snack question in Talk, ready to review and send.](../public/assets/sprigsy/talk-question.webp)
![The response refers to the demo profile and gives a concrete snack suggestion.](../public/assets/sprigsy/talk-answer.webp)

Getting that connection right took more than adding a profile form. Earlier testing found generic meal questions leaving out saved restrictions. In another conversation, a proposed dinner time came back as though it was already part of the saved routine. I required the system to distinguish saved information from a new suggestion and from information it did not have. A seven-question conversation recorded six initial passes and that dinner-time failure; the failed question passed its targeted retest after the correction.

Voice input needed a similar review step. On ten selected recordings, a local recogniser identified five food names correctly, while hosted transcription identified nine from the same recordings. I chose hosted transcription and kept the words editable before submission. A recording becomes text for the person to review; it does not automatically send a question or run a food check. The small comparison supported that choice while the interface gave people a way to correct mistakes.

## Coming back to the guided sessions

Morning Recharge was where Sprigsy began. As the scope grew, I defined Nightfall as a companion experience for winding down before sleep. The sessions screen brings both together, with a simple record of completed sessions.

![The guided-session library with Morning Recharge, Nightfall and the demo account’s completed-session count.](../public/assets/sprigsy/sessions-library.webp)

Morning Recharge offers ten active minutes of guidance around morning daylight. Nightfall offers fifteen active minutes of breathing and quiet guidance. Their narration and music are prepared in advance, with the player handling preparation, timing, pause, resume and completion. That gave me a defined experience to review and test each time.

![Morning Recharge’s introduction and its daylight entry point.](../public/assets/sprigsy/morning-entry.webp)
![Nightfall’s introduction, leading into the evening session.](../public/assets/sprigsy/nightfall-entry.webp)

I set a clear timing rule: preparation sits outside the active session. Skipping the introduction should still leave the full ten or fifteen minutes. Both routines use the same player, so the fixes to timing and playback can serve both experiences.

![Morning Recharge during preparation, before the ten active minutes begin.](../public/assets/sprigsy/morning-player.webp)
![Nightfall during preparation, before the fifteen active minutes begin.](../public/assets/sprigsy/nightfall-player.webp)

### What the iPhone tests revealed

The player became one of the most demanding parts of delivery. A Nightfall test failed to load audio. Later desktop checks passed, but my iPhone tests still exposed narration and music starting apart. In one Morning diagnostic capture, their reported playback positions ended roughly 13.6 seconds apart, even though both tracks had reported that playback had started.

![An actual Nightfall audio-loading failure captured on iPhone on 11 November.](../public/assets/sprigsy/nightfall-failure.webp)

I supplied the phone captures and kept the issue open. The repair waited for actual progress in both tracks before starting the guide, and paused them together if that shared progress broke down. In repeated checks, approximately five to six starts per Morning mode, I then observed narration and music beginning together within one to two seconds. Repeated Skip Intro checks also worked on the tested phone.

Listening was a separate acceptance step. I rejected a later mix because the music still sounded too subdued on the phone despite passing its digital measurements. The following revision passed 79 focused audio, player and diagnostics checks, followed by my listening and full-session acceptance across both Morning modes and Nightfall. That gave me a more useful finish line: the checks had to pass and the experience had to work on the device.

## Leading the product from idea to delivery

Sprigsy runs as a hosted Next.js application, displayed on the iPhone through a Swift shell. Requests pass through private access controls to server-side handlers, which load relevant profile and conversation context before calling the AI services. SQLite stores profiles, session records and request information used in testing. Guided sessions use prepared media and the shared player rather than generating narration during a session.

ARCHITECTURE_DIAGRAM

I led product definition and worked with engineering to turn the requirements into working features. My focus was on the scope, user journeys and acceptance criteria: making clear what each experience needed to do, reviewing the implementation and prioritising fixes from testing. I also led the evaluation and release decisions, keeping delivery tied to the problem Sprigsy was meant to solve.

## Getting Sprigsy ready for public release

Sprigsy is currently in testing as I prepare it for public release. The core experiences are in place, and the focus now is on production readiness: tightening the boundaries of the health guidance, strengthening security and privacy controls, continuing user acceptance testing, and working through the requirements for Google Play and the App Store.

That includes broader device checks and more varied cases for Talk and Food Checker, alongside the consent, data-handling and release requirements of a health-related app. These remain part of the work ahead; the app is still in private testing.

I’m looking forward to putting Sprigsy in people’s hands, hearing their reactions and seeing whether it makes those small daily health decisions easier. That is the next part of the product I’m excited to learn from.
