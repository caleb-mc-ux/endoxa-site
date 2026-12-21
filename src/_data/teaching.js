// Teaching materials at /teaching/. Files live in files/teaching/ as <slug>.docx and <slug>.pdf
// (or as text-encoded copies, <slug>.docx.b64, which the build turns back into files).

const LAGL = "https://livingagoodlife.com/fall2026";
const AAL = "The Ancient Arts of Living";

const plato = [
  {
    slug: "plato-protagoras-art-of-measurement",
    title: "Protagoras: The Art of Measurement",
    texts: "Plato, Protagoras 352b–358d",
    desc: "Students take a choice that someone later regretted and saw as bad for them, and test Socrates’ claim that we act badly from ignorance rather than from being overcome by feeling.",
    format: "Four questions on one example · in class or as homework",
  },
  {
    slug: "plato-power-of-appearance",
    title: "Plato: The Power of Appearance",
    texts: "Plato, Protagoras 356d; Republic VII 515c, 516e–517a",
    desc: "Students pick a current controversy, read an article and then watch a video about it, and track how their emotions and their certainty shift with the medium. Optional extras: a day with the phone set to grayscale, and a log of every advertisement seen in a day.",
    format: "About a week · reflection of 300–800 words",
    course: AAL,
  },
  {
    slug: "plato-mapping-values-and-desires",
    title: "Plato: Mapping Values and Desires",
    texts: "Plato, Republic II 357b–d; VII 518b–d",
    desc: "Glaucon’s three kinds of good frame a list of the student’s own desires, a map of which are means to which, and a search for ultimate ends. A Plato-centered alternative to the first Aristotle exercise below.",
    format: "Three parts over a week · diagram, plus reflections of 150–300 and 200–500 words",
    credit: "Adapted from exercises by Steve Horst and Tushar Irani.",
  },
];

const aristotle = [
  {
    slug: "aristotle-1-mapping-values-virtues-happiness",
    title: "1. Mapping Values, Virtues, and Happiness",
    texts: "Aristotle, Nicomachean Ethics I 2, 7–8",
    desc: "Students list at least fifteen things they desire, map which are means to which, and look for ultimate ends. They then build a table of ends, the actions those ends require and the virtues those actions need, and pick out the virtues they identify with.",
    format: "Three parts over a week · two reflections of 150–300 words",
    credit: "Adapted from exercises by Steve Horst and Tushar Irani.",
    other: [{ label: "Wesleyan’s version: Live Like an Aristotelian, Day 1, “Virtue and Happiness”", url: `${LAGL}/live-like-an-aristotelian-week/lla1/` }],
  },
  {
    slug: "aristotle-2-virtue-as-a-craft",
    title: "2. Virtue as a Craft",
    texts: "Aristotle, Nicomachean Ethics II 1–2; Mengzi on the sprouts of virtue",
    desc: "Students choose two virtues, write a plan for growing in each, and practice them on purpose, logging at least seven activities per virtue each week. A closing reflection asks whether ethical perception can be trained.",
    format: "Ongoing practice · six short paragraphs, a weekly log and a 150–300-word reflection",
    other: [{ label: "Wesleyan’s version: Live Like an Aristotelian, Day 2, “Virtue as a Craft”", url: `${LAGL}/live-like-an-aristotelian-week/lla2/` }],
  },
  {
    slug: "aristotle-3-virtue-and-friendship",
    title: "3. Virtue and Friendship",
    texts: "Aristotle, Nicomachean Ethics VIII 1, IX 9–10, III 3",
    desc: "A private inventory of the student’s relationships as friendships of utility, pleasure and virtue, then a reflection on whether a happy life needs virtue-friends and whether Aristotle leaves room for caring about people who are less than virtuous.",
    format: "About a week · 200–600 words",
    credit: "Based on material from Tushar Irani and Caleb Cohoe.",
    other: [{ label: "Wesleyan’s version: Live Like an Aristotelian, Day 7, “Virtue and Friendship”", url: `${LAGL}/live-like-an-aristotelian-week/lla7/` }],
  },
];

