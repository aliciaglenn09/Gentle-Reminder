import { AppTone } from './types';

export function getToneHeartColor(_appTone?: AppTone): string {
  // Named color token system: heart-fill (favorited state, everywhere) is Coral #EBB2A3
  return 'var(--color-heart-fill, #EBB2A3)';
}

export interface ToneInfo {
  id: AppTone;
  label: string;
  description: string;
  sample: string;
}

export const TONE_OPTIONS: ToneInfo[] = [
  {
    id: 'warm',
    label: 'Warm & Gentle',
    description: 'Soft, encouraging phrasing that supports your mental well-being.',
    sample: 'Was there something else you meant to come here for?',
  },
  {
    id: 'friendly',
    label: 'Friendly',
    description: 'Casual and upbeat, like a text check-in from a close friend.',
    sample: 'Hey! Still meant to be scrolling, or did something else come to mind?',
  },
  {
    id: 'direct',
    label: 'Direct',
    description: 'Brief and matter-of-fact. No extra fluff, just straight to the point.',
    sample: 'Still on Instagram. Anything else on your list?',
  },
  {
    id: 'straightforward',
    label: 'Straightforward & Encouraging',
    description: 'Clear, plain-spoken, but still supportive and understanding.',
    sample: 'Quick check — is this what you meant to be doing? No worries either way.',
  },
  {
    id: 'witty',
    label: 'Witty & Playful',
    description: 'Light teasing and playful reminders. Fun, never mocking.',
    sample: 'Well well well. Instagram again? No judgment, just curious what the plan was.',
  },
  {
    id: 'hype',
    label: 'Hype Friend',
    description: 'Enthusiastic, high-energy coaching to boost your focus.',
    sample: "Heyyy! You're here! Was this the mission, or did we get sidetracked? Either way, you're doing great.",
  },
  {
    id: 'zen',
    label: 'Zen & Calm',
    description: 'Mindful, slow-paced grounding focused on deep breaths and presence.',
    sample: 'A gentle pause. Notice where you are. Was this where you meant to be?',
  },
  {
    id: 'coach',
    label: 'No-Nonsense Coach',
    description: 'Efficient, highly motivating direction to keep you on schedule.',
    sample: 'Instagram check. Five minutes in. Still the plan, or time to redirect?',
  },
  {
    id: 'minimalist',
    label: 'Minimalist',
    description: 'Absolutely minimal wording to convey check-ins quietly.',
    sample: 'Still here?',
  },
];

export interface InterruptCopy {
  stage1: string;
  stage2: string;
}

export const INTERRUPT_COPY: Record<AppTone, InterruptCopy> = {
  warm: {
    stage1: 'Was there something else you meant to come here for?',
    stage2: "You've been here a while — anything else on your mind?",
  },
  friendly: {
    stage1: 'Hey! Still meant to be scrolling, or did something else come to mind?',
    stage2: "Still scrolling? No pressure, but let's take a quick pause to check in.",
  },
  direct: {
    stage1: 'Still on this app. Anything else on your list?',
    stage2: 'Screen time exceeded. Re-evaluate if this is useful right now.',
  },
  straightforward: {
    stage1: 'Quick check — is this what you meant to be doing? No worries either way.',
    stage2: "You've been here a bit. Let's step back and see what's next.",
  },
  witty: {
    stage1: 'Well well well. Back here again? No judgment, just curious what the plan was.',
    stage2: 'We might need an intervention here. What are we scrolling for again?',
  },
  hype: {
    stage1: "Heyyy! You're here! Was this the mission, or did we get sidetracked? Either way, you're doing great.",
    stage2: "Whoa, deep scroll! Let's shake it off, reset, and focus on our awesome goals!",
  },
  zen: {
    stage1: 'A gentle pause. Notice where you are. Was this where you meant to be?',
    stage2: 'Still here. Let your awareness return to the present. Is it time to breathe?',
  },
  coach: {
    stage1: 'Screen check. Five minutes in. Still the plan, or time to redirect?',
    stage2: "Scrolling won't finish your list. Make a choice right now.",
  },
  minimalist: {
    stage1: 'Still here?',
    stage2: 'Time to go?',
  },
};

