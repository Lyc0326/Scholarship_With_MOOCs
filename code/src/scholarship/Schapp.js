import React, { useState } from 'react';
import Header from './Header';
import FilterForm from './FilterForm';
import ScholarshipList from './ScholarshipList';

const Schapp = ({ setPage }) => {
    const [filters, setFilters] = useState({});
    const [showResults, setShowResults] = useState(false);
  
    const handleFilter = (newFilters) => {
      setFilters(newFilters);
      setShowResults(true);
    };
  
    const handleBack = () => {
      setShowResults(false);
    };
  
    return (
      <div className="App">
        <Header />
        {!showResults ? (
          <FilterForm onFilter={handleFilter} />
        ) : (
          <ScholarshipList filters={filters} onBack={handleBack} />
        )}
      </div>
    );
}

export default Schapp;