const hellenistic = [
  {
    slug: "epicurean-friendship-and-death",
    title: "Epicurus: Friendship and Death",
    texts: "Epicurus, Letter to Menoeceus 124, Principal Doctrines 21 and 27, Vatican Sayings 52; Cicero, On Ends I 65–69; Diogenes Laertius X 9–10",
    desc: "Two options. In the first, students spend two days treating their relationships as Epicurus’ theory seems to require, valuing friends only as relief from pain, and then weigh Cicero’s objection. In the second, they imagine they have ten painless years left, chart them, and write their own obituary.",
    format: "One or two days · 200–800 or 200–600 words",
    credit: "Adapted from exercises developed by Tushar Irani.",
    other: [{ label: "Irani teaches a full Live Like an Epicurean week in his Wesleyan course Live Like a Philosopher; the exercises are posted only to his students, but the syllabus is public", url: "https://tirani.faculty.wesleyan.edu/files/2025/11/Live-Like-a-Philosopher-F25-syllabus.pdf" }],
  },
  {
    slug: "seneca-stoic-time-use",
    title: "Seneca: Stoic Time Use",
    texts: "Seneca, On the Shortness of Life",
    desc: "After reading the essay, students keep a diary for one week of what they were doing and how they felt, hour by hour, using a shared Google Sheets template. They then ask what they would cut, what they would add, and whether their busyness leaves them any leisure.",
    format: "One week · three reflections of 200–400 words",
    course: AAL,
    stoicWeek: true,
  },
];

const contemplation = [
  {
    slug: "contemplation-aristotle-plotinus",
    title: "Contemplation",
    texts: "Aristotle, Nicomachean Ethics X; Plotinus, Ennead III 8, On Nature and Contemplation and the One",
    desc: "Students do a favorite pastime once without anticipating it or sharing it with anyone, and once after thinking and talking about it and sharing the results. They then ask how much of their enjoyment lies in the activity itself, and whether it makes their life better or only distracts them.",
    format: "One week · 300–500 words",
    other: [{ label: "A related session from Notre Dame’s God and the Good Life: “Pursue a Life of Contemplation”, on Nicomachean Ethics X 5–7 and the allegory of the cave", url: "https://godandgoodlife.nd.edu/syllabus/pursue-a-life-of-contemplation/" }],
  },
];

const anytime = [
  {
    slug: "virtues-and-values-questions",
    title: "Virtues and Values Questions",
    desc: "A first-day icebreaker: two things to have on a desert island, a billion dollars to give away, and three virtues to aspire to from a list of twelve.",
    format: "About 10 minutes in class",
  },
  {
    slug: "majors-fields-and-the-human-good",
    title: "Majors, Fields and the Human Good",
    desc: "Eight questions on what a student’s major or intended field assumes about happiness and the human good, and how the field would look if its members held a different view.",
    format: "Homework or small-group discussion",
    course: AAL,
  },
];

const assignments = [
  {
    slug: "sample-reading-response-aristotle-ne-i",
    title: "Sample Reading Response: Nicomachean Ethics I",
    texts: "Aristotle, Nicomachean Ethics I",
    desc: "A model of the reading responses I assign: a one-paragraph summary of the main claims and the reasons given for them, followed by one question.",
  },
  {
    slug: "oedipus-debate-questions",
    title: "Oedipus Debate",
    texts: "Sophocles, Oedipus the King",
    desc: "Two propositions for an in-class debate: that Oedipus was right to seek the truth however terrible, and that a better art of living would have kept him out of his situation.",
  },
  {
    slug: "fictional-exemplar-assignment",
    title: "A Fictional Exemplar of Living Well",
    desc: "Students choose a fictional character who lived well and test the choice against ancient questions about happiness: the whole of a life, fortune, body and mind, virtue, pleasure, friendship and community.",
    course: AAL,
  },
  {
    slug: "ancient-art-of-living-first-essay-topics",
    title: "First Essay Topics: Aristotle, Solon and Epicurus",
    desc: "Four topics for a 1,200–2,000-word essay: the highest good, Solon on fortune against Epicurean security, the Protagoras on measurement and its Epicurean afterlife, and kinetic against static pleasure. Draft due in Week 8, final essay in Week 10.",
    course: AAL,
  },
  {
    slug: "hellenistic-group-presentation-signup",
    title: "Epicurean and Stoic Group Presentations",
    desc: "A sign-up sheet for eight group presentations comparing Epicurean and Stoic views on friendship, political life, death and euthanasia, and fate, freedom and the gods.",
    course: AAL,
  },
  {
    slug: "augustine-city-of-god-xix-questions",
    title: "Augustine, City of God XIX: Reading Questions",
    texts: "Augustine, City of God XIX 1–3",
    desc: "Four questions on Varro’s survey of views about the ultimate good and on what difference such a hierarchy of goods makes to the choices one makes.",
  },
  {
    slug: "aquinas-practical-wisdom-masks",
    title: "Aquinas on Practical Wisdom, with a Case Study",
    texts: "Aquinas, Summa Theologiae II-II q. 47, aa. 8, 10, 13; Aristotle, Politics IV 1–2, VI 1–2, VII 1–4",
    desc: "Reading questions on the acts and kinds of prudence, then a case study of how US mask recommendations changed in 2020, asking what a practically wise recommendation would have been. Written in spring 2021; the links are to coverage from 2020. Alfred Freddoso’s translation of the Summa is <a href=\"https://www3.nd.edu/~afreddos/summa-translation/TOC.htm\">free online</a>.",
  },
  {
    slug: "dante-virtues-presentation",
    title: "Dante’s Virtues and Vices: Group Presentations",
    texts: "Dante, Inferno and Purgatorio",
    desc: "Groups of up to three present one virtue and its opposed vice in the Commedia: what it covers, how its punishment or purgation fits it, where Dante ranks it, and what he gets right. With canto assignments for each pairing and links to online Dante resources.",
  },
];