export interface RoutinePromptCopy {
  morningStart: string;
  bedtimeStart: string;
  morningFinishTitle: string;
  morningFinishDesc: string;
  bedtimeFinishTitle: string;
  bedtimeFinishDesc: string;
}

export const ROUTINE_COPY: Record<AppTone, RoutinePromptCopy> = {
  warm: {
    morningStart: 'Good morning — ready to start your day?',
    bedtimeStart: 'Good evening — ready to wind down for sleep?',
    morningFinishTitle: 'Beautiful Start!',
    morningFinishDesc: "You've successfully completed your morning steps! Take a deep breath and welcome the day at your own pace. You've got this.",
    bedtimeFinishTitle: 'Rest Peacefully',
    bedtimeFinishDesc: 'Your mind is gently winding down. Put down screens, tuck yourself in, and rest deeply. Goodnight, dear friend.',
  },
  friendly: {
    morningStart: 'Morning! Ready to get a head start on your day?',
    bedtimeStart: 'Evening! Ready to wind down and get some good sleep?',
    morningFinishTitle: 'Awesome Job!',
    morningFinishDesc: "You finished all your morning steps! Go ahead and enjoy your day. You're doing great!",
    bedtimeFinishTitle: 'Sleep Tight!',
    bedtimeFinishDesc: 'Your routine is done! Put the phone away, get cozy, and have a wonderful night of sleep.',
  },
  direct: {
    morningStart: 'Morning. Ready to start your routine steps?',
    bedtimeStart: 'Bedtime. Ready to wind down for the night?',
    morningFinishTitle: 'Routine Complete',
    morningFinishDesc: 'Morning routine steps are checked off. Proceed with your day.',
    bedtimeFinishTitle: 'Wind Down Complete',
    bedtimeFinishDesc: 'Bedtime steps done. Shut off all screens and go to sleep.',
  },
  straightforward: {
    morningStart: 'Good morning. Shall we get started with your routine?',
    bedtimeStart: 'Good evening. Are you ready to wind down now?',
    morningFinishTitle: 'Good Start!',
    morningFinishDesc: 'Your morning routine is fully complete. Have a great day ahead!',
    bedtimeFinishTitle: 'Ready for Rest',
    bedtimeFinishDesc: 'All steps done. Put down the phone, relax, and sleep well tonight.',
  },
  witty: {
    morningStart: "Up and at 'em! Ready to conquer your routine, or still rubbing your eyes?",
    bedtimeStart: 'Yawn! Time to tuck yourself in, or are you a nocturnal creature tonight?',
    morningFinishTitle: 'Adulting Level Up!',
    morningFinishDesc: 'You smashed your morning steps. Go out there and make things happen!',
    bedtimeFinishTitle: 'Mission Accomplished!',
    bedtimeFinishDesc: 'Steps completed. Now close the screen before the phone wins again. Goodnight!',
  },
  hype: {
    morningStart: 'LETS GO! Ready to absolutely crush this morning routine?',
    bedtimeStart: 'Evening champ! Ready to finish strong and get that deep, beautiful rest?',
    morningFinishTitle: 'CRUSHED IT!',
    morningFinishDesc: 'You checked off every single step! You are absolutely unstoppable today!',
    bedtimeFinishTitle: 'CHAMPION OF SLEEP!',
    bedtimeFinishDesc: 'Routine complete! Now rest up so you can dominate tomorrow. Sweet dreams!',
  },
  zen: {
    morningStart: 'The morning is new. Shall we gently align with your routine?',
    bedtimeStart: 'The day is fading. Ready to release your thoughts and wind down?',
    morningFinishTitle: 'Centered & Grounded',
    morningFinishDesc: 'Your morning flow is complete. Breathe in, breathe out, and walk peacefully into your day.',
    bedtimeFinishTitle: 'Resting in Stillness',
    bedtimeFinishDesc: 'All steps done. Let go of the day, quiet your mind, and drift into peaceful rest.',
  },
  coach: {
    morningStart: "Morning. No excuses, let's run through your routine.",
    bedtimeStart: "Bedtime. Let's lock in these wind-down steps.",
    morningFinishTitle: 'Job Done',
    morningFinishDesc: "Morning list complete. Time to execute on today's objectives.",
    bedtimeFinishTitle: 'Shut Down Complete',
    bedtimeFinishDesc: 'Bedtime checklist locked. Close the tab and get some actual sleep.',
  },
  minimalist: {
    morningStart: 'Morning. Begin?',
    bedtimeStart: 'Evening. Wind down?',
    morningFinishTitle: 'Done.',
    morningFinishDesc: 'Routine complete. Good luck today.',
    bedtimeFinishTitle: 'Sleep.',
    bedtimeFinishDesc: 'Steps done. Goodnight.',
  },
};

