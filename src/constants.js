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
