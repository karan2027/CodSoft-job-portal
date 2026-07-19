import mongoose from 'mongoose';

// High-fidelity Mock Data matching structural expectations
const mockCompany = {
  _id: '60c72b2f9b1d8b23c4a2a101',
  name: 'AeroTech Systems',
  logoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=150&auto=format&fit=crop&q=60',
  headquarters: 'San Francisco, CA',
  industry: 'Cloud Infrastructure',
  websiteUrl: 'https://aerotech.example.com',
  description: 'Building the next generation of serverless cloud orchestration tools and edge networks.',
};

const mockSkills = [
  { _id: '1', name: 'React' },
  { _id: '2', name: 'NodeJS' },
  { _id: '3', name: 'MongoDB' },
  { _id: '4', name: 'TypeScript' },
  { _id: '5', name: 'CSS Grid' },
];

const mockJobs = [
  {
    _id: '60c72b2f9b1d8b23c4a2a201',
    title: 'Senior Frontend Architect',
    company: mockCompany,
    location: 'Remote (US/Canada)',
    jobType: 'full-time',
    workMode: 'remote',
    salaryRange: { minSalary: 120000, maxSalary: 160000, currency: 'USD' },
    skillsRequired: [mockSkills[0], mockSkills[3], mockSkills[4]],
    description: 'We are seeking an expert frontend architect to drive the migration of our admin panels to React 19 and Vite. You will be responsible for creating robust layouts, optimizing component load metrics, and implementing premium styling tokens.',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
  },
  {
    _id: '60c72b2f9b1d8b23c4a2a202',
    title: 'Senior Backend Engineer (Node/Express)',
    company: mockCompany,
    location: 'Austin, TX',
    jobType: 'full-time',
    workMode: 'hybrid',
    salaryRange: { minSalary: 130000, maxSalary: 170000, currency: 'USD' },
    skillsRequired: [mockSkills[1], mockSkills[2]],
    description: 'Looking for a backend specialist to optimize API latency and database indexes. You will maintain our refresh token rotation routines, security middlewares, and socket streams.',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
  },
  {
    _id: '60c72b2f9b1d8b23c4a2a203',
    title: 'Full-Stack Developer (MERN)',
    company: mockCompany,
    location: 'New York, NY',
    jobType: 'contract',
    workMode: 'onsite',
    salaryRange: { minSalary: 90000, maxSalary: 110000, currency: 'USD' },
    skillsRequired: [mockSkills[0], mockSkills[1], mockSkills[2]],
    description: 'Onsite contract role building job-board tracking wizards and dashboards interfaces. Candidates should have deep knowledge of Mongoose and Vite builds.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
  },
];

const mockSeekerUser = {
  _id: '60c72b2f9b1d8b23c4a2a001',
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'candidate@example.com',
  role: 'seeker',
  status: 'active',
  avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60',
  isVerified: true,
  seekerProfile: {
    title: 'Software Engineer',
    bio: 'Experienced full stack web developer passionate about React and microservice architectures.',
    resumeUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
  },
};

const mockEmployerUser = {
  _id: '60c72b2f9b1d8b23c4a2a002',
  firstName: 'Marcus',
  lastName: 'Vance',
  email: 'employer@example.com',
  role: 'employer',
  status: 'active',
  avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=60',
  isVerified: true,
};

const mockAdminUser = {
  _id: '60c72b2f9b1d8b23c4a2a003',
  firstName: 'Admin',
  lastName: 'Root',
  email: 'admin@example.com',
  role: 'admin',
  status: 'active',
  avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=60',
  isVerified: true,
};

const mockApplications = [
  {
    _id: '60c72b2f9b1d8b23c4a2a301',
    job: mockJobs[0],
    candidate: mockSeekerUser,
    coverLetter: 'I am highly interested in helping migrate your legacy platforms to React 19.',
    status: 'shortlisted',
    feedback: 'Interview scheduled for next Tuesday.',
    createdAt: new Date().toISOString(),
  },
];

