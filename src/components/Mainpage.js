import React from 'react';
import '../css/MainPage.css';
import Header from './Header';

import {
  FaBroom, FaTools, FaCogs, FaPaintRoller, FaTruckMoving,
  FaUserPlus, FaClipboardList, FaCheckCircle, FaServicestack,
} from 'react-icons/fa';

const MainPage = () => {
  const services = [
    { title: 'Professional Cleaning', img: '/images/Cleaning.png', icon: <FaBroom /> },
    { title: 'Expert Repairs', img: '/images/Repairs.png', icon: <FaTools /> },
    { title: 'Seamless Installations', img: '/images/Installations2.png', icon: <FaCogs /> },
    { title: 'Custom Painting', img: '/images/paintings/Texture paint specialized paint.png', icon: <FaPaintRoller /> },
    { title: 'Packers & Movers', img: '/images/packersmovers/fragile tems.png', icon: <FaTruckMoving /> }
  ];

  const steps = [
    {
      number: '1',
      title: 'Create Your Account',
      desc: 'Click on the Sign Up button and fill in your basic details to create a free account.',
      icon: <FaUserPlus />
    },
    {
      number: '2',
      title: 'Choose a Service',
      desc: 'Browse our list of professional services and select the one that suits your needs.',
      icon: <FaClipboardList />
    },
    {
      number: '3',
      title: 'Book & Relax',
      desc: 'Schedule a time, confirm your booking, and let our trusted professionals handle the rest.',
      icon: <FaCheckCircle />
    }
  ];

  return (
    <div className="header">
      <Header />

      <div className="main-page">

        {/* HERO */}
        <section className="hero-section center-text">
          <h1
            style={{
              color: 'gold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
          >
            <FaServicestack /> Welcome To Online Services
          </h1>
          <h2 style={{
              color: 'white',
             
            }}>Professional Services, Just a Click Away</h2>
          <p>
            Welcome to <strong style={{ color: 'gold' }}>Online Services</strong>, your one-stop solution for managing your home and office.
            We connect you with trusted professionals for cleaning, repairs, installations, painting, and moving services.
            Fast, reliable, and convenient—experience professional services at your fingertips.
          </p>
        </section>

        {/* Services */}
        <section className="services-grid">
          {services.map((service, index) => (
            <div className="service-div" key={index}>
              <div className="service-icon">{service.icon}</div>
              <h2>{service.title}</h2>
              <img src={service.img} alt={service.title} className="service-image" />
            </div>
          ))}
        </section>

        {/* How It Works */}
        <section className="how-it-works">
          <h2>How to Register & Get Started</h2>
          <div className="steps-grid">
            {steps.map((step, idx) => (
              <div className="step-card" key={idx}>
                <span className="step-number">{step.number}</span>
                <div className="step-icon">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="testimonials-section">
          <h2>What Our Customers Say</h2>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <p>"The cleaning service was exceptional! Highly recommended!"</p>
              <div className="customer-info">
                <img src="./images/Chocobar.png" alt="Customer Abhiram" />
                <h4>Abhiram Y.</h4>
                <div className="stars">★★★★★</div>
              </div>
            </div>
            <div className="testimonial-card">
              <p>"My AC stopped working and was fixed quickly. Very impressive service."</p>
              <div className="customer-info">
                <img src="./images/Professor.png" alt="Customer Harsha S." />
                <h4>Harsha S.</h4>
                <div className="stars">★★★★★</div>
              </div>
            </div>
            <div className="testimonial-card">
              <p>"The technician assembled my furniture efficiently. Saved me a weekend."</p>
              <div className="customer-info">
                <img src="./images/Bmw.jpg" alt="Customer Manikanta V." />
                <h4>Manikanta V.</h4>
                <div className="stars">★★★★★</div>
              </div>
            </div>
          </div>
        </section>
        <footer className="main-footer">
          © {new Date().getFullYear()} Online Services — All Rights Reserved
        </footer>
      </div>
    </div>
  );
};

export default MainPage;