export const CHORE_COPY: Record<AppTone, {
  empty: string;
  zero: string;
  under40: string;
  under80: string;
  under100: string;
  full: string;
}> = {
  warm: {
    empty: 'Add a small, sweet chore below to begin.',
    zero: 'Take your time. Even looking at this list is a wonderful first step.',
    under40: 'Splendid. You are moving gently. Keep flowing.',
    under80: 'Wonderful. Look at you taking care of yourself.',
    under100: 'Just about there. No rush to finish — honor your speed.',
    full: 'How beautiful. You completed these items! Take a moment to rest and feel proud.',
  },
  friendly: {
    empty: "Let's add some quick tasks to get started!",
    zero: 'Zero stress. Just viewing this list is a solid start.',
    under40: 'Nice! Off to a good start, keep going!',
    under80: 'Look at you go! Great job taking care of things.',
    under100: 'Almost there! Just a tiny bit left, you got this!',
    full: 'Woohoo! All done! Grab a treat or take a nice rest!',
  },
  direct: {
    empty: 'Add your tasks below to begin.',
    zero: 'List is active. Zero items checked off so far.',
    under40: 'Task list in progress. Keep moving through them.',
    under80: 'Over halfway done. Good progress.',
    under100: 'Nearly finished. Wrap up the last items.',
    full: 'All tasks completed. Rest or clear list.',
  },
  straightforward: {
    empty: 'Add your first chore below to get going.',
    zero: 'Take your time. Just getting started is a perfect first step.',
    under40: "Good start. You're moving in the right direction.",
    under80: 'Well done. You are making clear progress.',
    under100: 'Almost there. Just a little more to complete everything.',
    full: 'Excellent! You finished everything. Take some time to relax.',
  },
  witty: {
    empty: "Drop your chores here. Let's make them disappear!",
    zero: 'Looking at the list counts as 5% effort, right?',
    under40: 'Hey, one checkmark is infinitely better than zero. Nice!',
    under80: 'Look at you! Actually doing the things. Proud of you!',
    under100: "So close! Don't let the last one stare you down.",
    full: 'Look at that clean list! Go brag to someone, you earned a gold star',
  },
  hype: {
    empty: "Drop your chores here, let's crush them!",
    zero: "No sweat, you're just warming up! Let's go!",
    under40: "Boom! That's how we start! Let's keep this energy up!",
    under80: "Yes! You're literally flying through these. Incredible!",
    under100: 'Final stretch! You can totally do this, finish strong!',
    full: 'OMG, 100%! You are an absolute superstar. Go celebrate right now!',
  },
  zen: {
    empty: 'Enter your gentle tasks. Let them rest on the page.',
    zero: 'Begin when you are ready. There is no timeline.',
    under40: 'Flowing softly. One gentle action at a time.',
    under80: 'Nurturing yourself and your space. Beautifully done.',
    under100: 'The end of the path is near. Proceed mindfully.',
    full: 'Perfect completion. Bask in the space you have cleared.',
  },
  coach: {
    empty: 'Input chores. Execute one by one.',
    zero: '0% complete. Time to get moving.',
    under40: 'First steps taken. Keep the momentum.',
    under80: 'Over halfway. Do not lose focus now.',
    under100: 'Almost across the finish line. Finish the job.',
    full: 'Mission accomplished. List cleared. Move on.',
  },
  minimalist: {
    empty: 'Add tasks.',
    zero: '0% done.',
    under40: 'Starting.',
    under80: 'Progressing.',
    under100: 'Almost.',
    full: 'Done. Rest.',
  },
};