const mockDbMiddleware = (req, res, next) => {
  // If mongoose is connected, proceed to normal controllers
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  const { method, path } = req;
  console.log(`[Mock DB Router] Intercepting: ${method} ${path}`);

  // 1. Auth Routing
  if (path.startsWith('/api/auth/register')) {
    return res.status(200).json({ success: true, message: 'Verification OTP code sent to email (MOCK)' });
  }

  if (path.startsWith('/api/auth/verify-email')) {
    return res.status(200).json({
      success: true,
      message: 'Account verified successfully',
      token: 'mock-jwt-token',
      user: mockSeekerUser,
    });
  }

  if (path.startsWith('/api/auth/login')) {
    const { email } = req.body;
    let selectedUser = mockSeekerUser;
    if (email && email.includes('employer')) selectedUser = mockEmployerUser;
    if (email && email.includes('admin')) selectedUser = mockAdminUser;

    // Set cookie
    res.cookie('refreshToken', 'mock-cookie-token', { httpOnly: true });
    return res.status(200).json({
      success: true,
      token: 'mock-jwt-token',
      user: selectedUser,
    });
  }

  if (path.startsWith('/api/auth/refresh')) {
    return res.status(200).json({ success: true, token: 'mock-jwt-token-refreshed' });
  }

  if (path.startsWith('/api/auth/logout')) {
    res.clearCookie('refreshToken');
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  }

  // 2. Jobs Routing
  if (path === '/api/jobs' && method === 'GET') {
    const { search } = req.query;
    let list = mockJobs;
    if (search) {
      list = mockJobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()));
    }
    return res.status(200).json({
      success: true,
      count: list.length,
      total: list.length,
      page: 1,
      totalPages: 1,
      jobs: list,
    });
  }

  if (path.match(/\/api\/jobs\/[0-9a-fA-F]{24}$/) && method === 'GET') {
    const id = path.split('/').pop();
    const job = mockJobs.find(j => j._id === id) || mockJobs[0];
    return res.status(200).json({ success: true, job });
  }

  if (path === '/api/jobs' && method === 'POST') {
    const newJob = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...req.body,
      company: mockCompany,
      createdAt: new Date().toISOString(),
      status: 'active',
      applicantsCount: 0,
      viewsCount: 0,
    };
    mockJobs.push(newJob);
    return res.status(201).json({ success: true, job: newJob });
  }

  if (path === '/api/jobs/employer/my-jobs') {
    return res.status(200).json({ success: true, count: mockJobs.length, jobs: mockJobs });
  }

  // 3. User profiles & settings
  if (path === '/api/users/profile') {
    if (method === 'GET') {
      return res.status(200).json({ success: true, profile: mockSeekerUser });
    }
    if (method === 'PUT') {
      const updated = { ...mockSeekerUser, ...req.body };
      return res.status(200).json({ success: true, profile: updated });
    }
  }

  if (path === '/api/users/resume') {
    return res.status(200).json({ success: true, resumeUrl: '/uploads/mock-resume-file.pdf' });
  }

  if (path === '/api/users/saved-jobs') {
    if (method === 'GET') {
      return res.status(200).json({ success: true, savedJobs: [mockJobs[0]] });
    }
    if (method === 'POST') {
      return res.status(200).json({ success: true, message: 'Job saved successfully' });
    }
  }

  if (path.startsWith('/api/users/saved-jobs/')) {
    return res.status(200).json({ success: true, message: 'Removed saved job' });
  }

  // 4. Applications routing
  if (path === '/api/applications') {
    if (method === 'POST') {
      const newApp = {
        _id: new mongoose.Types.ObjectId().toString(),
        job: mockJobs.find(j => j._id === req.body.jobId) || mockJobs[0],
        candidate: mockSeekerUser,
        coverLetter: req.body.coverLetter,
        status: 'applied',
        createdAt: new Date().toISOString(),
      };
      mockApplications.push(newApp);
      return res.status(201).json({ success: true, application: newApp });
    }
  }

  if (path === '/api/applications/seeker/my-applications') {
    return res.status(200).json({ success: true, applications: mockApplications });
  }

  if (path === '/api/applications/employer/my-applicants') {
    return res.status(200).json({ success: true, count: mockApplications.length, applications: mockApplications });
  }

  if (path.match(/\/api\/applications\/[0-9a-fA-F]{24}\/status$/) && method === 'PUT') {
    const id = path.split('/')[3];
    const app = mockApplications.find(a => a._id === id);
    if (app) {
      app.status = req.body.status;
      app.feedback = req.body.feedback;
    }
    return res.status(200).json({ success: true, application: app || mockApplications[0] });
  }

  // 5. Companies Routing
  if (path === '/api/companies/employer/my-companies') {
    return res.status(200).json({ success: true, companies: [mockCompany] });
  }

  if (path === '/api/companies' && method === 'POST') {
    return res.status(201).json({ success: true, company: mockCompany });
  }

  // 6. Admin stats Routing
  if (path === '/api/admin/stats') {
    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: 240,
        totalJobs: mockJobs.length,
        totalApplications: mockApplications.length,
        totalCompanies: 40,
        categoryStats: [
          { name: 'Software Development', count: 12 },
          { name: 'Marketing', count: 4 },
        ],
      },
    });
  }

  if (path === '/api/admin/users') {
    return res.status(200).json({ success: true, users: [mockSeekerUser, mockEmployerUser], totalPages: 1 });
  }

  if (path === '/api/admin/reports') {
    return res.status(200).json({ success: true, reports: [] });
  }

  // Default block
  return res.status(404).json({ success: false, message: 'Resource not found in Mock Router' });
};

export default mockDbMiddleware;
