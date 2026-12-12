import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { FaCalendarAlt, FaBuilding } from "react-icons/fa";

const responsibilities = [
  "Manually deploy and validate virtual firewall test environments on AWS and VMware, and automate their provisioning and teardown using Python and pyATS.",
  "Build AWS support in the test framework for Cisco ASAv, FTDv, and FMCv deployments, including infrastructure, manager, firewall, and endpoint setup.",
  "Automate AWS multi-AZ cluster and autoscale deployments using CloudFormation, Gateway Load Balancer, Lambda layers, and S3-hosted templates.",
  "Develop image workflows for converting and registering firewall images, handling snapshots, UEFI/Secure Boot, and common cloud deployment delays or capacity errors.",
  "Create pyATS tests that generate traffic and verify firewall behavior; improve test reliability with IPv6 coverage, cluster registration polling, boot diagnostics, and resource cleanup.",
];

const technologies = [
  "Python",
  "pyATS",
  "Cisco ASAv",
  "FTDv",
  "FMCv",
  "AWS",
  "CloudFormation",
  "Gateway Load Balancer",
  "Lambda",
  "S3",
  "VMware",
  "CI/CD",
  "Git",
  "GenAI",
];

function Experience() {
  return (
    <Container fluid className="experience-section">
      <Container className="page-container">
        <Row>
          <Col>
            <div className="experience-content">
              <div className="section-header">
                <h2 className="section-heading">Professional Experience</h2>
                <p className="section-text">
                  Software development and automation experience focused on
                  Python testing, virtual network security products, and
                  production-minded CI/CD workflows.
                </p>
              </div>

              <article className="experience-card">
                <header className="experience-header">
                  <h3>Software Automation Engineer (Apprenticeship)</h3>
                  <div className="experience-meta">
                    <span>
                      <FaBuilding /> Cisco Systems · Bangalore
                    </span>
                    <span>
                      <FaCalendarAlt /> September 2026 – Present
                    </span>
                  </div>
                </header>

                <p className="experience-summary">
                  Manually deploy and validate virtual firewall test environments
                  on AWS and VMware while automating provisioning and teardown
                  with Python and pyATS.
                </p>

                <ul className="experience-highlights">
                  {responsibilities.map((responsibility) => (
                    <li key={responsibility}>{responsibility}</li>
                  ))}
                </ul>

                <div className="experience-tags" aria-label="Technologies">
                  {technologies.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>
              </article>
            </div>
          </Col>
        </Row>
      </Container>
    </Container>
  );
}

export default Experience;