export const MEMORY_COPY: Record<AppTone, {
  headerDesc: string;
  triggerBtn: string;
  triggerBtnDesc: string;
  label: string;
  emptyStateTitle: string;
  emptyStateDesc: string;
  letGoBtn: string;
}> = {
  warm: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Jot down an intention right now',
    triggerBtnDesc: 'Keep it safe before it drifts',
    label: 'What did you mean to do?',
    emptyStateTitle: 'Your memory anchor is clean and open.',
    emptyStateDesc: 'Whenever you steer away from distracting apps, your true intentions will be lovingly anchored here.',
    letGoBtn: 'Let go',
  },
  friendly: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Quickly jot down an idea',
    triggerBtnDesc: 'Write it down before you forget!',
    label: 'What was your plan?',
    emptyStateTitle: 'Nothing here yet!',
    emptyStateDesc: "Whenever you take a break from scrolling, we'll save your ideas and intentions right here.",
    letGoBtn: 'All done',
  },
  direct: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Record new intention',
    triggerBtnDesc: 'Store focus point',
    label: 'Intended task:',
    emptyStateTitle: 'No saved intentions.',
    emptyStateDesc: 'Redirected tasks from app checks are logged here.',
    letGoBtn: 'Clear',
  },
  straightforward: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Write down a task',
    triggerBtnDesc: 'Keep track of your focus',
    label: 'What task did you want to do?',
    emptyStateTitle: 'No intentions saved yet.',
    emptyStateDesc: 'When you step away from distracting apps, we will list your intended tasks here.',
    letGoBtn: 'Remove',
  },
  witty: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Dump a thought here',
    triggerBtnDesc: 'Before the internet distracts you again',
    label: 'What did the scroll interrupt?',
    emptyStateTitle: 'Your memory bank is empty.',
    emptyStateDesc: 'Did you actually remember everything, or have you just not saved an anchor yet?',
    letGoBtn: 'Done with this',
  },
  hype: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready!",
    triggerBtn: 'Lock in a new target!',
    triggerBtnDesc: 'Set it and crush it!',
    label: 'What is the target?',
    emptyStateTitle: 'Your focus locker is open!',
    emptyStateDesc: 'No intentions locked in yet. Next time you step away from social feeds, capture your win here!',
    letGoBtn: 'Checked!',
  },
  zen: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Rest an intention here',
    triggerBtnDesc: 'Let it breathe on the page',
    label: 'What is your current presence calling for?',
    emptyStateTitle: 'Stillness.',
    emptyStateDesc: 'No words occupy this space. Let your mind rest until you are ready to anchor a thought.',
    letGoBtn: 'Release',
  },
  coach: {
    headerDesc: "Your Anchors — things you meant to get back to, whenever you're ready.",
    triggerBtn: 'Log target task',
    triggerBtnDesc: 'Queue for action',
    label: 'Target objective:',
    emptyStateTitle: 'Intention queue empty.',
    emptyStateDesc: 'Capture intentions to prevent mental drift during sessions.',
    letGoBtn: 'Complete',
  },
  minimalist: {
    headerDesc: "Your Anchors — things to revisit.",
    triggerBtn: 'Add thought',
    triggerBtnDesc: 'Save now',
    label: 'Task:',
    emptyStateTitle: 'Empty.',
    emptyStateDesc: 'Thoughts go here.',
    letGoBtn: 'Del',
  }
};

export function getAnchorReminderCopy(tone: AppTone, anchor: string): string {
  switch (tone) {
    case 'warm':
      return `You set an anchor to "${anchor}". Gently checking in — are you still on track with that, or is it time to wander back?`;
    case 'friendly':
      return `Hey! You mentioned "${anchor}" when you hopped on. Still on track, or did you get pulled away?`;
    case 'direct':
      return `Intended task: "${anchor}". Still on track?`;
    case 'straightforward':
      return `Quick check: You said you were going to "${anchor}". Are you still doing that, or did you get sidetracked?`;
    case 'witty':
      return `Hold on — didn't you say you came here to "${anchor}"? The scroll-rabbit-hole got you again, didn't it?`;
    case 'hype':
      return `Ayo! You set a clear goal of "${anchor}"! Let's wrap up this scroll and crush that goal! You got this!`;
    case 'zen':
      return `A soft breath. Your intention was "${anchor}". Is this scroll still in alignment with your path?`;
    case 'coach':
      return `Goal: "${anchor}". Still executing, or is this a distraction? Re-focus now.`;
    case 'minimalist':
      return `Target: "${anchor}". Still?`;
    default:
      return `Your intention was: "${anchor}". Still on track?`;
  }
}

