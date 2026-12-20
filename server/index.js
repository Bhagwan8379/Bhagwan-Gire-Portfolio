const express = require("express")
const mongoose = require("mongoose")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const { securityHeaders } = require("./middleware/security")
require("dotenv").config()

const app = express()
app.disable("x-powered-by")
app.use(securityHeaders)



app.use(cors({
    origin: (origin, callback) => {
        const allowedOrigins = [
            process.env.LOCAL_SERVER,
            process.env.LIVE_SERVER,
            "http://localhost:5173",
            "http://localhost:5000",
            "https://bhagwan-gire-portfolio.vercel.app",
            "https://bhagwan-gire-portfolio-server.vercel.app"
        ].filter(Boolean);
        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app') || origin.startsWith('http://localhost:')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}))
app.use(express.json({ limit: "1mb" }))
app.use(cookieParser())

// Immediately clear cached public portfolio data whenever admin modifies content or settings
const { clearPortfolioCache } = require("./controllers/portfolio.controller")
const PUBLIC_SYNC_PREFIXES = [
    "/api/projects",
    "/api/education",
    "/api/skills",
    "/api/experience",
    "/api/blogs",
    "/api/testimonials",
    "/api/certifications",
    "/api/settings",
]
app.use((req, res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && PUBLIC_SYNC_PREFIXES.some((p) => req.path.startsWith(p))) {
        res.on("finish", () => {
            if (res.statusCode < 400) clearPortfolioCache()
        })
    }
    next()
})

app.get("/", (req, res) => {
    res.status(200).json({ ok: true, service: "portfolio-api", version: "2.0" })
})
app.get("/api/health", (req, res) => {
    res.status(200).json({
        ok: true,
        service: "portfolio-api",
        version: "2.0",
        database: mongoose.connection.readyState === 1 ? "connected" : "connecting",
    })
})

// Ensure MongoDB is connected before handling API requests (critical for Vercel serverless cold starts)
let mongoConnectPromise = null
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) return mongoose.connection
    if (!process.env.MONGO_URL) {
        throw new Error("MONGO_URL environment variable is not configured.")
    }
    if (!mongoConnectPromise) {
        mongoConnectPromise = mongoose.connect(process.env.MONGO_URL).catch((err) => {
            mongoConnectPromise = null
            throw err
        })
    }
    await mongoConnectPromise
    return mongoose.connection
}

app.use(async (req, res, next) => {
    if (req.method === "OPTIONS") return next()
    try {
        await connectDB()
        return next()
    } catch (err) {
        console.error("MongoDB connection failed:", err.message)
        return res.status(500).json({ message: "Database connection failed" })
    }
})

app.use("/api/portfolio", require('./routes/portfolio.routes'))
app.use("/api/contact", require('./routes/contacts.routes'))
app.use("/api/auth", require('./routes/auth.routes'))
app.use("/api/projects", require('./routes/project.routes'))
app.use("/api/education", require('./routes/education.routes'))
app.use("/api/skills", require('./routes/skills.routes'))
app.use("/api/experience", require('./routes/experience.routes'))
app.use("/api/blogs", require('./routes/blog.routes'))
app.use("/api/testimonials", require('./routes/testimonials.routes'))
app.use("/api/emails", require('./routes/emails.routes'))
app.use("/api/analytics", require('./routes/analytics.routes'))
app.use("/api/settings", require('./routes/settings.routes'))
app.use("/api/certifications", require('./routes/certifications.routes'))
app.use("/api/whatsapp", require('./routes/whatsapp.routes'))

app.use((req, res) => {
    res.status(404).json({ message: "Resource Not Found 404" })
})
app.use((err, req, res, next) => {
    console.error(err)
    const status = err.message === 'Not allowed by CORS' ? 403 : 500
    res.status(status).json({
        message: status === 403 ? "CORS Policy Blocked" : "SERVER ERROR",
        ...(process.env.NODE_ENV !== "production" ? { error: err.message } : {}),
    })
})
const seedData = async () => {
    try {
        const Auth = require("./model/Auth");
        const Projects = require("./model/Projects");
        const Education = require("./model/Education");
        const bcrypt = require("bcryptjs");

        // 1. Seed Admin
        const adminCount = await Auth.countDocuments();
        if (adminCount === 0) {
            const hashedPassword = await bcrypt.hash("Admin@12345", 10);
            await Auth.create({
                name: "Bhagwan Gire",
                email: "bhagwangire05@gmail.com",
                mobile: "9876543210",
                password: hashedPassword
            });
            console.log("Seeded default admin user successfully.");
        }

        // 2. Seed Projects
        const projectCount = await Projects.countDocuments();
        if (projectCount === 0) {
            await Projects.create([
                {
                    name: "Personal Portfolio",
                    desc: "A premium animated personal portfolio showcase built with React, Framer Motion, and Tailwind CSS.",
                    technology: ["React", "Redux", "Tailwind CSS", "Framer Motion", "Node.js", "Express", "MongoDB"],
                    hero: "https://res.cloudinary.com/dmolheokh/image/upload/v1744097393/Bhagwan_au3zhm.jpg",
                    onlineLink: "https://bhagwan-gire-portfolio.vercel.app"
                },
                {
                    name: "Matic UI App",
                    desc: "A full-featured application developed during my 6-month internship at Matic UI.",
                    technology: ["React Native", "Expo", "React Native Paper", "Redux Toolkit"],
                    hero: "https://res.cloudinary.com/dmolheokh/image/upload/v1744097393/Bhagwan_au3zhm.jpg",
                    onlineLink: "https://github.com/Bhagwan8379"
                }
            ]);
            console.log("Seeded default projects successfully.");
        }

        // 3. Seed Education
        const educationCount = await Education.countDocuments();
        if (educationCount === 0) {
            await Education.create([
                {
                    degree: "Bachelor’s in Computer Science",
                    stream: "Computer Science",
                    institute: "Dr. Babasaheb Ambedkar Marathwada University",
                    year: "2021 - 2024",
                    college: "Dr. Babasaheb Ambedkar Marathwada University"
                },
                {
                    degree: "HSC",
                    stream: "Science",
                    institute: "State Board",
                    year: "2019 - 2021",
                    college: "State Board College"
                }
            ]);
            console.log("Seeded default education successfully.");
        }

        // 4. Seed Skills
        const Skill = require("./model/Skill");
        if (await Skill.countDocuments() === 0) {
            await Skill.insertMany([
                { name: "JavaScript", category: "Frontend", proficiency: 92, level: "Core Language", note: "ES6+, async/await, closures, and clean frontend & backend logic.", order: 1 },
                { name: "React", category: "Frontend", proficiency: 90, level: "Core Skill", note: "SPAs with hooks, Redux Toolkit, Framer Motion, and GSAP.", order: 2 },
                { name: "React Native", category: "Mobile", proficiency: 88, level: "Core Skill", note: "Android & iOS apps with Expo Router and Reanimated.", order: 3 },
                { name: "Node.js", category: "Backend", proficiency: 88, level: "Core Skill", note: "Scalable REST APIs, file uploads, and email services.", order: 4 },
                { name: "Express.js", category: "Backend", proficiency: 87, level: "Core Skill", note: "Structured MVC routes, custom middleware, and validation.", order: 5 },
                { name: "Tailwind CSS", category: "Frontend", proficiency: 91, level: "Core Skill", note: "Responsive dark/light interfaces across every breakpoint.", order: 6 },
                { name: "MongoDB", category: "Database", proficiency: 85, level: "Database", note: "Mongoose schemas, aggregations, and cloud Atlas clusters.", order: 7 },
                { name: "PostgreSQL", category: "Database", proficiency: 78, level: "Database", note: "Relational tables, joins, constraints, and SQL queries.", order: 8 },
                { name: "JWT & Voice Auth", category: "Security", proficiency: 84, level: "Security", note: "bcrypt hashing, cookies, Bearer tokens, OTP reset, and voice login.", order: 9 },
                { name: "Vercel & Git", category: "DevOps", proficiency: 86, level: "Deployment", note: "Git workflows and production deployments on Vercel.", order: 10 },
            ]);
            console.log("Seeded default skills successfully.");
        }

        // 5. Seed Experience
        const Experience = require("./model/Experience");
        if (await Experience.countDocuments() === 0) {
            await Experience.insertMany([
                {
                    role: "Full-Stack Developer Intern",
                    company: "Devata Tech Pvt. Ltd.",
                    location: "Aurangabad, India",
                    type: "Internship",
                    startDate: "2024",
                    endDate: "5 Months",
                    current: false,
                    description: "Built React, Tailwind CSS, and Bootstrap user interfaces along with Express REST APIs and database integrations.",
                    highlights: ["Shipped responsive client dashboards", "Built RESTful CRUD endpoints and auth middleware", "Collaborated with senior developers in sprint cycles"],
                    technologies: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
                    order: 1,
                },
                {
                    role: "Freelance Full-Stack & Mobile Developer",
                    company: "Independent Studio",
                    location: "Chhatrapati Sambhajinagar, India",
                    type: "Freelance",
                    startDate: "2024",
                    endDate: "Present",
                    current: true,
                    description: "Delivered 5 independent freelance projects spanning full-stack web apps, React Native mobile apps, and admin panels.",
                    highlights: ["End-to-end delivery from UI design to Vercel deployment", "Integrated Cloudinary media, Nodemailer, and voice biometrics"],
                    technologies: ["React", "React Native", "Expo", "Redux Toolkit", "PostgreSQL"],
                    order: 2,
                },
            ]);
            console.log("Seeded default experience successfully.");
        }

        // 6. Seed Testimonials
        const Testimonial = require("./model/Testimonial");
        if (await Testimonial.countDocuments() === 0) {
            await Testimonial.insertMany([
                {
                    name: "Devata Tech Engineering Team",
                    role: "Mentorship & Review",
                    company: "Devata Tech Pvt. Ltd.",
                    quote: "Bhagwan quickly adapted to production codebases, delivering clean React components and dependable REST APIs on schedule.",
                    rating: 5,
                    projectRef: "Internship Projects",
                    featured: true,
                },
                {
                    name: "Freelance Web Client",
                    role: "Founder",
                    company: "Independent Build",
                    quote: "Fast communication, smooth animations, and a rock-solid admin dashboard that made managing our content effortless.",
                    rating: 5,
                    projectRef: "Client Web Portal",
                    featured: true,
                },
            ]);
            console.log("Seeded default testimonials successfully.");
        }

        // 7. Seed Email Templates
        const EmailTemplate = require("./model/EmailTemplate");
        if (await EmailTemplate.countDocuments() === 0) {
            await EmailTemplate.insertMany([
                {
                    name: "Interview Follow-Up",
                    category: "Career",
                    subject: "Thank you for the interview opportunity — Bhagwan Gire",
                    body: "Hi [Name],\n\nThank you so much for taking the time to speak with me today about the Full-Stack / Mobile Developer role.\n\nI really enjoyed learning about your team's roadmap and would be excited to contribute with React, React Native, and Node.js.\n\nLooking forward to hearing from you!\n\nBest regards,\nBhagwan Gire",
                },
                {
                    name: "Freelance Project Proposal",
                    category: "Freelance",
                    subject: "Project Proposal & Timeline — Full-Stack / Mobile Build",
                    body: "Hi [Client Name],\n\nThanks for reaching out about your project! Based on your requirements, here is my proposed roadmap:\n\n1. Discovery & UI Prototype (Week 1)\n2. Core Development & API Integration (Weeks 2-3)\n3. Testing, Deployment & Handover (Week 4)\n\nLet me know a good time for a quick 15-minute call to finalize scope.\n\nWarm regards,\nBhagwan Gire",
                },
                {
                    name: "Quick Thank You",
                    category: "General",
                    subject: "Thanks for connecting via my portfolio!",
                    body: "Hi [Name],\n\nThank you for reaching out through my portfolio website. I have received your message and will get back to you with a detailed response shortly.\n\nBest,\nBhagwan Gire",
                },
            ]);
            console.log("Seeded email templates successfully.");
        }

        // 8. Seed Sample Blog Article
        const Blog = require("./model/Blog");
        if (await Blog.countDocuments() === 0) {
            await Blog.create({
                title: "Building a Voice-Authenticated Portfolio & Admin Console",
                slug: "building-voice-authenticated-portfolio-admin-console",
                excerpt: "How I combined React, Redux Toolkit, AssemblyAI voice biometrics, and Express into a cohesive studio portfolio.",
                content: "# Building a Voice-Authenticated Portfolio\n\nModern portfolios don't have to be static brochures.\n\n## Key Architecture\n- **Frontend**: React 18, Tailwind CSS v4, Framer Motion, and GSAP\n- **State & Caching**: Redux Toolkit + RTK Query\n- **Backend**: Node.js, Express 5, MongoDB, Cloudinary & Nodemailer\n- **Voice Auth**: AssemblyAI transcription + speaker check\n\n> Craft is in the details — from crisp micro-interactions to dependable backend validation.",
                category: "Architecture",
                tags: ["React", "Node.js", "Voice AI", "MongoDB"],
                status: "Published",
                featured: true,
                readTime: 3,
            });
            console.log("Seeded sample blog article successfully.");
        }

        // 9. Ensure SiteSettings exists
        const SiteSettings = require("./model/SiteSettings");
        if (await SiteSettings.countDocuments({ key: "global" }) === 0) {
            await SiteSettings.create({ key: "global" });
            console.log("Seeded global site settings successfully.");
        }

        // 10. Seed default Certifications
        const Certification = require("./model/Certification");
        if (await Certification.countDocuments() === 0) {
            await Certification.insertMany([
                {
                    title: "Full-Stack Web & Mobile Development",
                    issuer: "Skillhub / Industrial Training",
                    issueDate: "2024",
                    expiryDate: "No Expiry",
                    credentialId: "FSWD-BG-2024",
                    category: "Full-Stack",
                    skills: ["React", "React Native", "Node.js", "Express.js", "MongoDB"],
                    description: "Completed hands-on full-stack web & mobile application development covering REST APIs, authentication, and deployment.",
                    featured: true,
                    visible: true,
                },
                {
                    title: "JavaScript & Modern Frontend Engineering",
                    issuer: "HackerRank / Online Assessment",
                    issueDate: "2024",
                    expiryDate: "No Expiry",
                    credentialId: "JS-FE-8379",
                    category: "Frontend",
                    skills: ["JavaScript", "ES6+", "React", "Tailwind CSS"],
                    description: "Verified proficiency in modern JavaScript fundamentals, async programming, and responsive component design.",
                    featured: true,
                    visible: true,
                },
            ]);
            console.log("Seeded default certifications successfully.");
        }
    } catch (err) {
        console.error("Error seeding data:", err);
    }
};

if (!process.env.VERCEL) {
    connectDB()
        .then(async () => {
            console.log("MONGO CONNECTED 🥭")
            await seedData()
            const port = process.env.PORT || 5000
            const server = app.listen(port, () => {
                console.log(`Server Running 🏃‍♀️ on port ${port}`)
            })
            server.on("error", (err) => {
                if (err.code === "EADDRINUSE") {
                    console.error(`Port ${port} is already in use. Stop the existing Node server first before starting a new one.`)
                    process.exit(1)
                }
                console.error("Server error:", err)
                process.exit(1)
            })
        })
        .catch((err) => {
            console.error("MongoDB connection failed:", err.message)
            process.exit(1)
        })
}

module.exports = app

