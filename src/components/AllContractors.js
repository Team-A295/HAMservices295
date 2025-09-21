// src/pages/AllContractors.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FireStoreService from '../firebasecommunicate/FireStore';
import '../App.css';
import Header from './Header';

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
  const categories = [...new Set(contractors.map(c => c.category || 'Others'))];

  return (
    <div className="header"> <Header /> 
    <div className="contractors-container">
      <h1>All Contractors</h1>
      {contractors.length === 0 ? (
        <p>No contractors found.</p>
      ) : (
        categories.map(category => (
          <div key={category} className="category-section">
            <h2 className="category-title">{category}</h2>
            <ul className="contractors-list">
              {contractors
                .filter(c => (c.category || 'Others') === category)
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
                      View Details
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))
      )}
    </div>
    </div>
  );
};

export default AllContractors;