export function getFocusModeAlertCopy(tone: AppTone, task: string): string {
  switch (tone) {
    case 'warm':
      return `Your Focus Mode is active for "${task}". Let's gently steer back to protect your peaceful session.`;
    case 'friendly':
      return `Focus Mode alert! You're currently locked into "${task}". Let's get back to it!`;
    case 'direct':
      return `Focus session active: "${task}". Close this app and return to work.`;
    case 'straightforward':
      return `You are in Focus Mode for "${task}". Let's close this distraction and continue.`;
    case 'witty':
      return `Beep boop! Focus Mode is on for "${task}". Distraction detected! Back to your quest!`;
    case 'hype':
      return `FOCUS MODE IS ON FIRE! You are working on "${task}" right now! Let's get back in the zone!`;
    case 'zen':
      return `A gentle reminder: You chose to dedicate this time to "${task}". Return to your center.`;
    case 'coach':
      return `Focus mode active: "${task}". Eliminate distractions immediately. Close app.`;
    case 'minimalist':
      return `Focus active: "${task}". Return.`;
    default:
      return `Focus Mode active: "${task}". Return to your task.`;
  }
}

export function getContextualToneCopy(baseText: string, tone: AppTone, hourOverride?: number): string {
  const hour = hourOverride !== undefined ? hourOverride : new Date().getHours();
  
  // Late at night (9 PM - 6 AM): soften phrasing
  if (hour >= 21 || hour < 6) {
    switch (tone) {
      case 'direct':
      case 'coach':
      case 'minimalist':
        return `${baseText} (It's late—rest might be best right now.)`;
      case 'witty':
        return `${baseText} (Also, sleep is cool. No pressure, but you might want to tuck in.)`;
      case 'hype':
        return `${baseText} (Hey champ, it's late! Even heroes need a cozy night of sleep!)`;
      default:
        return `${baseText} (The night is quiet—take your time, and remember sleep is waiting for you whenever you are ready.)`;
    }
  }
  
  // Work hours (9 AM - 5 PM): slightly more direct / focused phrasing
  if (hour >= 9 && hour < 17) {
    switch (tone) {
      case 'warm':
      case 'zen':
      case 'friendly':
        return `${baseText} (Focused work hours—just checking in so you can keep on track with your beautiful day!)`;
      case 'hype':
        return `${baseText} (Work hour mode! Let's get this done and rule the day!)`;
      case 'direct':
      case 'coach':
      case 'minimalist':
        return `${baseText} (Focus session active. Re-align with your main tasks.)`;
      default:
        return `${baseText} (Work-time check-in—still aligned with what you set out to do?)`;
    }
  }
  
  return baseText;
}

export const PLANNER_COPY: Record<AppTone, { title: string; description: string }> = {
  warm: {
    title: 'Now & Not Now',
    description: "Focus on what's for right now, or park items in 'Not Now' until you're ready."
  },
  friendly: {
    title: 'Now & Not Now',
    description: "Keep active items in Now. Park future intentions in Not Now — no pressure!"
  },
  direct: {
    title: 'Now & Not Now',
    description: "Active tasks in Now. Parked items in Not Now with optional auto-promote dates."
  },
  straightforward: {
    title: 'Now & Not Now Planner',
    description: "Manage current tasks in Now, or schedule future tasks in Not Now."
  },
  witty: {
    title: 'Now or Not Now',
    description: "Do it now or park it in Not Now — your call, no judgment!"
  },
  hype: {
    title: 'NOW & NOT NOW!',
    description: "FOCUS ON NOW OR PARK IT FOR LATER! NO PRESSURE, NO STRESS!"
  },
  zen: {
    title: 'Now & Not Now',
    description: "A gentle space for present intentions and parked thoughts."
  },
  coach: {
    title: 'Now & Not Now',
    description: "Execute active tasks in Now. Park secondary items in Not Now."
  },
  minimalist: {
    title: 'Now / Not Now',
    description: "Present tasks or parked intentions."
  }
};

