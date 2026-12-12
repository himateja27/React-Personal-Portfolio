import React from "react";
import Card from "react-bootstrap/Card";

function AboutCard() {
  return (
    <Card className="about-profile-card">
      <Card.Body>
        <Card.Title className="profile-card-name">
          HIMA TEJA VANKAYALAPATI
        </Card.Title>
        <Card.Subtitle className="profile-card-role">
          Cisco Software Automation Engineer · Networking & Security
        </Card.Subtitle>
        <Card.Text className="profile-card-text">
          I work on Cisco Secure Firewall virtual test environments across AWS
          and VMware, automating ASAv, FTDv, FMCv, and network traffic validation.
          I also build Python Full Stack applications with FastAPI, Django,
          Django REST Framework, SQLAlchemy, Alembic, REST APIs, JWT, RBAC,
          React.js, JavaScript, HTML5, CSS3, MySQL, RAG, embeddings, and ChromaDB.
        </Card.Text>
        <ul className="about-highlights-card">
          <li>Cisco firewall deployment and end-to-end environment validation.</li>
          <li>Python and pyATS functional and regression testing.</li>
          <li>Networking traffic validation for allowed and blocked flows.</li>
          <li>CI/CD regression checks across AWS and VMware.</li>
          <li>Python Full Stack: FastAPI, Django, DRF, and REST APIs.</li>
          <li>Backend data: SQLAlchemy, Alembic, MySQL, JWT, and RBAC.</li>
          <li>Frontend: React.js, JavaScript, HTML5, and CSS3.</li>
          <li>GenAI: RAG, embeddings, ChromaDB, and tool calling.</li>
        </ul>
      </Card.Body>
    </Card>
  );
}

export default AboutCard;