const projects = [
  {
    title: "Character Development Project",
    desc: "Students pick two virtues and try to grow in them over a semester, with an opening inventory, an inventory filled in by someone who knows them, a midterm inventory and a final reflection with a three-year plan. They are graded on the quality of their reflection, not on how virtuous they became. Exercises 1 and 2 in the Aristotle sequence above open the project.",
    credit: "Based on material from Michael Austin, Steve Horst and Tushar Irani, revised by Caleb Cohoe.",
    files: [
      { slug: "character-development-overview", title: "Project overview, rationale and point schedule" },
      { slug: "character-development-inventory-1", title: "Inventory 1" },
      { slug: "character-development-third-party-inventory", title: "Inventory by a friend or family member" },
      { slug: "character-development-inventory-2", title: "Inventory 2 (midterm)" },
      { slug: "character-development-final-reflection", title: "Final reflection and three-year plan" },
    ],
  },
  {
    title: "Final Virtue Project",
    desc: "Each student or small group studies one virtue in depth across the semester: what it is, the vices opposed to it, why it matters and how to foster it in a person and in a society. The project builds through exemplar discussions and analyses of texts to a class presentation and a final paper.",
    files: [
      { slug: "final-virtue-project-signup", title: "Sign-up sheet" },
      { slug: "virtues-and-vices-reading-list", title: "Reading list by virtue, pairing historical sources with contemporary work" },
    ],
  },
  {
    title: "Instructor guide to both projects",
    desc: "How to run the two projects together: the schedule, grading, what to tell students, how to adapt the projects for shorter courses and public groups, and which pieces are not yet written.",
    files: [{ slug: "instructor-guide-virtue-projects", title: "Instructor guide" }],
  },
];

const courses = [
  {
    slug: "virtues-ancient-and-modern-syllabus-2021",
    title: "Virtues, Ancient and Modern (2021)",
    desc: "An interdisciplinary course on the virtues, running from Mengzi, Plato and Aristotle through Aquinas, Augustine, Machiavelli and Nietzsche to recent work on character, intellectual virtue, anger and trust. The two semester projects above were built for it.",
    format: "Syllabus with a 16-week schedule",
  },
];

const stoicWeek = {
  intro: "Other ways to run a Stoic week, from a free public course to a university course and a version for schools.",
  links: [
    { label: "Modern Stoicism, Stoic Week", url: "https://modernstoicism.com/stoic-week/", note: "A free online course run every autumn since 2012: seven days of readings and exercises for the general public, with questionnaires before and after." },
    { label: "Stoic Week handbooks: 2013", url: "https://modernstoicism.com/wp-content/uploads/2021/06/Stoic_Week_2013_Handbook.pdf", more: [
      { label: "2014", url: "https://modernstoicism.com/wp-content/uploads/2021/06/Stoic_Week_2014_Handbook.pdf" },
      { label: "2015", url: "https://modernstoicism.com/wp-content/uploads/2021/06/Stoic-Week-2015-Handbook-Stoicism-Today.pdf" },
      { label: "2016", url: "https://modernstoicism.com/wp-content/uploads/2021/06/Stoic-Week-2016-Handbook-Stoicism-Today.pdf" },
      { label: "2020 introduction to Stoicism", url: "https://modernstoicism.com/wp-content/uploads/2021/09/Stoic-Week-2020-Intro-to-Stoicism.pdf" },
    ], note: "Each year has a different plan. 2014, for example, runs from what is in our power through Stoic mindfulness, simplicity, relationships and the reserve clause to preparing for adversity and the view from above." },
    { label: "Stoic Week for Schools: student handbook", url: "https://modernstoicism.com/wp-content/uploads/2025/10/Stoic-Week-for-Schools_Student-Handbook.pdf", more: [
      { label: "instructor’s guide", url: "https://modernstoicism.com/wp-content/uploads/2025/10/Stoic-Week-for-Schools_Instructors-Guide.pdf" },
      { label: "Spanish handbook", url: "https://modernstoicism.com/wp-content/uploads/2022/10/Stoic-Week-Students-Spanish.pdf" },
      { label: "Spanish guide", url: "https://modernstoicism.com/wp-content/uploads/2022/10/Instructors-Guide-Spanish.pdf" },
    ], note: "For ages 13–15 and easy to adapt: happiness, resilience, emotions, friendship, community, nature, identity and character." },
    { label: "Wesleyan, Live Like a Stoic Week (fall 2026)", url: `${LAGL}/live-like-a-stoic-week/`, more: [
      { label: "2025", url: "https://livingagoodlife.com/fall2025/live-like-a-stoic-week/" },
      { label: "2023", url: "https://livingagoodlife.com/fall2023/live-like-a-stoic-week/" },
      { label: "2022", url: "https://livingagoodlife.com/fall2022/live-like-a-stoic-week/" },
      { label: "2021", url: "https://livingagoodlife.com/fall2021/live-like-a-stoic-week/" },
    ], note: "The university-course version: seven daily exercises, from “Nature and Fate” to “Expanding Our Circle”, with readings from Marcus Aurelius and Epictetus and an evening journal." },
  ],
};

