// Catalog seed — real SaaS data.
// Run with `npm run db:seed` (also auto-runs after `prisma migrate dev`).
// Idempotent: everything is upserted by slug, safe to re-run.
import { prisma } from '../src/db/prisma.js';

// ---------------------------------------------------------------------------
// Categories (10)
// ---------------------------------------------------------------------------
const categories = [
  { name: 'AI & Machine Learning', slug: 'ai-machine-learning', icon: 'sparkles', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923309/saas-directory/categories/category-ai-machine-learning.png', sortOrder: 1, description: 'AI assistants, writing helpers and generative tools for text, images and code.' },
  { name: 'Developer Tools', slug: 'developer-tools', icon: 'code', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923314/saas-directory/categories/category-developer-tools.png', sortOrder: 2, description: 'Hosting, version control, APIs, databases and observability for engineering teams.' },
  { name: 'Design & Creative', slug: 'design-creative', icon: 'palette', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923322/saas-directory/categories/category-design-creative.png', sortOrder: 3, description: 'UI design, prototyping, graphics and no-code website builders.' },
  { name: 'Marketing', slug: 'marketing', icon: 'megaphone', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923328/saas-directory/categories/category-marketing.png', sortOrder: 4, description: 'SEO, email campaigns, social media and lead-generation tooling.' },
  { name: 'Sales & CRM', slug: 'sales-crm', icon: 'briefcase', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923331/saas-directory/categories/category-sales-crm.png', sortOrder: 5, description: 'Pipeline management, contact databases and sales engagement platforms.' },
  { name: 'Productivity', slug: 'productivity', icon: 'check-square', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923334/saas-directory/categories/category-productivity.png', sortOrder: 6, description: 'Project management, docs, wikis and workflow automation.' },
  { name: 'Communication', slug: 'communication', icon: 'message-circle', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923337/saas-directory/categories/category-communication.png', sortOrder: 7, description: 'Team chat, video meetings, async video and collaborative whiteboards.' },
  { name: 'Analytics & Data', slug: 'analytics-data', icon: 'bar-chart', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923342/saas-directory/categories/category-analytics-data.png', sortOrder: 8, description: 'Product analytics, web analytics, heatmaps and infrastructure metrics.' },
  { name: 'Finance & Accounting', slug: 'finance-accounting', icon: 'credit-card', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923347/saas-directory/categories/category-finance-accounting.png', sortOrder: 9, description: 'Payments, bookkeeping, invoicing, payroll and expense management.' },
  { name: 'Customer Support', slug: 'customer-support', icon: 'headphones', imageUrl: 'https://res.cloudinary.com/qwjdp785/image/upload/v1794923352/saas-directory/categories/category-customer-support.png', sortOrder: 10, description: 'Help desks, live chat and customer messaging platforms.' },
];

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------
const tags = [
  { name: 'AI', slug: 'ai' },
  { name: 'Automation', slug: 'automation' },
  { name: 'No-Code', slug: 'no-code' },
  { name: 'API', slug: 'api' },
  { name: 'Open Source', slug: 'open-source' },
  { name: 'Collaboration', slug: 'collaboration' },
  { name: 'Project Management', slug: 'project-management' },
  { name: 'SEO', slug: 'seo' },
  { name: 'Email Marketing', slug: 'email-marketing' },
  { name: 'Social Media', slug: 'social-media' },
  { name: 'CRM', slug: 'crm' },
  { name: 'Design', slug: 'design' },
  { name: 'Prototyping', slug: 'prototyping' },
  { name: 'Writing', slug: 'writing' },
  { name: 'Video', slug: 'video' },
  { name: 'Monitoring', slug: 'monitoring' },
  { name: 'Payments', slug: 'payments' },
  { name: 'Accounting', slug: 'accounting' },
  { name: 'Forms', slug: 'forms' },
  { name: 'Help Desk', slug: 'help-desk' },
  { name: 'Live Chat', slug: 'live-chat' },
  { name: 'Deployment', slug: 'deployment' },
  { name: 'Database', slug: 'database' },
  { name: 'Testing', slug: 'testing' },
  { name: 'Scheduling', slug: 'scheduling' },
  { name: 'HR', slug: 'hr' },
  { name: 'Payroll', slug: 'payroll' },
  { name: 'Community', slug: 'community' },
  { name: 'Marketing', slug: 'marketing' },
  { name: 'Analytics', slug: 'analytics' },
];

// ---------------------------------------------------------------------------
// Tools (50) — real products, public websites, indicative pricing.
// pricingModel: FREE | FREEMIUM | PAID; startingPrice in USD/month (null when
// usage-based or custom). Ratings start at 0 — real reviews arrive through the reviews API.
// ---------------------------------------------------------------------------
const tools = [
  // AI & Machine Learning
  { name: 'ChatGPT', slug: 'chatgpt', category: 'ai-machine-learning', tagline: 'AI assistant for writing, research, coding, data analysis and content generation', description: 'OpenAI\'s chat assistant that answers questions, drafts content, writes and debugs code, and analyzes files. Free tier plus paid plans with advanced models.', websiteUrl: 'https://chat.openai.com', logoUrl: 'https://www.google.com/s2/favicons?domain=chatgpt.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['ai', 'writing', 'automation'] },
  { name: 'Claude', slug: 'claude', category: 'ai-machine-learning', tagline: 'AI assistant for reasoning, writing, coding and document analysis', description: 'Anthropic\'s AI assistant known for long-context reasoning, careful writing and code generation, available via chat apps and an API.', websiteUrl: 'https://claude.ai', logoUrl: 'https://www.google.com/s2/favicons?domain=claude.ai&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['ai', 'writing', 'api'] },
  { name: 'Google Gemini', slug: 'google-gemini', category: 'ai-machine-learning', tagline: 'Google\'s AI platform for research, content generation, coding and multimodal tasks', description: 'Google\'s family of multimodal models behind the Gemini assistant: answers research questions, drafts and edits content, writes code, and reasons over images, docs and apps across Google services.', websiteUrl: 'https://gemini.google.com', logoUrl: 'https://www.google.com/s2/favicons?domain=gemini.google.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['ai', 'writing', 'api'] },
  { name: 'Hugging Face', slug: 'hugging-face', category: 'ai-machine-learning', tagline: 'Platform for discovering, training and deploying machine learning models', description: 'The home of open-source AI: hundreds of thousands of models, datasets and demo Spaces, plus hosted inference, training and autoscaling deployment for production workloads.', websiteUrl: 'https://huggingface.co', logoUrl: 'https://www.google.com/s2/favicons?domain=huggingface.co&sz=128', pricingModel: 'FREEMIUM', startingPrice: null, freeTrial: false, tags: ['ai', 'open-source', 'api'] },
  { name: 'Replicate', slug: 'replicate', category: 'ai-machine-learning', tagline: 'Platform for running and deploying AI and machine learning models through APIs', description: 'Run and fine-tune community and commercial AI models with a simple HTTP API — pay per second of GPU compute with no infrastructure to manage.', websiteUrl: 'https://replicate.com', logoUrl: 'https://www.google.com/s2/favicons?domain=replicate.com&sz=128', pricingModel: 'PAID', startingPrice: null, freeTrial: false, tags: ['ai', 'api', 'deployment'] },

  // Developer Tools
  { name: 'GitHub', slug: 'github', category: 'developer-tools', tagline: 'Code hosting and collaboration', description: 'The largest platform for Git repositories, pull requests, code review, issues and Actions CI/CD, with a huge open-source ecosystem.', websiteUrl: 'https://github.com', logoUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 4, freeTrial: false, tags: ['collaboration', 'open-source', 'api'] },
  { name: 'GitLab', slug: 'gitlab', category: 'developer-tools', tagline: 'DevOps and source code management', description: 'End-to-end DevOps platform in one application: Git hosting, merge requests, CI/CD pipelines, security scanning, registries and planning.', websiteUrl: 'https://about.gitlab.com', logoUrl: 'https://www.google.com/s2/favicons?domain=gitlab.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 29, freeTrial: false, tags: ['collaboration', 'open-source', 'deployment'] },
  { name: 'Vercel', slug: 'vercel', category: 'developer-tools', tagline: 'Web application deployment', description: 'Deploy frontend frameworks and serverless functions with preview URLs on every push, global edge network and built-in analytics.', websiteUrl: 'https://vercel.com', logoUrl: 'https://www.google.com/s2/favicons?domain=vercel.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['deployment', 'api'] },
  { name: 'Netlify', slug: 'netlify', category: 'developer-tools', tagline: 'Build, deploy and scale modern web projects', description: 'Jamstack hosting with Git-based continuous deployment, serverless functions, forms and edge middleware.', websiteUrl: 'https://www.netlify.com', logoUrl: 'https://www.google.com/s2/favicons?domain=netlify.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 19, freeTrial: false, tags: ['deployment', 'automation'] },
  { name: 'Supabase', slug: 'supabase', category: 'developer-tools', tagline: 'Backend infrastructure and database', description: 'Hosted Postgres with instant APIs, authentication, realtime subscriptions, storage and edge functions.', websiteUrl: 'https://supabase.com', logoUrl: 'https://www.google.com/s2/favicons?domain=supabase.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 25, freeTrial: false, tags: ['database', 'open-source', 'api'] },
  { name: 'Docker', slug: 'docker', category: 'developer-tools', tagline: 'Containerisation and deployment', description: 'The standard container platform for packaging apps with their dependencies, plus Docker Hub registry and Desktop tooling.', websiteUrl: 'https://www.docker.com', logoUrl: 'https://www.google.com/s2/favicons?domain=docker.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 5, freeTrial: false, tags: ['deployment', 'open-source'] },
  { name: 'Postman', slug: 'postman', category: 'developer-tools', tagline: 'API development and testing', description: 'API client and platform for sending requests, writing test scripts, mocking servers and publishing API documentation.', websiteUrl: 'https://www.postman.com', logoUrl: 'https://www.google.com/s2/favicons?domain=postman.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 14, freeTrial: false, tags: ['api', 'testing', 'collaboration'] },
  { name: 'Visual Studio Code', slug: 'visual-studio-code', category: 'developer-tools', tagline: 'Code editor', description: 'Microsoft\'s open-source editor with IntelliSense, built-in debugging, Git integration and a massive extension ecosystem, on desktop and in the browser.', websiteUrl: 'https://code.visualstudio.com', logoUrl: 'https://www.google.com/s2/favicons?domain=code.visualstudio.com&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['open-source'] },
  { name: 'Sentry', slug: 'sentry', category: 'developer-tools', tagline: 'Error tracking and performance monitoring', description: 'Captures exceptions and traces across frontend and backend stacks, grouping errors and alerting teams before users complain.', websiteUrl: 'https://sentry.io', logoUrl: 'https://www.google.com/s2/favicons?domain=sentry.io&sz=128', pricingModel: 'FREEMIUM', startingPrice: 26, freeTrial: true, tags: ['monitoring', 'open-source', 'api'] },

  // Design & Creative
  { name: 'Figma', slug: 'figma', category: 'design-creative', tagline: 'UI/UX design and prototyping', description: 'Browser-based UI/UX design tool with real-time multiplayer editing, prototyping, design systems and developer handoff.', websiteUrl: 'https://www.figma.com', logoUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 15, freeTrial: false, tags: ['design', 'prototyping', 'collaboration'] },
  { name: 'Canva', slug: 'canva', category: 'design-creative', tagline: 'Graphic design and visual content', description: 'Template-driven design tool for social posts, presentations, print and video, with brand kits and team collaboration.', websiteUrl: 'https://www.canva.com', logoUrl: 'https://www.google.com/s2/favicons?domain=canva.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 15, freeTrial: true, tags: ['design', 'no-code', 'social-media'] },
  { name: 'Adobe Photoshop', slug: 'adobe-photoshop', category: 'design-creative', tagline: 'Photo editing and manipulation', description: 'Adobe\'s industry-standard image editor with layers, masks, precision retouching and AI tools like Generative Fill, on desktop and iPad.', websiteUrl: 'https://www.adobe.com/products/photoshop.html', logoUrl: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=128', pricingModel: 'PAID', startingPrice: 22.99, freeTrial: true, tags: ['design'] },
  { name: 'Adobe Illustrator', slug: 'adobe-illustrator', category: 'design-creative', tagline: 'Vector graphics and illustrations', description: 'Professional vector app for logos, icons, typography and illustrations, with AI-assisted drawing tools and tight Creative Cloud integration.', websiteUrl: 'https://www.adobe.com/products/illustrator.html', logoUrl: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=128', pricingModel: 'PAID', startingPrice: 22.99, freeTrial: true, tags: ['design'] },
  { name: 'Framer', slug: 'framer', category: 'design-creative', tagline: 'Website design and publishing', description: 'Visual website builder that turns designs into fast, responsive sites with CMS, animations and AI-assisted layout.', websiteUrl: 'https://www.framer.com', logoUrl: 'https://www.google.com/s2/favicons?domain=framer.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 10, freeTrial: false, tags: ['design', 'no-code', 'prototyping'] },
  { name: 'Sketch', slug: 'sketch', category: 'design-creative', tagline: 'Interface and product design', description: 'macOS-native interface design tool with reusable symbols, shared libraries, prototyping and a rich plugin ecosystem for product teams.', websiteUrl: 'https://www.sketch.com', logoUrl: 'https://www.google.com/s2/favicons?domain=sketch.com&sz=128', pricingModel: 'PAID', startingPrice: 10, freeTrial: false, tags: ['design', 'prototyping'] },
  { name: 'Blender', slug: 'blender', category: 'design-creative', tagline: '3D modelling and animation', description: 'Free open-source 3D creation suite covering modelling, rigging, animation, simulation, rendering, compositing and video editing.', websiteUrl: 'https://www.blender.org', logoUrl: 'https://www.google.com/s2/favicons?domain=blender.org&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['open-source', 'design'] },

  // Marketing
  { name: 'HubSpot Marketing Hub', slug: 'hubspot-marketing-hub', category: 'marketing', tagline: 'Marketing automation', description: 'Email campaigns, landing pages, live chat, ads and CRM-backed automation in one marketing suite, with a free tier for getting started.', websiteUrl: 'https://www.hubspot.com/products/marketing', logoUrl: 'https://www.google.com/s2/favicons?domain=hubspot.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['automation', 'email-marketing', 'marketing'] },
  { name: 'Mailchimp', slug: 'mailchimp', category: 'marketing', tagline: 'Email marketing', description: 'Email campaign builder with audiences, segmentation, journey automations, landing pages and reporting.', websiteUrl: 'https://mailchimp.com', logoUrl: 'https://www.google.com/s2/favicons?domain=mailchimp.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 13, freeTrial: true, tags: ['email-marketing', 'automation', 'marketing'] },
  { name: 'Semrush', slug: 'semrush', category: 'marketing', tagline: 'SEO and marketing research', description: 'Keyword research, rank tracking, site audits, backlink analysis and competitor intelligence for search marketers.', websiteUrl: 'https://www.semrush.com', logoUrl: 'https://www.google.com/s2/favicons?domain=semrush.com&sz=128', pricingModel: 'PAID', startingPrice: 139.95, freeTrial: true, tags: ['seo', 'marketing', 'analytics'] },
  { name: 'Ahrefs', slug: 'ahrefs', category: 'marketing', tagline: 'SEO and backlink analysis', description: 'SEO suite built around a massive live backlink index, with keyword explorer, content gap and rank tracking.', websiteUrl: 'https://ahrefs.com', logoUrl: 'https://www.google.com/s2/favicons?domain=ahrefs.com&sz=128', pricingModel: 'PAID', startingPrice: 129, freeTrial: false, tags: ['seo', 'marketing'] },
  { name: 'Buffer', slug: 'buffer', category: 'marketing', tagline: 'Social media management', description: 'Simple social publishing queue with per-channel scheduling, engagement analytics and AI-assisted post ideas.', websiteUrl: 'https://buffer.com', logoUrl: 'https://www.google.com/s2/favicons?domain=buffer.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 6, freeTrial: true, tags: ['social-media', 'scheduling', 'marketing'] },
  { name: 'Hootsuite', slug: 'hootsuite', category: 'marketing', tagline: 'Social media scheduling and monitoring', description: 'Schedule posts across all major social networks, monitor streams and engagements, and measure performance from one dashboard.', websiteUrl: 'https://www.hootsuite.com', logoUrl: 'https://www.google.com/s2/favicons?domain=hootsuite.com&sz=128', pricingModel: 'PAID', startingPrice: 99, freeTrial: true, tags: ['social-media', 'scheduling', 'analytics'] },
  { name: 'Brevo', slug: 'brevo', category: 'marketing', tagline: 'Email, SMS and marketing automation', description: 'All-in-one marketing platform: email and SMS campaigns, marketing automation, transactional messages and a built-in CRM, priced by message volume.', websiteUrl: 'https://www.brevo.com', logoUrl: 'https://www.google.com/s2/favicons?domain=brevo.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: null, freeTrial: false, tags: ['email-marketing', 'automation'] },

  // Sales & CRM
  { name: 'Salesforce', slug: 'salesforce', category: 'sales-crm', tagline: 'Customer relationship management', description: 'Highly customizable CRM covering sales, service, marketing and commerce, with a vast AppExchange ecosystem.', websiteUrl: 'https://www.salesforce.com', logoUrl: 'https://www.google.com/s2/favicons?domain=salesforce.com&sz=128', pricingModel: 'PAID', startingPrice: 25, freeTrial: true, tags: ['crm', 'automation'] },
  { name: 'HubSpot CRM', slug: 'hubspot', category: 'sales-crm', tagline: 'Sales and customer management', description: 'Free contact CRM that scales into sales pipelines, ticketing and reporting on one platform.', websiteUrl: 'https://www.hubspot.com', logoUrl: 'https://www.google.com/s2/favicons?domain=hubspot.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['crm', 'email-marketing', 'marketing'] },
  { name: 'Pipedrive', slug: 'pipedrive', category: 'sales-crm', tagline: 'Sales pipeline management', description: 'Deal-centric CRM with drag-and-drop pipelines, activity reminders, email sync and sales reporting.', websiteUrl: 'https://www.pipedrive.com', logoUrl: 'https://www.google.com/s2/favicons?domain=pipedrive.com&sz=128', pricingModel: 'PAID', startingPrice: 14, freeTrial: true, tags: ['crm', 'automation'] },
  { name: 'Zoho CRM', slug: 'zoho-crm', category: 'sales-crm', tagline: 'Customer and sales management', description: 'Customizable CRM with lead and contact management, workflow automation, Zia AI insights and omnichannel selling across email, phone, chat and social.', websiteUrl: 'https://www.zoho.com/crm/', logoUrl: 'https://www.google.com/s2/favicons?domain=zoho.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 14, freeTrial: true, tags: ['crm', 'automation'] },
  { name: 'Freshsales', slug: 'freshsales', category: 'sales-crm', tagline: 'Sales automation', description: 'AI-powered sales CRM with contact management, deal pipelines, built-in phone and email, and automation for growing sales teams.', websiteUrl: 'https://www.freshworks.com/crm/sales/', logoUrl: 'https://www.google.com/s2/favicons?domain=freshworks.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 15, freeTrial: true, tags: ['crm', 'automation'] },
  { name: 'Close', slug: 'close', category: 'sales-crm', tagline: 'Sales communication and CRM', description: 'Inside sales CRM with built-in power dialer, SMS and email automation, pipelines and reporting designed for fast-moving sales teams.', websiteUrl: 'https://www.close.com', logoUrl: 'https://www.google.com/s2/favicons?domain=close.com&sz=128', pricingModel: 'PAID', startingPrice: 49, freeTrial: true, tags: ['crm', 'email-marketing', 'automation'] },
  { name: 'Apollo.io', slug: 'apollo-io', category: 'sales-crm', tagline: 'Lead generation and sales prospecting', description: 'Prospecting platform combining a large verified contact database with sequences, dialer and deal tracking.', websiteUrl: 'https://www.apollo.io', logoUrl: 'https://www.google.com/s2/favicons?domain=apollo.io&sz=128', pricingModel: 'FREEMIUM', startingPrice: 49, freeTrial: true, tags: ['crm', 'email-marketing'] },

  // Productivity
  { name: 'Notion', slug: 'notion', category: 'productivity', tagline: 'Notes, documentation and workspace', description: 'Flexible block-based workspace for notes, databases, kanban boards and team wikis, with AI assistance.', websiteUrl: 'https://www.notion.so', logoUrl: 'https://www.google.com/s2/favicons?domain=notion.so&sz=128', pricingModel: 'FREEMIUM', startingPrice: 10, freeTrial: false, tags: ['collaboration', 'project-management', 'no-code'] },
  { name: 'Trello', slug: 'trello', category: 'productivity', tagline: 'Task and project management', description: 'Visual boards, lists and cards with checklists, due dates, power-ups and automation via Butler.', websiteUrl: 'https://trello.com', logoUrl: 'https://www.google.com/s2/favicons?domain=trello.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 5, freeTrial: true, tags: ['project-management', 'collaboration'] },
  { name: 'Asana', slug: 'asana', category: 'productivity', tagline: 'Team and project management', description: 'Task and project tracking with lists, boards, timelines, goals and workload views for cross-functional teams.', websiteUrl: 'https://asana.com', logoUrl: 'https://www.google.com/s2/favicons?domain=asana.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 10.99, freeTrial: true, tags: ['project-management', 'collaboration'] },
  { name: 'ClickUp', slug: 'clickup', category: 'productivity', tagline: 'Productivity and workflow management', description: 'Tasks, docs, goals, chat and whiteboards combined, with heavy customization and built-in automation.', websiteUrl: 'https://clickup.com', logoUrl: 'https://www.google.com/s2/favicons?domain=clickup.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 7, freeTrial: false, tags: ['project-management', 'automation'] },
  { name: 'Todoist', slug: 'todoist', category: 'productivity', tagline: 'Task and to-do management', description: 'Clean, fast to-do list manager with projects, labels, filters, deadlines and cross-device sync for personal and team productivity.', websiteUrl: 'https://www.todoist.com', logoUrl: 'https://www.google.com/s2/favicons?domain=todoist.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 5, freeTrial: false, tags: ['project-management', 'collaboration'] },
  { name: 'Monday.com', slug: 'monday-com', category: 'productivity', tagline: 'Work management', description: 'Visual work OS for planning projects, tracking progress and automating workflows across teams, with boards, dashboards and integrations.', websiteUrl: 'https://monday.com', logoUrl: 'https://www.google.com/s2/favicons?domain=monday.com&sz=128', pricingModel: 'PAID', startingPrice: 12, freeTrial: true, tags: ['project-management', 'automation', 'collaboration'] },
  { name: 'Evernote', slug: 'evernote', category: 'productivity', tagline: 'Note-taking and organisation', description: 'Capture notes, web pages, images and voice memos, then organize them with notebooks and tags and sync across every device.', websiteUrl: 'https://evernote.com', logoUrl: 'https://www.google.com/s2/favicons?domain=evernote.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 14.99, freeTrial: false, tags: ['writing', 'collaboration'] },

  // Communication
  { name: 'Slack', slug: 'slack', category: 'communication', tagline: 'Team messaging and collaboration', description: 'Team chat with channels, threads, huddles and a deep app directory, plus workflow automation.', websiteUrl: 'https://slack.com', logoUrl: 'https://www.google.com/s2/favicons?domain=slack.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 8.75, freeTrial: false, tags: ['collaboration', 'community'] },
  { name: 'Discord', slug: 'discord', category: 'communication', tagline: 'Communities and group communication', description: 'Voice, video and text chat for gaming communities, friend groups and workspaces, with servers, roles and a rich bot ecosystem.', websiteUrl: 'https://discord.com', logoUrl: 'https://www.google.com/s2/favicons?domain=discord.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 5, freeTrial: false, tags: ['community', 'collaboration'] },
  { name: 'Microsoft Teams', slug: 'microsoft-teams', category: 'communication', tagline: 'Business communication and meetings', description: 'Chat, video meetings and file collaboration tightly integrated with Office apps and enterprise identity.', websiteUrl: 'https://www.microsoft.com/microsoft-teams', logoUrl: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 4, freeTrial: true, tags: ['video', 'collaboration'] },
  { name: 'Zoom', slug: 'zoom', category: 'communication', tagline: 'Video conferencing', description: 'Video conferencing with breakout rooms, recording, webinars and phone, widely used for remote meetings.', websiteUrl: 'https://zoom.us', logoUrl: 'https://www.google.com/s2/favicons?domain=zoom.us&sz=128', pricingModel: 'FREEMIUM', startingPrice: 13.33, freeTrial: false, tags: ['video', 'collaboration'] },
  { name: 'Google Meet', slug: 'google-meet', category: 'communication', tagline: 'Online meetings', description: 'Video meetings for individuals and teams, from one-on-one calls to large streamed events, integrated with Google Calendar and Workspace.', websiteUrl: 'https://meet.google.com', logoUrl: 'https://www.google.com/s2/favicons?domain=meet.google.com&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['video', 'collaboration'] },
  { name: 'Loom', slug: 'loom', category: 'communication', tagline: 'Video messaging and screen recording', description: 'Record screen plus webcam and share instantly, cutting meetings with async video walkthroughs and comments.', websiteUrl: 'https://www.loom.com', logoUrl: 'https://www.google.com/s2/favicons?domain=loom.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 15, freeTrial: true, tags: ['video', 'collaboration'] },
  { name: 'Intercom Messenger', slug: 'intercom-messenger', category: 'communication', tagline: 'Customer messaging and engagement', description: 'The messenger users meet across websites and apps: live chat, help center, product tours and proactive engagement messages from one inbox.', websiteUrl: 'https://www.intercom.com', logoUrl: 'https://www.google.com/s2/favicons?domain=intercom.com&sz=128', pricingModel: 'PAID', startingPrice: 39, freeTrial: true, tags: ['live-chat', 'automation', 'community'] },

  // Analytics & Data
  { name: 'Google Analytics 4', slug: 'google-analytics', category: 'analytics-data', tagline: 'Website and application analytics', description: 'GA4 event-based analytics for traffic, conversions and audiences, integrated with Google Ads and BigQuery.', websiteUrl: 'https://analytics.google.com', logoUrl: 'https://www.google.com/s2/favicons?domain=analytics.google.com&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['analytics', 'marketing'] },
  { name: 'Mixpanel', slug: 'mixpanel', category: 'analytics-data', tagline: 'Product analytics', description: 'Event-based product analytics with funnels, cohorts, retention and A/B experiment reporting.', websiteUrl: 'https://mixpanel.com', logoUrl: 'https://www.google.com/s2/favicons?domain=mixpanel.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 20, freeTrial: false, tags: ['analytics', 'api'] },
  { name: 'Amplitude', slug: 'amplitude', category: 'analytics-data', tagline: 'User behaviour analytics', description: 'Behavioral analytics covering journeys, retention, experimentation and session replay for web and mobile products.', websiteUrl: 'https://amplitude.com', logoUrl: 'https://www.google.com/s2/favicons?domain=amplitude.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 49, freeTrial: true, tags: ['analytics'] },
  { name: 'Power BI', slug: 'power-bi', category: 'analytics-data', tagline: 'Business intelligence and reporting', description: 'Interactive business intelligence: connect, model and visualize data with reusable reports, dashboards and deep Excel integration.', websiteUrl: 'https://powerbi.microsoft.com', logoUrl: 'https://www.google.com/s2/favicons?domain=powerbi.microsoft.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 14, freeTrial: false, tags: ['analytics', 'api'] },
  { name: 'Tableau', slug: 'tableau', category: 'analytics-data', tagline: 'Data visualisation', description: 'Leading data visualization platform for interactive dashboards, analytics and self-service reporting, from personal files to enterprise deployments.', websiteUrl: 'https://www.tableau.com', logoUrl: 'https://www.google.com/s2/favicons?domain=tableau.com&sz=128', pricingModel: 'PAID', startingPrice: 75, freeTrial: true, tags: ['analytics', 'design'] },
  { name: 'Looker Studio', slug: 'looker-studio', category: 'analytics-data', tagline: 'Data reporting and dashboards', description: 'Google\'s free dashboard builder that turns data from Sheets, BigQuery, GA4 and hundreds of connectors into shareable reports.', websiteUrl: 'https://lookerstudio.google.com', logoUrl: 'https://www.google.com/s2/favicons?domain=lookerstudio.google.com&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['analytics', 'marketing'] },
  { name: 'Metabase', slug: 'metabase', category: 'analytics-data', tagline: 'Business intelligence and data exploration', description: 'Open-source business intelligence: ask questions of your data, build dashboards and share insights without writing SQL, self-hosted or cloud.', websiteUrl: 'https://www.metabase.com', logoUrl: 'https://www.google.com/s2/favicons?domain=metabase.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: null, freeTrial: false, tags: ['open-source', 'analytics', 'database'] },

  // Finance & Accounting
  { name: 'QuickBooks', slug: 'quickbooks', category: 'finance-accounting', tagline: 'Accounting and bookkeeping', description: 'Bookkeeping, invoicing, expense tracking, payroll add-ons and tax-ready reports for small businesses.', websiteUrl: 'https://quickbooks.intuit.com', logoUrl: 'https://www.google.com/s2/favicons?domain=intuit.com&sz=128', pricingModel: 'PAID', startingPrice: 35, freeTrial: true, tags: ['accounting', 'payments'] },
  { name: 'Xero', slug: 'xero', category: 'finance-accounting', tagline: 'Business accounting', description: 'Bank reconciliation, invoicing, bills and reporting with a large accountant and app marketplace.', websiteUrl: 'https://www.xero.com', logoUrl: 'https://www.google.com/s2/favicons?domain=xero.com&sz=128', pricingModel: 'PAID', startingPrice: 20, freeTrial: true, tags: ['accounting'] },
  { name: 'FreshBooks', slug: 'freshbooks', category: 'finance-accounting', tagline: 'Invoicing and accounting', description: 'Cloud invoicing and accounting for service businesses: estimates, recurring invoices, expense tracking and integrated payment gateways.', websiteUrl: 'https://www.freshbooks.com', logoUrl: 'https://www.google.com/s2/favicons?domain=freshbooks.com&sz=128', pricingModel: 'PAID', startingPrice: 19, freeTrial: true, tags: ['accounting', 'payments'] },
  { name: 'Wave', slug: 'wave', category: 'finance-accounting', tagline: 'Accounting and invoicing', description: 'Free accounting and invoicing for small businesses, with optional payroll and payments add-ons — priced by what you earn, not per seat.', websiteUrl: 'https://www.wave.com', logoUrl: 'https://www.google.com/s2/favicons?domain=wave.com&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['accounting', 'payments'] },
  { name: 'Zoho Books', slug: 'zoho-books', category: 'finance-accounting', tagline: 'Financial management', description: 'Automated double-entry accounting for small businesses: invoices, bills, bank reconciliation, GST/VAT and tight Zoho suite integration.', websiteUrl: 'https://www.zoho.com/books/', logoUrl: 'https://www.google.com/s2/favicons?domain=zoho.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 15, freeTrial: true, tags: ['accounting', 'automation'] },
  { name: 'Stripe', slug: 'stripe', category: 'finance-accounting', tagline: 'Online payments and payment processing', description: 'Developer-first payment processing with subscriptions, invoicing, fraud protection and global payout rails; usage-based fees.', websiteUrl: 'https://stripe.com', logoUrl: 'https://www.google.com/s2/favicons?domain=stripe.com&sz=128', pricingModel: 'PAID', startingPrice: null, freeTrial: false, tags: ['payments', 'api'] },
  { name: 'Ramp', slug: 'ramp', category: 'finance-accounting', tagline: 'Corporate cards and expense management', description: 'Corporate cards, bill pay and expense management that automates controls and accounting, funded by interchange rather than fees.', websiteUrl: 'https://ramp.com', logoUrl: 'https://www.google.com/s2/favicons?domain=ramp.com&sz=128', pricingModel: 'FREE', startingPrice: null, freeTrial: false, tags: ['payments', 'analytics'] },

  // Customer Support
  { name: 'Zendesk', slug: 'zendesk', category: 'customer-support', tagline: 'Customer support and ticketing', description: 'Omnichannel ticketing with knowledge base, SLAs, automations and a large support-app marketplace.', websiteUrl: 'https://www.zendesk.com', logoUrl: 'https://www.google.com/s2/favicons?domain=zendesk.com&sz=128', pricingModel: 'PAID', startingPrice: 55, freeTrial: true, tags: ['help-desk', 'live-chat'] },
  { name: 'Intercom', slug: 'intercom', category: 'customer-support', tagline: 'Customer messaging and support', description: 'Messenger, help desk and Fin AI agent for conversational support, onboarding tours and outbound messages.', websiteUrl: 'https://www.intercom.com', logoUrl: 'https://www.google.com/s2/favicons?domain=intercom.com&sz=128', pricingModel: 'PAID', startingPrice: 39, freeTrial: true, tags: ['live-chat', 'help-desk', 'automation'] },
  { name: 'Freshdesk', slug: 'freshdesk', category: 'customer-support', tagline: 'Helpdesk and ticket management', description: 'Ticketing across email, chat and phone with automation, self-service portal and Freddy AI assistance.', websiteUrl: 'https://www.freshworks.com/freshdesk/', logoUrl: 'https://www.google.com/s2/favicons?domain=freshworks.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 15, freeTrial: true, tags: ['help-desk', 'live-chat'] },
  { name: 'Help Scout', slug: 'help-scout', category: 'customer-support', tagline: 'Customer service and shared inbox', description: 'Human-friendly help desk with shared inbox, knowledge base (Docs) and live chat, built for small support teams.', websiteUrl: 'https://www.helpscout.com', logoUrl: 'https://www.google.com/s2/favicons?domain=helpscout.com&sz=128', pricingModel: 'PAID', startingPrice: 22, freeTrial: true, tags: ['help-desk', 'live-chat'] },
  { name: 'Gorgias', slug: 'gorgias', category: 'customer-support', tagline: 'E-commerce customer support', description: 'E-commerce help desk for Shopify and friends: tickets, chat and email integrated with store orders, plus an AI agent that resolves common questions.', websiteUrl: 'https://www.gorgias.com', logoUrl: 'https://www.google.com/s2/favicons?domain=gorgias.com&sz=128', pricingModel: 'PAID', startingPrice: 10, freeTrial: true, tags: ['help-desk', 'live-chat', 'automation'] },
  { name: 'Tidio', slug: 'tidio', category: 'customer-support', tagline: 'Live chat and AI customer support', description: 'Website live chat with shared inbox, chatbots and the Lyro AI agent to answer customer questions automatically.', websiteUrl: 'https://www.tidio.com', logoUrl: 'https://www.google.com/s2/favicons?domain=tidio.com&sz=128', pricingModel: 'FREEMIUM', startingPrice: 29, freeTrial: true, tags: ['live-chat', 'automation'] },
  { name: 'Crisp', slug: 'crisp', category: 'customer-support', tagline: 'Customer messaging and live chat', description: 'Customer messaging combining live chat, shared inbox, chatbot and knowledge base at startup-friendly pricing.', websiteUrl: 'https://crisp.chat', logoUrl: 'https://www.google.com/s2/favicons?domain=crisp.chat&sz=128', pricingModel: 'FREEMIUM', startingPrice: 25, freeTrial: true, tags: ['live-chat', 'help-desk'] },
];

// ---------------------------------------------------------------------------
// Seed runner
// ---------------------------------------------------------------------------
async function main() {
  console.log(`[seed] Seeding ${categories.length} categories, ${tags.length} tags, ${tools.length} tools…`);

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, icon: c.icon, imageUrl: c.imageUrl, sortOrder: c.sortOrder },
      create: c,
    });
  }
  console.log(`[seed] Categories OK (${categories.length})`);

  for (const t of tags) {
    await prisma.tag.upsert({
      where: { slug: t.slug },
      update: { name: t.name },
      create: t,
    });
  }
  console.log(`[seed] Tags OK (${tags.length})`);

  for (const tool of tools) {
    const { category, tags: tagSlugs, ...fields } = tool;
    await prisma.tool.upsert({
      where: { slug: tool.slug },
      // Content refresh on re-run; moderation state (status/approvedAt) is left alone.
      update: {
        ...fields,
        category: { connect: { slug: category } },
        tags: { set: tagSlugs.map((slug) => ({ slug })) },
      },
      create: {
        ...fields,
        status: 'APPROVED',
        approvedAt: new Date(),
        category: { connect: { slug: category } },
        tags: { connect: tagSlugs.map((slug) => ({ slug })) },
      },
    });
  }
  console.log(`[seed] Tools OK (${tools.length})`);

  const [categoryCount, tagCount, toolCount] = await Promise.all([
    prisma.category.count(),
    prisma.tag.count(),
    prisma.tool.count({ where: { status: 'APPROVED' } }),
  ]);
  console.log(`[seed] Done — categories: ${categoryCount}, tags: ${tagCount}, approved tools: ${toolCount}`);
}

main()
  .catch((err) => {
    console.error('[seed] FAILED:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });