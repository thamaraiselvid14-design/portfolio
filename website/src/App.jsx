
import "./App.css";

const base = import.meta.env.BASE_URL;

const projects = [
  {
    number: "01",
    category: "AI / ELECTRIC VEHICLES",
    title: "EV TwinGuard",
    description:
      "An AI-powered EV battery digital twin that predicts battery temperature and evaluates battery risk.",
    tech: ["React", "FastAPI", "Python", "Machine Learning"],
    url: "https://github.com/thamaraiselvid14-design/EV-TwinGuard",
  },
  {
    number: "02",
    category: "AI / COMPUTER VISION",
    title: "SafeLand AI",
    description:
      "An intelligent drone landing-zone safety system that evaluates safe landing areas using computer vision.",
    tech: ["Python", "YOLO", "OpenCV", "Streamlit"],
    url: "https://github.com/thamaraiselvid14-design/AI-Drone-Landing-Zone-Safety",
    liveUrl: "https://ai-drone-landing-zone-safety.onrender.com",
  },
  {
    number: "03",
    category: "AI / DATA ANALYTICS",
    title: "StockSense AI",
    description:
      "A retail sales and inventory analytics application designed to generate useful business insights.",
    tech: ["Python", "SQLite", "Gemini", "Analytics"],
    url: "https://github.com/thamaraiselvid14-design/StockSense-AI",
  },
  {
    number: "04",
    category: "WEB DEVELOPMENT",
    title: "AlumniConnect",
    description:
      "A networking platform designed to connect students and alumni through a shared digital platform.",
    tech: ["JavaScript", "Frontend", "Backend"],
    url: "https://github.com/thamaraiselvid14-design/AluminiConnect",
  },
];

const internships = [
  {
    number: "01",
    role: "Embedded Systems Intern",
    company: "Power Integrated Solutions",
    location: "Trichy · Offline",
    date: "June 1–30, 2026",
    description: "Offline internship focused on embedded systems.",
  },
  {
    number: "02",
    role: "Pega Workflow Automation",
    company: "Pegasystems Worldwide India Pvt. Ltd. · SmartBridge",
    location: "Internship training",
    date: "August – September 2026",
    description:
      "60 hours of hands-on training in Pega workflow automation and low-code application development.",
  },
  {
    number: "03",
    role: "Data Analytics Intern",
    company: "Thiranex",
    location: "Online",
    date: "2026",
    description:
      "Experience in data analysis, visualization, data cleaning, preparation, and deriving insights from real-world datasets.",
  },
];

const certificates = [
  {
    title: "TCS iON Career Edge",
    subtitle: "Young Professional · Tata Consultancy Services",
    file: "TCS Career Edge.jpeg",
  },
  {
    title: "Java Foundation",
    subtitle: "Infosys",
    file: "Java Foundation Certificate -Thamaraiselvi.jpeg",
  },
  {
    title: "Introduction to Programming in C",
    subtitle: "NPTEL",
    file: "NPTEL C.jpeg",
  },
  {
    title: "Pega Workflow Automation",
    subtitle: "SmartBridge",
    file: "Pega certificate -Thamaraiselvi.jpeg",
  },
];

const achievements = [
  {
    title: "First Place – Quiz Competition",
    subtitle:
      "Robotics Club – AI&DS and Mechanical Department, V.S.B. Engineering College, Karur",
    files: ["quiz certificate1.jpeg", "quiz certificate2.jpeg"],
  },
  {
    title: "GenAI Hackathon Semifinalist",
    subtitle: "Hackathon achievement",
    files: ["GenAI Hackathon semifinalist.jpeg"],
  },
];

const skillGroups = [
  {
    number: "01",
    title: "Programming Languages",
    description: "Programming languages used for development.",
    skills: ["Java", "C", "Embedded C"],
  },
  {
    number: "02",
    title: "Electronics & Embedded Systems",
    description: "Core electronics and hardware fundamentals.",
    skills: [
      "Digital Electronics",
      "Control Systems",
      "Microprocessors & Microcontrollers (8051 / Arduino Basics)",
      "Embedded Systems Fundamentals",
      "Interfacing Basics",
      "VLSI Fundamentals",
    ],
  },
  {
    number: "03",
    title: "Tools & Technologies",
    description: "Development software and technical tools.",
    skills: [
      "Git",
      "GitHub",
      "Visual Studio Code",
      "MATLAB (Basics)",
      "Arduino IDE",
      "Multisim / Proteus (Basics)",
    ],
  },
  {
    number: "04",
    title: "Technical Concepts",
    description: "Practical electronics and problem-solving concepts.",
    skills: [
      "Circuit Design",
      "PCB Design Basics",
      "IoT Fundamentals",
      "Problem Solving",
    ],
  },
  {
    number: "05",
    title: "Professional Skills",
    description: "Skills that support teamwork and project execution.",
    skills: [
      "Leadership",
      "Teamwork",
      "Communication",
      "Time Management",
      "Adaptability",
    ],
  },
];

