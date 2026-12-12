import React from "react";
import { Container, Row, Col } from "react-bootstrap";

const highlights = [
  {
    title: "Cisco Firewall Automation",
    text: "ASAv, FTDv, FMCv, pyATS testing, traffic validation, and regression checks.",
  },
  {
    title: "Networking & Cloud",
    text: "Firewall deployments, network traffic flows, AWS, VMware, and virtual security environments.",
  },
  {
    title: "Python Full-Stack Development",
    text: "Python, Django, Django REST Framework, FastAPI, React.js, MySQL, JWT, and RBAC.",
  },
  {
    title: "Production Mindset",
    text: "Agile delivery, debugging, security, testing, and deployment-ready architecture.",
  },
];

function Home2() {
  return (
    <section className="home-about-wrapper">
      <Container className="page-container home-about-section" id="about">
        <div className="home-section-label">About Me</div>
        <Row className="g-4 align-items-start">
          <Col lg={7} md={12}>
            <h2 className="home-about-heading">
              Cisco firewall automation with Python full-stack depth
            </h2>
            <p className="home-about-text">
              I am a Cisco Software Automation Engineer (Apprentice) working on
              Secure Firewall virtual test environments across VMware and AWS.
              I deploy ASAv, FTDv, and FMCv setups, write Python and pyATS
              tests, generate traffic, verify allowed and blocked flows, and
              run CI/CD validation for firewall builds and regressions. My
              secondary expertise is Python Full Stack development using
              FastAPI, Django, Django REST Framework, React.js, MySQL, REST
              APIs, SQLAlchemy, Alembic, JWT, RBAC, HTML5, CSS3, JavaScript,
              ChromaDB, RAG, and embeddings.
            </p>
            <ul className="home-about-list">
              <li>Cisco ASAv, FTDv, FMCv, and FMC virtual environments</li>
              <li>Python and pyATS functional and regression test scripts</li>
              <li>Firewall traffic validation across AWS and VMware</li>
              <li>CI/CD pipeline validation and regression detection</li>
              <li>Python Full Stack: FastAPI, Django, DRF, React.js, and MySQL</li>
              <li>Backend: REST APIs, SQLAlchemy, Alembic, JWT, and RBAC</li>
              <li>Frontend: JavaScript, HTML5, CSS3, and responsive React interfaces</li>
              <li>GenAI: RAG, embeddings, AI agents, and allowlisted tool calling</li>
            </ul>
          </Col>
          <Col lg={5} md={12}>
            <div className="home-highlights-grid">
              {highlights.map((item) => (
                <div className="home-highlight-card" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}

export default Home2;