const collections = [
  {
    title: "Living a Good Life, Wesleyan University",
    url: "https://livingagoodlife.com/",
    desc: "Stephen Angle, Steven Horst and Tushar Irani’s team-taught course, with each year’s “Live Like a…” weeks posted in full. Irani wrote the exercises for the Western schools, and several of mine are adapted from earlier versions of them, so the Aristotelian and Stoic weeks are other versions of the exercises here.",
    links: [
      { label: "Live Like an Aristotelian Week", url: `${LAGL}/live-like-an-aristotelian-week/` },
      { label: "Live Like a Stoic Week", url: `${LAGL}/live-like-a-stoic-week/` },
    ],
  },
  {
    title: "Live Like a Philosopher, Wesleyan University",
    url: "https://tirani.faculty.wesleyan.edu/files/2025/11/Live-Like-a-Philosopher-F25-syllabus.pdf",
    desc: "Tushar Irani’s course on Greco-Roman ethics, with Platonist, Aristotelian, Epicurean and Stoic weeks and a craft project. The exercises themselves are only on the course site for students; the syllabus shows how they fit together.",
  },
  {
    title: "God and the Good Life, University of Notre Dame",
    url: "https://godandgoodlife.nd.edu/",
    desc: "The introductory course taught by Meghan Sullivan, Paul Blaschko and Justin Christy. Each session page has readings and journal prompts, and the site has short digital essays on texts from Plato and Epicurus to Mill and Kierkegaard. The course’s “truth or dare” assignments are not posted publicly.",
    links: [{ label: "Digital essays", url: "https://godandgoodlife.nd.edu/resources/" }],
  },
  {
    title: "Modern Stoicism, Stoic Week",
    url: "https://modernstoicism.com/stoic-week/",
    desc: "The free week-long course that inspired the “Live Like a…” format, with past handbooks and a version for schools. See the Stoic links beside the Seneca exercise above.",
  },
  {
    title: "PhiLife Commons, Notre Dame",
    url: "https://philife.nd.edu/resources/",
    desc: "Open-access annotated primary texts and topical introductions from the Philosophy as a Way of Life project.",
  },
];

export default {
  license: {
    name: "CC BY-NC 4.0",
    url: "https://creativecommons.org/licenses/by-nc/4.0/",
  },
  exercises: [
    { id: "plato", title: "Plato and Socrates", items: plato },
    { id: "aristotle", title: "Aristotle: a three-part sequence", intro: "Written to run in order early in a course that reads the Nicomachean Ethics. The first two also open the Character Development Project below.", items: aristotle },
    { id: "hellenistic", title: "Epicureans and Stoics", items: hellenistic },
    { id: "contemplation", title: "Aristotle and Plotinus on contemplation", items: contemplation },
    { id: "anytime", title: "For any point in a course", items: anytime },
  ],
  assignments,
  projects,
  courses,
  aal: AAL,
  stoicWeek,
  collections,
  get count() {
    const ex = this.exercises.reduce((n, g) => n + g.items.length, 0);
    const pr = this.projects.reduce((n, p) => n + p.files.length, 0);
    return ex + this.assignments.length + pr + this.courses.length;
  },
};
