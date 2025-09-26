// src/pages/AllContractors.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaBroom,
  FaWrench,
  FaPaintRoller,
  FaTruckMoving,
  FaHome,
  FaUserTie,
  FaArrowLeft,
  FaEye,
  FaCogs
} from 'react-icons/fa';
import FireStoreService from '../firebasecommunicate/FireStore';
import '../App.css';
import Header from './Header';

const categoryIcons = {
  cleaning: <FaBroom style={{ marginRight: '6px', color: 'gold' }} />,
  repairs: <FaWrench style={{ marginRight: '6px', color: 'gold' }} />,
  painting: <FaPaintRoller style={{ marginRight: '6px', color: 'gold' }} />,
  installations: <FaCogs style={{ marginRight: '6px', color: 'gold' }} />,
  packersandmovers: <FaTruckMoving style={{ marginRight: '6px', color: 'gold' }} />,
  others: <FaHome style={{ marginRight: '6px', color: 'gold' }} />,
};

const AllContractors = () => {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const data = await FireStoreService.getContractors();
        setContractors(data);
      } catch (err) {
        console.error('Error fetching contractors:', err);
        window.alert('Failed to load contractors.');
      } finally {
        setLoading(false);
      }
    };
    fetchContractors();
  }, []);

  if (loading) return <p>Loading contractors...</p>;

  // Group contractors by category
  const categories = [...new Set(contractors.map(c => (c.category || 'Others').toLowerCase()))];

  return (
    <div>
      <Header />
      <div className="contractors-container">
        {/* Page Heading */}
        <h1 className="page-title">
          <FaUserTie style={{ marginRight: '8px', color: 'gold' }} />
          All Contractors
        </h1>

        {contractors.length === 0 ? (
          <p>No contractors found.</p>
        ) : (
          categories.map(category => (
            <div key={category} className="category-section">
              <h2 className="category-title">
                {categoryIcons[category] || categoryIcons['others']}
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </h2>
              <ul className="contractors-list">
                {contractors
                  .filter(c => (c.category || 'others').toLowerCase() === category)
                  .map(contractor => (
                    <li key={contractor.id} className="contractor-card">
                      {contractor.img && (
                        <div className="logo-container">
                          <img
                            src={contractor.img}
                            alt={contractor.name}
                            className="service-logo"
                          />
                        </div>
                      )}
                      <h3>{contractor.name}</h3>
                      <p className="contractor-skill">
                        Skill: {contractor.skill || 'Not specified'}
                      </p>
                    
                      <button
                        className="view-details-btn"
                        onClick={() => navigate(`/contractor/${contractor.id}`)}
                      >
                        <FaEye style={{ marginRight: '6px' }} />
                        View Details
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))
        )}

        {/* Back to Home Button at Bottom */}
        <div style={{ textAlign: 'center', margin: '30px 0' }}>
          <button className="back-btn" onClick={() => navigate('/')}>
            <FaArrowLeft style={{ marginRight: '6px' }} />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllContractors;
