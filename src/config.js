// Everything personal lives here. Change names, words, looks and sound without touching the rest.

export const names = { her: 'Nilu', him: 'Nanu' };

export const text = {
  siteTitle: "Nilu & Nanu's Little Love World",
  flowerLine: 'In every language, in every universe, my favourite person is still you, Nilu.',
  enter: 'Enter Our Little World ❤️',
  museum: 'The Museum of Nilu & Nanu',
  welcome: 'Welcome, Nilu. This little universe was made just for you.',
};

// How the cartoon couple looks.
export const looks = {
  her: { skin: '#e0ab84', scarf: '#f6b9c8', scarfShade: '#e597ac', dress: '#cdb8ea', dressShade: '#b29bd8', glasses: '#8a5a3c', iris: '#5b3423' },
  him: { skin: '#cf9870', hair: '#33232b', shirt: '#8d5f82', shirtShade: '#734a6b', pants: '#efe0cf', glasses: null, iris: '#43281f', moustache: true },
};

// Used in order, then repeated. To caption one photograph yourself, add its file name to photoCaptions.
export const captions = [
  'My favourite memories.',
  'Every moment with you is special.',
  'A little piece of our forever.',
  'My favourite person, always.',
  'If happiness had a picture.',
];
export const photoCaptions = {
  // 'IMG_1408.JPG': 'Your own words here.',
};

export const nanuBubbles = [
  'Wait for me, baby!',
  "You're looking extra cute today.",
  'Can I have a hug?',
  'My favourite human detected!',
  "Wherever you go, I'm coming too.",
  'Warning: boyfriend needs attention.',
];

export const sweetNotes = [
  'Nilu, you are my favourite notification.',
  'Nanu.exe has stopped working. Reason: Nilu is too cute.',
  'Boyfriend battery low. Please provide one hug.',
  'Nilu detected. Happiness increased to 100%.',
  'My favourite place? Wherever you are.',
  'Relationship status: Permanently annoying Nilu.',
  'Error 404: A cuter girlfriend could not be found.',
];

export const flowerCompliments = [
  'This flower tried to be as pretty as you. It tried.',
  'Your smile makes the whole garden jealous.',
  'Even the roses blush when you walk by, Nilu.',
  'You are the softest part of my every day.',
  'If I had a flower for every time I thought of you, this would be the garden.',
];

export const actions = {
  hug: { label: 'Hug Me 🫂', line: 'Nilu, my favourite place is in your arms.' },
  kiss: { label: 'Kiss Me 😽', line: "One kiss? That's definitely not enough!" },
  hold: { label: 'Hold My Hand ❤️', line: "Let's go everywhere together." },
  dance: { label: 'Dance With Me 💕', line: 'Every song is our song.' },
  smile: { label: 'Make Me Smile 🥰', line: 'Mission: Make my Nilu smile.' },
  sit: { label: 'Sit With Me 🌸', line: 'I could spend forever doing nothing with you.' },
  fly: { label: 'Send a Flying Kiss 💋', line: 'Special delivery for my Nilu!' },
};

// `react` picks what the couple does after an answer, `cat` how the host cat feels about it.
export const questions = [
  { id: 'q1', ask: 'Who is your favourite person?', options: ['Nanu', 'My future husband', 'My favourite idiot'], reply: 'Different answers, same lucky guy!', react: 'celebrate', cat: 'happy' },
  { id: 'q2', ask: 'Who loves whom more?', options: ['Nilu loves Nanu more', 'Nanu loves Nilu more', 'Both equally'], reply: "Let's spend forever trying to prove it.", react: 'love', cat: 'blush' },
  { id: 'q3', ask: 'Who is the biggest drama queen?', options: ['Nilu', 'Nanu', 'Both of us'], reply: 'Congratulations! The best drama couple award goes to us!', react: 'laugh', cat: 'cry' },
  { id: 'q4', ask: "What is Nanu's full-time job?", options: ['Loving Nilu', 'Annoying Nilu', 'Asking Nilu for kisses', 'All of the above'], reply: 'Correct! Employee of the year, every year.', react: 'celebrate', cat: 'laugh' },
  { id: 'q5', ask: 'How many kisses does Nanu deserve?', options: ['One', 'One hundred', 'Unlimited'], reply: 'Kiss department, please process this immediately!', react: 'kiss', cat: 'kiss' },
  { id: 'q6', ask: 'Can Nanu annoy you for the rest of your life?', options: ['Yes', 'Of course', 'I need a vacation'], reply: 'Your lifetime boyfriend subscription is officially activated!', react: 'silly', cat: 'angry' },
  { id: 'q7', ask: 'What happens when Nilu gets angry?', options: ['Nanu apologizes', 'Nanu gives her a hug', 'Nanu brings food', 'All of the above'], reply: 'Emergency boyfriend protocol activated!', react: 'worried', cat: 'angry' },
  { id: 'q8', ask: 'Who is the cutest person in this relationship?', options: ['Nilu', 'Nanu', 'Both'], reply: "According to Nanu's completely unbiased research, Nilu wins!", react: 'shy', cat: 'blush' },
  { id: 'q9', ask: 'Would you choose Nanu in another universe?', options: ['Yes', 'Every universe', 'Let me think'], reply: 'I would search every universe just to find you again.', react: 'love', cat: 'shy' },
  { id: 'q10', ask: 'Can I have one more hug?', options: ['Yes', 'A big hug', 'Unlimited hugs'], reply: 'Best answer in the history of answers!', react: 'hug', cat: 'happy' },
];

export const loveLetter = [
  'Dear Nilu,',
  'Of all the things life has given me, you are one of my favourites. Thank you for making ordinary moments feel extraordinary.',
  'Love,\nNanu.',
];

export const scratchRewards = [
  'Unlimited kisses.',
  'Unlimited hugs.',
  'One romantic date.',
  'Lifetime cuddles.',
  'One free apology from Nanu.',
  'Lifetime annoying boyfriend subscription.',
  "Nanu's heart, permanently yours.",
];

export const games = {
  catch: { title: "Catch Nanu's Heart", how: 'Slide left and right to catch 10 falling hearts.', done: 'Nilu, you stole my heart again!' },
  feed: { title: 'Feed the Love Cat', how: 'Drag a heart to the kitten, or just tap it.', done: 'Just like Nanu, this little cat survives on your love.' },
  match: { title: 'Romantic Memory Match', how: 'Flip two cards and find the pairs.', done: 'Perfect match. Just like us!' },
  scratch: { title: 'Scratch and Reveal', how: 'Scratch a card with your finger, or press Reveal.', done: 'All coupons are valid forever. Management: Nanu.' },
  kisses: { title: 'Kiss Collector', how: 'Tap the floating kisses to collect 12.', done: 'Enough kisses collected. Time to use one!' },
};

export const finale = {
  room: 'Forever, Nilu & Nanu',
  opening: 'Out of all the people in this world, my favourite person will always be you, Nilu.',
  // Exact words. Please do not translate or edit.
  message: ['Ente ponnine enikku bhayankara ishtamaanu.', 'Ente kunjikkuttiyaanu. 🥰'],
  closing: ['Happy Anniversary, My Love.', 'I would choose you in every lifetime.', 'Forever yours, Nanu.'],
  buttons: { hug: 'One More Hug 🫂', kiss: 'One More Kiss 😽', relive: 'Relive Our Little World ❤️' },
};

export const audio = { musicVolume: 0.62, sfxVolume: 0.6, tempo: 68 };
