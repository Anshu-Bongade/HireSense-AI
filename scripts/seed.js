const path = require('path');
module.paths.unshift(path.resolve(__dirname, '../server/node_modules'));
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const mongoose = require('mongoose');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiresense_ai');
  console.log('Connected to MongoDB');

  // Load models
  const User = require('../server/src/models/User');
  const Job = require('../server/src/models/Job');

  await User.deleteMany({});
  await Job.deleteMany({});

  // Create HR user
  const hr = await User.create({
    name: 'Sarah Johnson',
    email: 'hr@hiresense.ai',
    password: 'Demo@1234',
    role: 'hr',
  });

  // Create Candidate user
  await User.create({
    name: 'Alex Kumar',
    email: 'candidate@hiresense.ai',
    password: 'Demo@1234',
    role: 'candidate',
  });

  const jobs = [
    {
      title: 'Senior Full-Stack Developer',
      company: 'TechNova Solutions',
      location: 'Bangalore, India',
      employmentType: 'Full-time',
      experience: '3-5 years',
      salaryRange: '₹15-25 LPA',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'REST APIs'],
      preferredSkills: ['TypeScript', 'Docker', 'AWS', 'GraphQL'],
      description: 'We are looking for a Senior Full-Stack Developer to join our growing engineering team. You will be responsible for designing and implementing scalable web applications, collaborating with cross-functional teams, and mentoring junior developers.',
      responsibilities: 'Design and develop full-stack web applications\nCollaborate with product and design teams\nWrite clean, maintainable code with comprehensive tests\nMentor junior team members\nParticipate in code reviews',
      qualifications: "Bachelor's degree in Computer Science or equivalent\n3-5 years of full-stack development experience\nStrong JavaScript fundamentals\nExperience with cloud platforms",
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: hr._id,
    },
    {
      title: 'Machine Learning Engineer',
      company: 'DataSync AI',
      location: 'Hyderabad, India',
      employmentType: 'Full-time',
      experience: '2-4 years',
      salaryRange: '₹18-30 LPA',
      requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'PyTorch', 'scikit-learn'],
      preferredSkills: ['MLflow', 'Kubernetes', 'SQL', 'NLP'],
      description: 'Join our AI team to build and deploy machine learning models at scale. You will work on cutting-edge NLP, computer vision, and recommendation system projects that impact millions of users.',
      responsibilities: 'Design and train ML models\nDeploy models to production\nMonitor model performance\nCollaborate with data engineers\nResearch new ML techniques',
      qualifications: "Master's or Bachelor's in CS, Mathematics, or Statistics\n2+ years of ML engineering experience\nStrong Python skills\nExperience with model deployment",
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: hr._id,
    },
    {
      title: 'DevOps Engineer',
      company: 'CloudPeak Technologies',
      location: 'Pune, India',
      employmentType: 'Full-time',
      experience: '2-5 years',
      salaryRange: '₹12-22 LPA',
      requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux'],
      preferredSkills: ['Terraform', 'Ansible', 'Python', 'Prometheus', 'Grafana'],
      description: 'We need a skilled DevOps Engineer to maintain and improve our cloud infrastructure. You will work on automating deployments, optimizing performance, and ensuring system reliability across our distributed systems.',
      responsibilities: 'Manage and scale cloud infrastructure\nImplement CI/CD pipelines\nMonitor system health and performance\nAutomate operational processes\nCollaborate with development teams on deployments',
      qualifications: "Bachelor's degree in CS or related field\n2+ years DevOps experience\nStrong knowledge of AWS or GCP\nExperience with container orchestration",
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: hr._id,
    },
    {
      title: 'Frontend Developer (React)',
      company: 'PixelCraft Studios',
      location: 'Mumbai, India',
      employmentType: 'Full-time',
      experience: '1-3 years',
      salaryRange: '₹8-15 LPA',
      requiredSkills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'REST APIs'],
      preferredSkills: ['TypeScript', 'Redux', 'Next.js', 'Figma', 'Tailwind CSS'],
      description: 'PixelCraft Studios is seeking a creative Frontend Developer to build beautiful, responsive web applications. You will work closely with our design team to bring pixel-perfect UI to life.',
      responsibilities: 'Build responsive UI components\nOptimize web performance\nCollaborate with designers\nIntegrate REST APIs\nWrite unit and integration tests',
      qualifications: "Bachelor's degree in CS or equivalent\n1+ years React development experience\nStrong HTML/CSS skills\nPortfolio of web projects",
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: hr._id,
    },
    {
      title: 'Data Scientist',
      company: 'InsightFlow Analytics',
      location: 'Chennai, India',
      employmentType: 'Full-time',
      experience: '2-4 years',
      salaryRange: '₹14-24 LPA',
      requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Data Analysis', 'Statistics'],
      preferredSkills: ['R', 'Tableau', 'Spark', 'Deep Learning', 'A/B Testing'],
      description: 'Join InsightFlow Analytics as a Data Scientist and help drive data-driven decision making. You will analyze large datasets, build predictive models, and present insights to business stakeholders.',
      responsibilities: 'Analyze complex datasets\nBuild predictive models\nCreate data visualizations\nPresent findings to stakeholders\nCollaborate with engineering on ML pipelines',
      qualifications: "Master's or Bachelor's in Statistics, Mathematics, or CS\n2+ years data science experience\nStrong SQL and Python skills\nExperience with ML libraries",
      deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: hr._id,
    },
  ];

  await Job.insertMany(jobs);
  console.log('Seed data created successfully!');
  console.log('\nDemo accounts:');
  console.log('HR:        hr@hiresense.ai / Demo@1234');
  console.log('Candidate: candidate@hiresense.ai / Demo@1234');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
