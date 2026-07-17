export const MEMBERS = [
  { id: 'u1', name: 'Arjun Mehta', initials: 'AM', hue: '#5DCAA5', fg: '#04342C', github: 'arjunmehta', linkedin: 'arjunmehta', twitter: 'arjunmehta', email: 'arjun@example.com' },
  { id: 'u2', name: 'Sofia Reyes', initials: 'SR', hue: '#AFA9EC', fg: '#26215C', github: 'sofiareyes', linkedin: 'sofiareyes', twitter: 'sofiareyes', email: 'sofia@example.com' },
  { id: 'u3', name: 'Liam Chen', initials: 'LC', hue: '#F0997B', fg: '#4A1B0C', github: 'liamchen', linkedin: 'liamchen', twitter: 'liamchen', email: 'liam@example.com' },
  { id: 'u4', name: 'Priya Nair', initials: 'PN', hue: '#85B7EB', fg: '#042C53', github: 'priyanair', linkedin: 'priyanair', twitter: 'priyanair', email: 'priya@example.com' },
  { id: 'u5', name: 'Marcus Webb', initials: 'MW', hue: '#FAC775', fg: '#412402', github: 'marcuswebb', linkedin: 'marcuswebb', twitter: 'marcuswebb', email: 'marcus@example.com' },
  { id: 'u6', name: 'Dana Park', initials: 'DP', hue: '#ED93B1', fg: '#4B1528', github: 'danapark', linkedin: 'danapark', twitter: 'danapark', email: 'dana@example.com' },
  { id: 'u7', name: 'Rohan Verma', initials: 'RV', hue: '#97C459', fg: '#173404', github: 'rohanverma', linkedin: 'rohanverma', twitter: 'rohanverma', email: 'rohan@example.com' },
  { id: 'u8', name: 'Isla Brennan', initials: 'IB', hue: '#B5D4F4', fg: '#042C53', github: 'islabrennan', linkedin: 'islabrennan', twitter: 'islabrennan', email: 'isla@example.com' },
];

export const WEEK_THEMES = [
  { weekNum: 1, label: 'Week 1', theme: 'PM Tool', color: '#7F77DD', bg: '#EEEDFE', fg: '#3C3489', icon: 'ti-layout-kanban', desc: 'Build a project management tool for the cohort.' },
  { weekNum: 2, label: 'Week 2', theme: 'Comms Platform', color: '#1D9E75', bg: '#EAF3DE', fg: '#27500A', icon: 'ti-message-2', desc: 'Build a communications platform for the cohort.' },
  { weekNum: 3, label: 'Week 3', theme: 'Vibe Marketing', color: '#EF9F27', bg: '#FAEEDA', fg: '#633806', icon: 'ti-speakerphone', desc: 'Build an outbound marketing tool — think Clay, ReplyGuy, 11x.ai.' },
  { weekNum: 4, label: 'Week 4', theme: 'Education Tool', color: '#378ADD', bg: '#E6F1FB', fg: '#0C447C', icon: 'ti-school', desc: 'Build an education tool merged into Ludwitt for revenue share.' },
  { weekNum: 5, label: 'Week 5', theme: 'Your Startup', color: '#D85A30', bg: '#FAECE7', fg: '#712B13', icon: 'ti-rocket', desc: 'Build whatever you want — your own startup project.' },
  { weekNum: 6, label: 'Week 6', theme: 'Open-Source PR', color: '#085041', bg: '#E1F5EE', fg: '#085041', icon: 'ti-brand-github', desc: 'Land a merged PR on a hugely popular open-source project.' },
];

export const PHASE_COLORS = {
  submit: '#7F77DD',
  voting: '#EF9F27',
  closed: '#1D9E75',
};

export const PHASE_LABELS = {
  submit: 'Submit phase',
  voting: 'Voting open',
  closed: 'Week closed',
};

export const ANNOUNCEMENT_STYLES = {
  info: { bg: '#E6F1FB', fg: '#0C447C', border: '#85B7EB', icon: 'ti-info-circle' },
  warning: { bg: '#FAEEDA', fg: '#633806', border: '#FAC775', icon: 'ti-alert-triangle' },
  success: { bg: '#EAF3DE', fg: '#27500A', border: '#97C459', icon: 'ti-circle-check' },
  reminder: { bg: '#EEEDFE', fg: '#3C3489', border: '#AFA9EC', icon: 'ti-bell' },
};

export const SCHEDULE_OPTIONS = [
  { id: 'mon-thu', label: 'Mon–Thu submit · Fri–Sun vote', submitDay: 4, voteDay: 6 },
  { id: 'mon-wed', label: 'Mon–Wed submit · Thu–Fri vote', submitDay: 4, voteDay: 5 },
  { id: 'all-week', label: 'All week submit · Fri–Sat vote', submitDay: 5, voteDay: 6 },
];

export const STORE_KEY = 'shipvote_local';
export const ACTIVE_USER_KEY = 'shipvote_active_user';
export const API_KEY_STORAGE = 'shipvote_api_key';
export const LAST_SEEN_KEY = 'shipvote_last_seen';

export const KUDOS_TYPES = [
  { key: 'fire', emoji: '🔥', label: 'Fire' },
  { key: 'clap', emoji: '👏', label: 'Respect' },
  { key: 'rocket', emoji: '🚀', label: 'Shipped it' },
];