export interface FocusModeCopy {
  title: string;
  description: string;
  placeholder: string;
  startBtn: string;
  activeTitle: string;
  cancelBtn: string;
  presetText: string;
}

export const FOCUS_MODE_COPY: Record<AppTone, FocusModeCopy> = {
  warm: {
    title: 'Warm Focus Sanctuary',
    description: 'Dedicate a quiet, pressure-free window to one single task. During this time, your simulated distractions will check in much faster and more firmly to shield your peace.',
    placeholder: 'What are you gently turning your mind to?',
    startBtn: 'Begin mindful focus',
    activeTitle: 'Focus Session Active',
    cancelBtn: 'Finish session early without guilt',
    presetText: 'How much space do you need?'
  },
  friendly: {
    title: 'Focus Buddy Mode',
    description: 'Need to get something done? Set a focus window! We will help keep you on track by checking in much more frequently to guide you back.',
    placeholder: 'What are we working on together?',
    startBtn: "Let's do this!",
    activeTitle: 'We are in the zone!',
    cancelBtn: 'Take an early break',
    presetText: 'Set your timer:'
  },
  direct: {
    title: 'High-Focus Mode',
    description: 'Enforce faster interrupts on social apps for a set period. Stay on task.',
    placeholder: 'Define your main task:',
    startBtn: 'Activate Focus',
    activeTitle: 'Focus Active',
    cancelBtn: 'End Session',
    presetText: 'Duration:'
  },
  straightforward: {
    title: 'Focus Window',
    description: 'Choose a task and time. Distracting apps will interrupt you sooner to keep you on track.',
    placeholder: 'What is your task?',
    startBtn: 'Start Focus',
    activeTitle: 'Focus Window Active',
    cancelBtn: 'Stop Focus',
    presetText: 'Select minutes:'
  },
  witty: {
    title: 'Focus-Shield Activation',
    description: 'Lock in a goal. We will turn up the interrupt-o-matic speed so you cannot accidentally fall into the infinite scroll vortex.',
    placeholder: 'What is the actual thing you should be doing?',
    startBtn: 'Engage Shield',
    activeTitle: 'Shield is Active!',
    cancelBtn: "Lower shields (I promise I'm good)",
    presetText: 'How long can you hold out?'
  },
  hype: {
    title: 'ULTRA FOCUS LOCK-IN!',
    description: 'LOCK IT IN! Fire up a high-performance window where social apps check you IMMEDIATELY. Time to win!',
    placeholder: 'WHAT IS THE TARGET GOAL?!',
    startBtn: 'LAUNCH SESSION!',
    activeTitle: 'CRUSHING IT! ACTIVE!',
    cancelBtn: 'Pause Action Gently',
    presetText: 'LOCK IN MINUTES:'
  },
  zen: {
    title: 'Quiet Awareness Session',
    description: 'Allocate a defined flow space. Distractions will dissolve quickly with prompt alerts, protecting your clear awareness.',
    placeholder: 'What intention is filling your space?',
    startBtn: 'Enter stillness flow',
    activeTitle: 'In the Flow of Presence',
    cancelBtn: 'Quietly step away',
    presetText: 'Time frame:'
  },
  coach: {
    title: 'Focus Objective Lock',
    description: 'Define key task. Social app interrupts will engage at rapid intervals to prevent drift. Execute now.',
    placeholder: 'Enter objective:',
    startBtn: 'Start Objective',
    activeTitle: 'Objective In Progress',
    cancelBtn: 'Abort Session',
    presetText: 'Duration window:'
  },
  minimalist: {
    title: 'Focus.',
    description: 'Pick a task. Faster blocks.',
    placeholder: 'Task...',
    startBtn: 'Start',
    activeTitle: 'Active.',
    cancelBtn: 'Stop',
    presetText: 'Min:'
  }
};


