import React from "react";
import "../css/AboutUs.css";

const TeamMemberCard = ({ member }) => (
  <div className="team-member-card">
    <div className="member-info">
      <h3>{member.name}</h3>
      <p className="member-role">{member.role}</p>
    </div>
  </div>
);

const AboutUs = () => {
  const teamMembers = [
    {
      id: 1,
      name: "Abdalrahman Mohammed",
      role: "Projektledare/Frontend-utvecklare"
    },
    {
      id: 2,
      name: "Oscar Wiktorin",
      role: "Backend-utvecklare/Systemarkitekt"
    },
    {
      id: 3,
      name: "Elias Karlsson",
      role: "Testare/Backend-utvecklare"
    },
    {
      id: 4,
      name: "Ali Reza Hussaini",
      role: "Inloggning & Hosting Ansvarig"
    }
  ];

  return (
    <div className="about-us-container">
      <h1>Om Oss</h1>
      <p className="about-us-intro">
        Vi är ett team av engagerade personer som arbetar för att förbättra läkemedelsberäkningar 
        för sjuksköterskestudenter. Vårt mål är att skapa ett effektivt verktyg för inlärning.
      </p>
      
      <div className="team-grid">
        {teamMembers.map(member => (
          <TeamMemberCard key={member.id} member={member} />
        ))}
      </div>
    </div>
  );
};

export default AboutUs;