const education = [
  {
    level: "BACHELOR'S DEGREE",
    title: "Electronics and Communication Engineering",
    institution: "V.S.B. Engineering College, Karur",
    period: "2025 — 2029",
    result: "CGPA: 8.48",
  },
  {
    level: "HIGHER SECONDARY / XII",
    title: "Class XII",
    institution: "Kalaimagal Matric Higher Secondary School, Namakkal",
    period: "HSC",
    result: "93.5%",
  },
  {
    level: "SECONDARY / X",
    title: "Class X",
    institution: "Kalaimagal Matric Higher Secondary School, Namakkal",
    period: "SSLC",
    result: "88.4%",
  },
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <span className="section-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function ImageCard({ title, subtitle, file, folder }) {
  const imageUrl = `${base}${folder}/${encodeURIComponent(file)}`;

  return (
    <article className="image-card">
      <a
        className="image-preview"
        href={imageUrl}
        target="_blank"
        rel="noreferrer"
      >
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <span className="image-open">VIEW ↗</span>
      </a>

      <div className="image-info">
        <h3>{title}</h3>
        <p>{subtitle}</p>
        <a href={imageUrl} target="_blank" rel="noreferrer">
          Open document ↗
        </a>
      </div>
    </article>
  );
}

function App() {
  const resumeUrl = `${base}Thamarai_Selvi_D_Resume.pdf`;

  return (
    <div className="app-shell">
      <div className="cosmic-background" aria-hidden="true">
        <div className="stars stars-one" />
        <div className="stars stars-two" />
        <div className="stars stars-three" />
        <div className="aurora aurora-one" />
        <div className="aurora aurora-two" />
        <div className="aurora aurora-three" />

        <svg
          className="circuit-art"
          viewBox="0 0 1440 1100"
          preserveAspectRatio="none"
        >
          <g className="circuit-lines">
            <path d="M0 170 H170 V250 H300 V330 H440" />
            <path d="M1440 210 H1280 V300 H1160 V390 H1030" />
            <path d="M0 720 H150 V650 H270 V570 H390" />
            <path d="M1440 780 H1300 V700 H1180 V620 H1050" />
            <path d="M250 0 V100 H350 V180 H470" />
            <path d="M1180 0 V120 H1080 V190 H980" />
          </g>
          <g className="circuit-nodes">
            <circle cx="170" cy="170" r="4" />
            <circle cx="300" cy="330" r="4" />
            <circle cx="1280" cy="210" r="4" />
            <circle cx="1160" cy="390" r="4" />
            <circle cx="150" cy="720" r="4" />
            <circle cx="1180" cy="620" r="4" />
            <circle cx="350" cy="100" r="4" />
            <circle cx="1080" cy="120" r="4" />
          </g>
        </svg>
      </div>

      <header className="site-header">
        <a className="brand" href="#home">
          <span className="brand-mark">TS</span>
          <span>
            THAMARAI<span className="brand-dot">.</span>
          </span>
        </a>

        <nav className="main-nav">
          {[
            ["About", "about"],
            ["Education", "education"],
            ["Skills", "skills"],
            ["Experience", "experience"],
            ["Projects", "projects"],
            ["Certificates", "certificates"],
            ["Achievements", "achievements"],
            ["Contact", "contact"],
          ].map(([label, id]) => (
            <a href={`#${id}`} key={id}>
              {label}
            </a>
          ))}
        </nav>

        <a className="header-cta" href="#contact">
          LET'S CONNECT <span>↗</span>
        </a>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-content">
            <div className="availability">
              <span className="pulse-dot" />
              OPEN TO LEARNING & OPPORTUNITIES
            </div>

            <p className="hero-kicker">
              ECE STUDENT <span>·</span> ASPIRING VLSI ENGINEER
            </p>

            <h1>
              THAMARAI
              <br />
              <span>SELVI D</span>
              <i className="hero-cursor">_</i>
            </h1>

            <p className="hero-description">
              Building my future at the intersection of electronics,
              embedded systems and intelligent technology.
            </p>

            <div className="hero-meta">
              <span>⌖ V.S.B. Engineering College, Karur</span>
              <span>2025 — 2029</span>
            </div>

            <div className="hero-actions">
              <a className="button-primary" href="#projects">
                EXPLORE MY WORK <span>↗</span>
              </a>
              <a
                className="button-secondary"
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
              >
                VIEW RESUME <span>↗</span>
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />

            <div className="hero-core">
              <span className="core-label">ECE</span>
              <strong>01</strong>
              <span className="core-caption">ENGINEER IN PROGRESS</span>
              <div className="core-line" />
              <span className="core-status">
                <span className="pulse-dot" /> SYSTEM ONLINE
              </span>
            </div>

            <span className="float-tag tag-one">DIGITAL</span>
            <span className="float-tag tag-two">VLSI</span>
            <span className="float-tag tag-three">INNOVATION</span>
            <span className="visual-coordinate">11° N · 78° E</span>
          </div>

          <div className="hero-bottom">
            <span>SCROLL TO EXPLORE</span>
            <span className="scroll-line" />
            <span>01 / 09</span>
          </div>
        </section>

        <section className="stats-strip">
          <div className="stat-item">
            <strong>8.48</strong>
            <span>CGPA</span>
          </div>
          <div className="stat-item">
            <strong>04</strong>
            <span>PROJECTS</span>
          </div>
          <div className="stat-item">
            <strong>03</strong>
            <span>INTERNSHIPS</span>
          </div>
          <div className="stat-item">
            <strong>ECE</strong>
            <span>ENGINEERING</span>
          </div>
        </section>

        {/* ABOUT */}
        <section className="content-section section-wrap" id="about">
          <SectionHeading
            eyebrow="01 / ABOUT ME"
            title="Curiosity into creation."
            description="A little about my journey, interests and direction."
          />

          <div className="about-grid about-grid-single">
            <div className="about-main glass-panel">
              <span className="panel-index">PROFILE / 001</span>
              <h3>
                Hello, I'm <span>Thamarai Selvi D.</span>
              </h3>
              <p>
                I am an Electronics and Communication Engineering student at
                V.S.B. Engineering College, Karur.
              </p>
              <p>
                I am interested in VLSI, digital electronics, embedded systems
                and emerging technologies. I enjoy solving technical problems
                and turning ideas into practical projects.
              </p>
              <p>
                My goal is to grow as a skilled VLSI engineer while
                continuously learning and building meaningful technology.
              </p>
              <div className="about-signature">THAMARAI SELVI D</div>
            </div>
          </div>
        </section>

        {/* EDUCATION */}
        <section
          className="content-section section-wrap education-section"
          id="education"
        >
          <SectionHeading
            eyebrow="02 / EDUCATION"
            title="The academic journey."
            description="My educational foundation and academic milestones."
          />

          <div className="education-history">
            {education.map((item, index) => (
              <article
                className="education-record glass-panel"
                key={item.level}
              >
                <div className="education-record-top">
                  <span className="education-number">0{index + 1}</span>
                  <span className="small-label">{item.level}</span>
                </div>

                <h3>{item.title}</h3>
                <p>{item.institution}</p>

                <div className="education-footer">
                  <span>{item.period}</span>
                  <strong>{item.result}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SKILLS */}
        <section className="content-section section-wrap" id="skills">
          <SectionHeading
            eyebrow="03 / TECHNICAL ARSENAL"
            title="Skills & technologies."
            description="My programming, electronics, development tools and professional skills."
          />

          <div className="skill-groups">
            {skillGroups.map((group) => (
              <article
                className="skill-group glass-panel"
                key={group.number}
              >
                <div className="skill-group-top">
                  <span className="skill-number">{group.number}</span>
                  <span className="skill-symbol">✳</span>
                </div>

                <h3>{group.title}</h3>
                <p className="skill-group-description">
                  {group.description}
                </p>

                <div className="skill-tags">
                  {group.skills.map((skill) => (
                    <span className="skill-tag" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* EXPERIENCE */}
        <section className="content-section section-wrap" id="experience">
          <SectionHeading
            eyebrow="04 / EXPERIENCE"
            title="Learning beyond classrooms."
            description="Internships and practical learning experiences."
          />

          <div className="timeline">
            {internships.map((item) => (
              <article className="timeline-item" key={item.number}>
                <div className="timeline-marker">{item.number}</div>
                <div className="timeline-content glass-panel">
                  <div className="timeline-top">
                    <span className="small-label">{item.location}</span>
                    <span className="timeline-date">{item.date}</span>
                  </div>
                  <h3>{item.role}</h3>
                  <h4>{item.company}</h4>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section className="content-section section-wrap" id="projects">
          <SectionHeading
            eyebrow="05 / SELECTED WORK"
            title="Ideas made tangible."
            description="Projects that bring together technology, problem-solving and creativity."
          />

          <div className="projects-grid">
            {projects.map((project) => (
              <article
                className="project-card glass-panel"
                key={project.number}
              >
                <div className="project-top">
                  <span className="project-number">{project.number}</span>
                  <span className="project-category">{project.category}</span>
                </div>
                <div className="project-graphic">
                  <div className="project-graphic-ring" />
                  <span>{project.number}</span>
                  <div className="project-graphic-cross">+</div>
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="tech-list">
                  {project.tech.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <div className="project-actions">
                  <a
                    className="project-link"
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    EXPLORE PROJECT <span>↗</span>
                  </a>
                  {project.liveUrl && (
                    <a
                      className="project-link"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      LIVE DEMO <span>↗</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CERTIFICATES */}
        <section className="content-section section-wrap" id="certificates">
          <SectionHeading
            eyebrow="06 / CERTIFICATIONS"
            title="Learning. Validated."
            description="Certificates representing my learning journey and skill development."
          />

          <div className="image-grid">
            {certificates.map((certificate) => (
              <ImageCard
                key={certificate.file}
                title={certificate.title}
                subtitle={certificate.subtitle}
                file={certificate.file}
                folder="certificates"
              />
            ))}
          </div>
        </section>

        {/* ACHIEVEMENTS */}
        <section className="content-section section-wrap" id="achievements">
          <SectionHeading
            eyebrow="07 / MILESTONES"
            title="Moments that matter."
            description="A few milestones from competitions and technical activities."
          />

          <div className="achievement-grid">
            {achievements.map((achievement) => (
              <article
                className="achievement-card glass-panel"
                key={achievement.title}
              >
                <div className="achievement-icon">✦</div>
                <span className="small-label">ACHIEVEMENT</span>
                <h3>{achievement.title}</h3>
                <p>{achievement.subtitle}</p>
                <div className="achievement-files">
                  {achievement.files.map((file) => (
                    <a
                      key={file}
                      href={`${base}achievements/${encodeURIComponent(file)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      VIEW EVIDENCE ↗
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact-section section-wrap" id="contact">
          <div className="contact-panel">
            <span className="section-eyebrow">08 / GET IN TOUCH</span>
            <h2>
              Let's build
              <br />
              <span>what's next.</span>
            </h2>
            <p>
              Interested in technology, collaboration or opportunities?
              I'd love to connect.
            </p>

            <a
              className="contact-email"
              href="mailto:thamaraiselvid14@gmail.com"
            >
              thamaraiselvid14@gmail.com <span>↗</span>
            </a>

            <div className="social-links">
              <a
                href="https://github.com/thamaraiselvid14-design"
                target="_blank"
                rel="noreferrer"
              >
                GITHUB ↗
              </a>
              <a
                href="https://www.linkedin.com/in/thamarai-selvi-d-403ab2381/"
                target="_blank"
                rel="noreferrer"
              >
                LINKEDIN ↗
              </a>
              <a href={resumeUrl} target="_blank" rel="noreferrer">
                RESUME ↗
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#home">
          <span className="brand-mark">TS</span>
          <span>
            THAMARAI<span className="brand-dot">.</span>
          </span>
        </a>
        <p>© 2026 Thamarai Selvi D. Designed with purpose.</p>
        <a href="#home">BACK TO TOP ↑</a>
      </footer>
    </div>
  );
}

export default App;
