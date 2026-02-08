import React from 'react';
import './Footer.css';

const Footer = () => {
  const contacts = [
    {
      name: 'Антоніна Палецька-Юкало',
      role: 'Керівниця Школи Soft Skills',
      email: 'paletska-yukalo_a@itstep.org'
    },
    {
      name: 'Юлія Балебрух',
      role: 'Психолог ІТ СТЕП Університету',
      email: 'ubalebruh@gmail.com'
    }
  ];

  const links = [
    { text: 'Про Нас', href: '#' },
    { text: 'Умови користування', href: '#' },
    { text: 'Політика', href: '#' }
  ];

  return (
    <div className="footer">
      <div className="contact-card">
        <h3>Контактна інформація:</h3>
        {contacts.map((contact, index) => (
          <p key={index}>
            <strong>{contact.name}</strong>
            <br />
            <span className="contact-role">{contact.role}</span>
            <br />
            <a href={`mailto:${contact.email}`} className="contact-email">
              {contact.email}
            </a>
          </p>
        ))}
      </div>
      <div className="footer-links">
        {links.map((link, index) => (
          <div key={index} className="footer-link">
            <div className="blue-square" />
            <a href={link.href}>{link.text}</a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Footer;
