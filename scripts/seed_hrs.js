const path = require('path');
module.paths.unshift(path.resolve(__dirname, '../server/node_modules'));
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const mongoose = require('mongoose');

const HR_PROFILES = [
  {
    name: 'Aarav Mehta (HR1)',
    email: 'hr1@gmail.com',
    company: 'NexaStack Systems',
    jobs: [
      {
        title: 'Full-Stack JavaScript Developer',
        location: 'Bangalore, India',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹12-20 LPA',
        requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript'],
        preferredSkills: ['TypeScript', 'Docker', 'Redis', 'Tailwind CSS'],
        description: 'NexaStack Systems is hiring a Full-Stack JavaScript Developer to build responsive web applications and scalable REST APIs using React, Node.js, and MongoDB.',
        responsibilities: 'Develop frontend features with React\nBuild RESTful backend services in Express\nOptimize MongoDB queries and schemas\nParticipate in code reviews',
        qualifications: "Bachelor's degree in Computer Science or equivalent\n2+ years of MERN stack experience",
      },
      {
        title: 'Senior Node.js Backend Engineer',
        location: 'Remote',
        employmentType: 'Full-time',
        experience: '4-6 years',
        salaryRange: '₹20-32 LPA',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST'],
        preferredSkills: ['Microservices', 'Kafka', 'Docker', 'AWS'],
        description: 'Design and scale high-throughput backend APIs and distributed services powering our core SaaS platform at NexaStack Systems.',
        responsibilities: 'Architect resilient Node.js microservices\nEnsure API security, rate limiting, and low latency\nMentor junior backend engineers',
        qualifications: '4+ years production Node.js experience\nStrong database design and indexing expertise',
      },
      {
        title: 'React Frontend Engineer',
        location: 'Pune, India',
        employmentType: 'Full-time',
        experience: '1-3 years',
        salaryRange: '₹8-14 LPA',
        requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind'],
        preferredSkills: ['TypeScript', 'Vite', 'Redux', 'GraphQL'],
        description: 'Build clean, accessible, high-performance user interfaces in React and Tailwind CSS for NexaStack enterprise dashboards.',
        responsibilities: 'Implement reusable React components\nIntegrate REST APIs cleanly\nOptimize rendering and bundle size',
        qualifications: '1+ years React experience\nStrong JavaScript ES6+ fundamentals',
      },
      {
        title: 'API & Microservices Architect',
        location: 'Hyderabad, India',
        employmentType: 'Full-time',
        experience: '5-8 years',
        salaryRange: '₹28-40 LPA',
        requiredSkills: ['Node.js', 'Microservices', 'REST', 'Docker', 'Kubernetes'],
        preferredSkills: ['GraphQL', 'gRPC', 'AWS', 'Terraform'],
        description: 'Lead API architecture and service-to-service communication standards across multiple engineering squads at NexaStack Systems.',
        responsibilities: 'Define API contracts and authentication patterns\nLead system architecture reviews\nDrive scalability and observability',
        qualifications: '5+ years in distributed backend architecture\nDeep understanding of JWT, OAuth2, and gateway patterns',
      },
      {
        title: 'Junior MERN Stack Developer',
        location: 'Noida, India',
        employmentType: 'Full-time',
        experience: '0-2 years',
        salaryRange: '₹5-9 LPA',
        requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
        preferredSkills: ['Express', 'HTML', 'CSS', 'Postman'],
        description: 'Great opportunity for early-career engineers to build real full-stack web features alongside senior mentors at NexaStack Systems.',
        responsibilities: 'Build UI pages and API endpoints\nWrite unit and integration tests\nCollaborate in agile sprints',
        qualifications: 'CS degree or strong project portfolio\nSolid grasp of JavaScript, React, and MongoDB',
      },
    ],
  },
  {
    name: 'Priya Nair (HR2)',
    email: 'hr2@gmail.com',
    company: 'QuantMind AI',
    jobs: [
      {
        title: 'Machine Learning Engineer',
        location: 'Bangalore, India',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹18-28 LPA',
        requiredSkills: ['Python', 'Machine Learning', 'scikit-learn', 'PyTorch', 'SQL'],
        preferredSkills: ['TensorFlow', 'Docker', 'FastAPI', 'MLflow'],
        description: 'Join QuantMind AI to train, evaluate, and serve predictive ML models in production pipelines with real-time monitoring.',
        responsibilities: 'Develop feature engineering and training pipelines\nServe models via FastAPI microservices\nTrack model drift and accuracy',
        qualifications: "Bachelor's or Master's in CS/Data Science\n2+ years building production ML systems",
      },
      {
        title: 'NLP & LLM Engineer',
        location: 'Remote',
        employmentType: 'Full-time',
        experience: '2-5 years',
        salaryRange: '₹22-35 LPA',
        requiredSkills: ['Python', 'NLP', 'LangChain', 'ChromaDB', 'FastAPI'],
        preferredSkills: ['PyTorch', 'Transformers', 'Vector Databases', 'Docker'],
        description: 'Build production Retrieval-Augmented Generation (RAG) workflows, semantic search engines, and document intelligence systems at QuantMind AI.',
        responsibilities: 'Design chunking, embedding, and vector retrieval pipelines\nEvaluate LLM faithfulness and reduce hallucinations\nOptimize latency and token costs',
        qualifications: 'Hands-on experience with embeddings, ChromaDB/FAISS, and LLM APIs\nStrong Python engineering skills',
      },
      {
        title: 'Data Scientist',
        location: 'Mumbai, India',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹15-24 LPA',
        requiredSkills: ['Python', 'Pandas', 'NumPy', 'SQL', 'Machine Learning'],
        preferredSkills: ['scikit-learn', 'Tableau', 'A/B Testing', 'R'],
        description: 'Analyze large customer datasets, design experiments, and deliver statistical models that drive business decisions at QuantMind AI.',
        responsibilities: 'Perform exploratory data analysis\nBuild forecasting and churn models\nPresent findings to product leaders',
        qualifications: 'Strong statistics and SQL background\n2+ years Python data science experience',
      },
      {
        title: 'Computer Vision Engineer',
        location: 'Hyderabad, India',
        employmentType: 'Full-time',
        experience: '3-5 years',
        salaryRange: '₹20-30 LPA',
        requiredSkills: ['Python', 'Computer Vision', 'PyTorch', 'Deep Learning', 'NumPy'],
        preferredSkills: ['OpenCV', 'ONNX', 'Docker', 'AWS'],
        description: 'Develop object detection, OCR, and document layout understanding pipelines for enterprise automation at QuantMind AI.',
        responsibilities: 'Train and fine-tune vision models\nOptimize inference pipelines for GPU/CPU\nCollaborate with data annotation teams',
        qualifications: '3+ years Computer Vision experience\nStrong PyTorch and image processing skills',
      },
      {
        title: 'Data Analyst',
        location: 'Chennai, India',
        employmentType: 'Full-time',
        experience: '1-3 years',
        salaryRange: '₹7-12 LPA',
        requiredSkills: ['SQL', 'Python', 'Excel', 'Power BI', 'Tableau'],
        preferredSkills: ['Pandas', 'PostgreSQL', 'ETL'],
        description: 'Turn operational and product metrics into actionable dashboards and weekly executive insights at QuantMind AI.',
        responsibilities: 'Write complex SQL queries\nBuild automated BI dashboards\nPartner with business teams on KPI tracking',
        qualifications: '1+ years analytics experience\nProficiency in SQL and BI visualization tools',
      },
    ],
  },
  {
    name: 'Rohan Kapoor (HR3)',
    email: 'hr3@gmail.com',
    company: 'CloudScale Labs',
    jobs: [
      {
        title: 'DevOps Engineer',
        location: 'Pune, India',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹14-22 LPA',
        requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux'],
        preferredSkills: ['Terraform', 'GitHub Actions', 'Python', 'Bash'],
        description: 'Automate build, test, and deployment pipelines while maintaining reliable cloud infrastructure for CloudScale Labs.',
        responsibilities: 'Maintain CI/CD pipelines\nManage EKS clusters and containerized apps\nAutomate infrastructure provisioning with Terraform',
        qualifications: '2+ years DevOps experience\nStrong Linux, Docker, and AWS skills',
      },
      {
        title: 'Site Reliability Engineer (SRE)',
        location: 'Bangalore, India',
        employmentType: 'Full-time',
        experience: '3-6 years',
        salaryRange: '₹20-32 LPA',
        requiredSkills: ['Kubernetes', 'Linux', 'AWS', 'Terraform', 'CI/CD'],
        preferredSkills: ['Prometheus', 'Grafana', 'Go', 'Python'],
        description: 'Own uptime, observability, incident response, and SLOs across distributed cloud services at CloudScale Labs.',
        responsibilities: 'Build monitoring and alerting dashboards\nAutomate incident remediation\nConduct blameless postmortems',
        qualifications: '3+ years SRE/production operations experience\nDeep Linux networking and Kubernetes debugging skills',
      },
      {
        title: 'Cloud Infrastructure Architect (AWS)',
        location: 'Remote',
        employmentType: 'Full-time',
        experience: '5-8 years',
        salaryRange: '₹28-42 LPA',
        requiredSkills: ['AWS', 'Terraform', 'Kubernetes', 'Docker', 'Linux'],
        preferredSkills: ['Azure', 'GCP', 'Ansible', 'Python'],
        description: 'Architect multi-region, cost-optimized, and secure AWS cloud topologies for enterprise clients at CloudScale Labs.',
        responsibilities: 'Design VPC, IAM, and multi-account AWS setups\nStandardize Infrastructure-as-Code modules\nLead cloud cost optimization',
        qualifications: '5+ years AWS cloud architecture experience\nAWS Solutions Architect certification is a plus',
      },
      {
        title: 'Kubernetes Platform Engineer',
        location: 'Gurgaon, India',
        employmentType: 'Full-time',
        experience: '3-5 years',
        salaryRange: '₹18-28 LPA',
        requiredSkills: ['Kubernetes', 'Docker', 'Linux', 'Terraform', 'CI/CD'],
        preferredSkills: ['Helm', 'ArgoCD', 'Go', 'AWS'],
        description: 'Build internal developer platforms on Kubernetes enabling engineering teams to deploy safely and rapidly.',
        responsibilities: 'Manage multi-tenant Kubernetes clusters\nMaintain Helm charts and GitOps workflows\nHarden cluster security',
        qualifications: '3+ years hands-on Kubernetes administration\nCKA/CKAD preferred',
      },
      {
        title: 'Application Security Engineer',
        location: 'Bangalore, India',
        employmentType: 'Full-time',
        experience: '2-5 years',
        salaryRange: '₹16-26 LPA',
        requiredSkills: ['Linux', 'REST', 'Docker', 'Python', 'CI/CD'],
        preferredSkills: ['OWASP', 'AWS', 'Node.js', 'Kubernetes'],
        description: 'Embed automated security scanning, threat modeling, and vulnerability remediation into the SDLC at CloudScale Labs.',
        responsibilities: 'Conduct threat models and code audits\nIntegrate SAST/DAST tools in CI/CD\nGuide developers on secure coding',
        qualifications: '2+ years AppSec experience\nStrong understanding of OWASP Top 10 and JWT/OAuth security',
      },
    ],
  },
  {
    name: 'Sneha Verma (HR4)',
    email: 'hr4@gmail.com',
    company: 'AppCraft Digital',
    jobs: [
      {
        title: 'React Native Mobile Developer',
        location: 'Mumbai, India',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹12-20 LPA',
        requiredSkills: ['React', 'JavaScript', 'TypeScript', 'REST', 'Git'],
        preferredSkills: ['React Native', 'Redux', 'Android', 'iOS'],
        description: 'Build smooth cross-platform iOS and Android apps with React Native and TypeScript for consumer products at AppCraft Digital.',
        responsibilities: 'Develop cross-platform mobile screens\nIntegrate native modules and push notifications\nOptimize app startup and frame rates',
        qualifications: '2+ years React Native or React + Mobile experience\nPublished apps on Play Store / App Store preferred',
      },
      {
        title: 'Android Developer (Kotlin)',
        location: 'Pune, India',
        employmentType: 'Full-time',
        experience: '2-5 years',
        salaryRange: '₹13-22 LPA',
        requiredSkills: ['Kotlin', 'Java', 'REST', 'SQLite', 'Git'],
        preferredSkills: ['Jetpack Compose', 'Coroutines', 'Firebase'],
        description: 'Craft high-quality native Android applications using Kotlin, Jetpack Compose, and clean MVVM architecture at AppCraft Digital.',
        responsibilities: 'Build features using Kotlin and Jetpack Compose\nImplement offline caching and background sync\nWrite automated UI and unit tests',
        qualifications: '2+ years native Android development\nStrong Kotlin and Android SDK expertise',
      },
      {
        title: 'QA Automation Engineer',
        location: 'Noida, India',
        employmentType: 'Full-time',
        experience: '1-4 years',
        salaryRange: '₹8-15 LPA',
        requiredSkills: ['JavaScript', 'Python', 'REST', 'CI/CD', 'Git'],
        preferredSkills: ['Playwright', 'Cypress', 'Selenium', 'Postman'],
        description: 'Design end-to-end automated web and API test suites integrated into CI/CD pipelines at AppCraft Digital.',
        responsibilities: 'Write E2E UI and API regression tests\nMaintain test infrastructure in CI/CD\nCollaborate with developers to triage bugs',
        qualifications: '1+ years QA automation experience\nExperience with Playwright, Cypress, or Selenium',
      },
      {
        title: 'UI/UX Product Designer',
        location: 'Remote',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹10-18 LPA',
        requiredSkills: ['Figma', 'HTML', 'CSS', 'Tailwind', 'Git'],
        preferredSkills: ['Design Systems', 'Prototyping', 'User Research'],
        description: 'Shape intuitive SaaS and mobile workflows from user research through high-fidelity Figma prototypes at AppCraft Digital.',
        responsibilities: 'Design wireframes and interactive Figma prototypes\nMaintain a consistent component design system\nPartner closely with frontend engineers',
        qualifications: '2+ years UI/UX product design experience\nStrong portfolio demonstrating B2B or SaaS design',
      },
      {
        title: 'Technical Product Manager',
        location: 'Bangalore, India',
        employmentType: 'Full-time',
        experience: '3-6 years',
        salaryRange: '₹20-32 LPA',
        requiredSkills: ['SQL', 'REST', 'JavaScript', 'Python', 'Git'],
        preferredSkills: ['Agile', 'Analytics', 'Figma', 'AI/ML'],
        description: 'Own the product roadmap for AppCraft Digital AI workflow tools, translating customer needs into crisp engineering specs.',
        responsibilities: 'Define PRDs and prioritize backlogs\nAnalyze funnel and retention metrics via SQL\nCoordinate releases across design and engineering',
        qualifications: '3+ years technical PM experience\nEngineering background or strong API/data fluency',
      },
    ],
  },
  {
    name: 'Vikram Singh (HR5)',
    email: 'hr5@gmail.com',
    company: 'FinEdge Tech',
    jobs: [
      {
        title: 'Java Spring Boot Developer',
        location: 'Chennai, India',
        employmentType: 'Full-time',
        experience: '2-5 years',
        salaryRange: '₹14-24 LPA',
        requiredSkills: ['Java', 'Spring', 'PostgreSQL', 'REST', 'Docker'],
        preferredSkills: ['Microservices', 'Redis', 'Kafka', 'Kubernetes'],
        description: 'Build secure, audit-ready fintech payment and ledger microservices using Java and Spring Boot at FinEdge Tech.',
        responsibilities: 'Develop transactional Spring Boot services\nWrite clean SQL migrations and indexes\nEnsure high test coverage and security compliance',
        qualifications: '2+ years Java & Spring Boot experience\nSolid understanding of relational databases and ACID transactions',
      },
      {
        title: 'Python FastAPI Developer',
        location: 'Bangalore, India',
        employmentType: 'Full-time',
        experience: '2-4 years',
        salaryRange: '₹14-22 LPA',
        requiredSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'REST'],
        preferredSkills: ['Redis', 'MongoDB', 'Celery', 'AWS'],
        description: 'Build async high-performance backend services and financial data APIs using Python and FastAPI at FinEdge Tech.',
        responsibilities: 'Design Pydantic-validated FastAPI endpoints\nOptimize async database access\nWrite pytest integration suites',
        qualifications: '2+ years Python backend development\nExperience with FastAPI, Pydantic, and SQL/NoSQL stores',
      },
      {
        title: 'Senior Data Engineer',
        location: 'Hyderabad, India',
        employmentType: 'Full-time',
        experience: '3-6 years',
        salaryRange: '₹20-32 LPA',
        requiredSkills: ['Python', 'SQL', 'Spark', 'PostgreSQL', 'AWS'],
        preferredSkills: ['Airflow', 'Kafka', 'Snowflake', 'Docker'],
        description: 'Architect reliable batch and streaming ETL pipelines powering real-time risk analytics at FinEdge Tech.',
        responsibilities: 'Build scalable Spark/Python ETL jobs\nMaintain data warehouse modeling and quality checks\nOptimize query performance and cost',
        qualifications: '3+ years Data Engineering experience\nStrong SQL, Python, and Spark proficiency',
      },
      {
        title: 'Database Administrator (PostgreSQL & MongoDB)',
        location: 'Mumbai, India',
        employmentType: 'Full-time',
        experience: '3-5 years',
        salaryRange: '₹15-24 LPA',
        requiredSkills: ['PostgreSQL', 'MongoDB', 'SQL', 'Linux', 'AWS'],
        preferredSkills: ['Redis', 'Bash', 'Terraform', 'Monitoring'],
        description: 'Manage high-availability PostgreSQL and MongoDB clusters, replication, backups, and query tuning at FinEdge Tech.',
        responsibilities: 'Tune slow queries and indexing strategies\nManage backup, restore, and failover drills\nEnsure database security and encryption',
        qualifications: '3+ years DBA experience with PostgreSQL and/or MongoDB\nStrong Linux troubleshooting skills',
      },
      {
        title: 'Software Engineering Intern',
        location: 'Remote',
        employmentType: 'Internship',
        experience: '0-1 years',
        salaryRange: '₹25k-40k / month',
        requiredSkills: ['Python', 'JavaScript', 'Git', 'SQL', 'REST'],
        preferredSkills: ['React', 'Node.js', 'FastAPI', 'Docker'],
        description: '6-month paid internship at FinEdge Tech working directly on backend APIs, frontend dashboards, and internal AI tooling.',
        responsibilities: 'Implement well-tested features with mentor guidance\nParticipate in daily standups and code reviews\nDocument APIs and workflows',
        qualifications: 'Pursuing or recently completed B.Tech/MCA/B.Sc in CS\nStrong problem-solving and coding fundamentals',
      },
    ],
  },
];