export const TECH_FACTS = [
  'The first computer bug was an actual moth found inside the Harvard Mark II in 1947.',
  'The first website went live in 1991 and explained how the World Wide Web worked.',
  'JavaScript was created in just 10 days in 1995.',
  'The Apollo Guidance Computer had about 4 KB of RAM and helped land humans on the Moon.',
  'The first email was sent in 1971; its exact message has been forgotten.',
  'Git was created by Linus Torvalds in 2005 to help develop the Linux kernel.',
  'The QWERTY keyboard layout was designed for mechanical typewriters in the 1870s.',
  'The first webcam watched a coffee pot at the University of Cambridge.',
  'Python was named after Monty Python, not the snake.',
  'The term “artificial intelligence” was coined at a Dartmouth workshop in 1956.',
  'The first 1 GB hard drive arrived in 1980 and weighed more than 500 pounds.',
  'The original iPhone shipped without an App Store; it arrived a year later in 2008.',
  'Wi-Fi is a brand name, not an abbreviation for “wireless fidelity.”',
  'The first public version of Android launched in 2008.',
];

export const TECH_ENCOURAGEMENTS = [
  'Every breakthrough started with someone staying curious. You’re doing great—keep going.',
  'Big ideas begin as small experiments. The work you’re doing today matters.',
  'Progress beats perfection. Keep building—you’re closer than you think.',
  'Today’s rough prototype could become tomorrow’s essential tool. Keep shipping.',
  'The best builders learn by making. Be proud of your progress and take the next step.',
  'Technology moves forward because people like you keep trying. Your work belongs here.',
  'Small wins compound into remarkable products. Keep the momentum alive.',
];

export const DAILY_PUZZLES = [
  {
    category: 'Number pattern',
    question: 'What comes next? 2, 6, 12, 20, 30, __',
    answers: ['42'],
    hint: 'Look at the gaps: 4, 6, 8, 10…',
    explanation: 'The gaps increase by 2, so the next gap is 12: 30 + 12 = 42.',
  },
  {
    category: 'Logic',
    question: 'All Bloops are Razzies. All Razzies are Lazzies. Are all Bloops definitely Lazzies?',
    answers: ['yes', 'y'],
    hint: 'Follow the two relationships like links in a chain.',
    explanation: 'Yes. If every Bloop is a Razzie and every Razzie is a Lazzie, every Bloop must be a Lazzie.',
  },
  {
    category: 'Quick math',
    question: 'A bat and ball cost $1.10 total. The bat costs $1 more than the ball. How many cents is the ball?',
    answers: ['5', '5 cents', '5c'],
    hint: 'If the ball were 10 cents, the total would be $1.20.',
    explanation: 'The ball is 5 cents and the bat is $1.05, totaling $1.10.',
  },
  {
    category: 'Word puzzle',
    question: 'What five-letter word becomes shorter when you add two letters to it?',
    answers: ['short'],
    hint: 'Take the clue literally.',
    explanation: 'SHORT becomes SHORTER when you add “er.”',
  },
  {
    category: 'Sequence',
    question: 'What comes next? 1, 1, 2, 3, 5, 8, __',
    answers: ['13'],
    hint: 'Each number uses the two numbers before it.',
    explanation: 'This is the Fibonacci sequence: 5 + 8 = 13.',
  },
  {
    category: 'Logic',
    question: 'You have three switches downstairs and one light upstairs. You may go upstairs only once. How can you identify the correct switch?',
    answers: ['heat', 'bulb heat', 'touch the bulb', 'use heat'],
    hint: 'A bulb can give you information even after it is switched off.',
    explanation: 'Turn one switch on for a few minutes, turn it off, then turn on a second. Upstairs: lit means the second, warm means the first, and cold means the third.',
  },
  {
    category: 'Quick math',
    question: 'If 5 machines make 5 widgets in 5 minutes, how many minutes do 100 machines need to make 100 widgets?',
    answers: ['5', '5 minutes'],
    hint: 'How many widgets does each machine make in five minutes?',
    explanation: 'Five minutes. Each machine makes one widget in five minutes, so 100 machines make 100 widgets together.',
  },
  {
    category: 'Riddle',
    question: 'What can travel around the world while staying in one corner?',
    answers: ['stamp', 'a stamp'],
    hint: 'Think about the corner of an envelope.',
    explanation: 'A postage stamp travels with the envelope while staying in its corner.',
  },
  {
    category: 'Number pattern',
    question: 'What comes next? 3, 9, 27, 81, __',
    answers: ['243'],
    hint: 'Each number is multiplied by the same amount.',
    explanation: 'Each term is multiplied by 3, so 81 × 3 = 243.',
  },
  {
    category: 'Logic',
    question: 'A farmer has 17 sheep. All but 9 run away. How many remain?',
    answers: ['9', '9 sheep'],
    hint: '“All but 9” means 9 did not run away.',
    explanation: 'Nine sheep remain.',
  },
  {
    category: 'Word puzzle',
    question: 'What appears once in “minute,” twice in “moment,” and never in “one thousand years”?',
    answers: ['m', 'the letter m', 'letter m'],
    hint: 'Look at the letters, not the meaning.',
    explanation: 'The letter M appears once in minute, twice in moment, and not at all in one thousand years.',
  },
  {
    category: 'Quick math',
    question: 'Divide 30 by half and add 10. What is the result?',
    answers: ['70'],
    hint: 'Dividing by one-half is the same as multiplying by 2.',
    explanation: '30 ÷ 0.5 = 60, then 60 + 10 = 70.',
  },
  {
    category: 'Riddle',
    question: 'The more you take, the more you leave behind. What are they?',
    answers: ['footsteps', 'steps', 'footprints'],
    hint: 'Think about walking.',
    explanation: 'Footsteps—or footprints—are left behind as you take more steps.',
  },
  {
    category: 'Sequence',
    question: 'What comes next? 1, 4, 9, 16, 25, __',
    answers: ['36'],
    hint: 'These are numbers multiplied by themselves.',
    explanation: 'They are square numbers: 1², 2², 3², 4², 5², so next is 6² = 36.',
  },
];
