// Courses besides Power System Protection. Each needs _source/courses/ID/ (chapters/NN.md, figures/NN.js, quizzes.json) and ID/lectures/, plus a url on its card in cards.js.
// video: false for a course without lectures. moved: chapters/NN.html once existed and leads to the new address. unit: what a chapter is called. pdf: a file to link on each page, with NN for its number, and the link text.
export default [
  { id: 'practical', chapters: 8, unit: 'lesson', navName: 'Practical lessons', title: 'Practical Protection Applications',
    pdf: ['files/lesson-NN-drawings-and-settings.pdf', 'Open the drawings and settings (PDF)'],
    desc: 'Eight lessons on protecting a 230 and 115 kV station with two relay systems: drawings, calculations and settings for lines, bus, breaker failure, transformer bank and generator.',
    lead: 'One 230 and 115 kV station, protected completely by two relay systems. Eight lessons with a video lecture, single-line, metering, AC, DC and control drawings, worked settings and an exam for each.' },
  { id: 'automation', chapters: 14, moved: true, navName: 'Automation chapters', title: 'Power System Automation and Telecommunications',
    desc: 'Fourteen chapters on substation automation, SCADA, IEC 61850, communication channels, precise time and security, with video lectures, notes, worked examples and chapter exams.',
    lead: 'From one contact in the yard to the control center: 14 chapters with a video lecture, worked examples, diagrams and an exam for each.' },
  { id: 'analysis', chapters: 20, navName: 'Analysis chapters', title: 'Power System Analysis',
    desc: 'Twenty university-level chapters on power system analysis: transformers, machines, lines, power flow, faults, economic operation, state estimation, stability and FACTS, with video lectures, worked examples, solved problems and chapter exams.',
    lead: 'From phasors to FACTS: 20 chapters with a video lecture, worked examples, practical scenarios and diagrams, and after each chapter solved problems and an exam that cover every topic.' },
];