async function seedHRs() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiresense_ai');
  console.log('Connected to MongoDB');

  const User = require('../server/src/models/User');
  const Job = require('../server/src/models/Job');

  let usersCreated = 0;
  let jobsCreated = 0;

  for (const profile of HR_PROFILES) {
    let hr = await User.findOne({ email: profile.email });
    if (!hr) {
      hr = await User.create({
        name: profile.name,
        email: profile.email,
        password: profile.email, // Same email as password
        role: 'hr',
      });
      usersCreated++;
      console.log(`Created HR: ${profile.email}`);
    } else {
      // Ensure role is hr and password matches email
      hr.role = 'hr';
      hr.password = profile.email;
      await hr.save();
      console.log(`Updated existing HR: ${profile.email}`);
    }

    for (let i = 0; i < profile.jobs.length; i++) {
      const jobData = profile.jobs[i];
      const existingJob = await Job.findOne({
        createdBy: hr._id,
        title: jobData.title,
        company: profile.company,
      });

      if (!existingJob) {
        await Job.create({
          ...jobData,
          company: profile.company,
          deadline: new Date(Date.now() + (20 + i * 5) * 24 * 60 * 60 * 1000),
          isActive: true,
          createdBy: hr._id,
        });
        jobsCreated++;
      }
    }
  }

  const totalHRs = await User.countDocuments({ role: 'hr' });
  const totalJobs = await Job.countDocuments({});
  console.log(`\nDone! Created ${usersCreated} new HR accounts and ${jobsCreated} new jobs.`);
  console.log(`Total HR users in DB: ${totalHRs} | Total Jobs in DB: ${totalJobs}`);
  await mongoose.disconnect();
  process.exit(0);
}

seedHRs().catch((err) => {
  console.error('Seed HR failed:', err);
  process.exit(1);
});
