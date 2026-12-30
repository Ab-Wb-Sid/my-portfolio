// Everything the site says about projects and skills. Edit here.
// pic is the number its pictures use: img/p5.webp is the cover, img/5-1.webp the first screenshot.
const gh = 'https://github.com/Ab-Wb-Sid/';
export const projects = [
  { slug: 'emblic-plus', pic: 5, title: 'Emblic Plus', sub: 'Online shop for a hair oil brand', tags: ['React', 'Node.js', 'MongoDB', 'Express', 'GSAP'], status: 'Live', year: '', repo: gh + 'Emblic-Plus', live: 'https://emblicplus.com', shots: 6,
    desc: 'A complete MERN store: a storefront where the bottle pours oil as you scroll, a separate admin dashboard, and one API behind both. Customers can order without an account, pay on delivery or by JazzCash and Easypaisa, and track the parcel.',
    role: 'I built the shop, the dashboard and the API. The server sets every price and reserves stock as orders come in, so the last bottle can’t be sold twice.' },
  { slug: 'shifacare', pic: 6, title: 'ShifaCare', sub: 'AI booking assistant for a family clinic', tags: ['Next.js', 'TypeScript', 'OpenAI API', 'PostgreSQL', 'Tailwind CSS'], status: 'Completed', year: '2026', repo: gh + 'shifacare', live: 'https://shifacare-clinic.vercel.app', shots: 1,
    desc: 'Patients book, move or cancel a visit by chatting or speaking in English or Roman Urdu. The AI can only suggest a change: nothing is saved until the patient confirms, and the database makes double booking impossible.',
    role: 'Built in a team of three for an AI hackathon.' },
  { slug: 'trashcan', pic: 7, title: 'TrashCan', sub: 'Waste sorting from a photo', tags: ['Python', 'scikit-learn', 'Vision Transformer', 'Hugging Face', 'Docker'], status: 'Completed', year: '2026', repo: gh + 'TrashCan__Garbage-Classification-from-Image', live: 'https://huggingface.co/spaces/AbWbSid/TrashCan', shots: 2,
    desc: 'Show it a photo and it says whether the item is cardboard, glass, metal, paper, plastic or trash, how sure it is, and how to dispose of it. Trained on about 21,000 images, it gets 83% of unseen photos right.',
    role: 'I compared classic image features with a pretrained Vision Transformer across four models, picked the best one on validation data, and put it online as a demo.' },
  { slug: 'ai-automation-workflow-builder', pic: 1, title: 'AI Automation Workflow Builder', sub: 'Automation hub for SMEs', tags: ['Python', 'FastAPI', 'OpenAI API', 'WhatsApp API', 'Gmail API'], status: 'In progress', year: '', repo: gh + 'AI-Automation-Workflow-Builder', shots: 3,
    desc: 'A customer messages, and the hub does the rest: it reads the message, drafts a reply with GPT, makes a PDF quotation and logs it all in Google Sheets. Built for small businesses that answer the same questions every day.',
    role: 'I designed the workflow, connected the services, and shaped replies and quotations around how a small business really runs.' },
  { slug: 'plagiarism-detection-system', pic: 2, title: 'Plagiarism Detection System', sub: 'NLP and similarity engine', tags: ['C++', 'NLP', 'Rabin-Karp', 'Cosine Similarity', 'Stemming'], status: 'Completed', year: '2025', repo: gh + 'Plagiarism-Detection-System', shots: 4,
    desc: 'Give it two documents and it finds what was copied, even after light rewording. It combines stemming, cosine similarity and Rabin-Karp hashing, then rates how serious the match is.',
    role: 'I built the matching engine, the scoring, and the report that compares documents at several levels of detail.' },
  { slug: 'ping-pong-game', pic: 3, title: 'Ping-Pong Game', sub: 'JavaFX arcade game', tags: ['Java', 'JavaFX', 'Game Loop', 'Collision Detection'], status: 'Completed', year: '2024', repo: gh + 'Ping-Pong-Ball-Game-JavaANDJavaFX', shots: 4,
    desc: 'A fast arcade game for two players, or one against the computer, with a score limit and three screens from menu to victory. It’s also where the table tennis on this site comes from.',
    role: 'I wrote the game loop, the collisions, the scoring rules and the menus.' },
  { slug: 'crm-software', pic: 4, title: 'CRM Software', sub: 'Client and lead management', tags: ['React', 'TypeScript', 'FastAPI', 'SQL Server', 'Redux'], status: 'Completed', year: '2026', repo: gh + 'CRM-System', shots: 6,
    desc: 'One workspace where a software house can follow a client from first lead to signed contract: pipeline, team workload, tasks, reports and renewals.',
    role: 'I defined the core CRM workflow and built the project, client and lead-tracking screens people use every day.' },
];
// [name, icon, projects it was used in ('all' for every one), level to show when no project is listed]
export const tech = [
  ['Python', 'python', ['trashcan', 'ai-automation-workflow-builder', 'crm-software']], ['TypeScript', 'typescript', ['shifacare', 'crm-software']], ['React', 'react', ['emblic-plus', 'shifacare', 'crm-software']], ['MongoDB', 'mongodb', ['emblic-plus']], ['Docker', 'docker', ['trashcan']],
  ['FastAPI', 'fastapi', ['ai-automation-workflow-builder', 'crm-software']], ['Next.js', 'nextjs', ['shifacare']], ['Java', 'java', ['ping-pong-game']], ['GitHub', 'github', 'all'], ['PostgreSQL', 'postgresql', ['shifacare']],
  ['Node.js', 'nodejs', ['emblic-plus', 'shifacare']], ['scikit-learn', 'scikitlearn', ['trashcan']], ['JavaScript', 'javascript', ['emblic-plus']], ['C++', 'cpp', ['plagiarism-detection-system']], ['Tailwind CSS', 'tailwindcss', ['shifacare', 'crm-software']],
  ['n8n', 'n8n', [], 'Advanced'], ['SQL Server', 'sqlserver', ['ai-automation-workflow-builder', 'crm-software']], ['Express', 'express', ['emblic-plus']], ['Hugging Face', 'huggingface', ['trashcan']], ['HTML', 'html5', ['emblic-plus', 'crm-software']],
  ['Django', 'django', [], 'Intermediate'], ['CSS', 'css3', ['emblic-plus', 'crm-software']], ['Git', 'git', 'all'], ['MySQL', 'mysql', [], 'Advanced'], ['C', 'c', [], 'Intermediate'],
];
export const soft = [
  ['Creative and marketing', [['Outreach', 'Partnerships and communication'], ['Marketing', 'Digital, affiliate and PR'], ['Graphic design', 'Canva mockups and assets'], ['Video editing', 'CapCut and shorts production'], ['Blogging', 'SEO and technical writing']]],
  ['Working with people', [['Communication', 'Meetings and clear reporting'], ['Teamwork', 'Peer review and support'], ['Leadership', 'Mentoring and motivation'], ['Time management', 'Estimates and prompt delivery'], ['Adaptability', 'Picking up new tools']]],
  ['Thinking', [['Problem solving', 'Troubleshooting systems'], ['Analytical thinking', 'Reasoning and data analysis'], ['Critical thinking', 'Decisions and trade-offs'], ['Creativity', 'Inventive UX and code design']]],
];
