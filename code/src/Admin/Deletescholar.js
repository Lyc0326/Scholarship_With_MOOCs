import React, { useState, useEffect } from 'react';
import '../scholarship/FilterForm.css';
import Header from './sheader';

const Deletescholar = ({ onFilter }) => {
  const [ageGroups, setAgeGroups] = useState([]);
  const [grades, setGrades] = useState([]);
  const [cities, setCities] = useState([]);
  const [residenceDistricts, setResidenceDistricts] = useState([]);
  const [schools, setSchools] = useState([]);
  const [semGrades] = useState(['60~69', '70~79', '80~89', '90以上', '不限']);
  const [conGrades] = useState(['60~69', '70~79', '80~89', '90以上', '不限']);
  const [sportGrades] = useState(['60~69', '70~79', '80~89', '90以上', '不限']);
  const [specialStatuses] = useState(['體育生','特殊才藝','清寒生','原住民','新住民','單親子女','特殊教育生', '在職生']);
  const [filteredScholarships, setFilteredScholarships] = useState([]);

  const [showSchoolFilters, setShowSchoolFilters] = useState(false);
  const [showResidenceFilters, setShowResidenceFilters] = useState(false);
  const [showSemGradeFilters, setShowSemGradeFilters] = useState(false);
  const [showConGradeFilters, setShowConGradeFilters] = useState(false);
  const [showSportGradeFilters, setShowSportGradeFilters] = useState(false);
  const [showSpecialStatusFilters, setShowSpecialStatusFilters] = useState(false);

  const [filters, setFilters] = useState({
    ageGroup: '',
    grade: '',
    schoolCity: '',
    school: '',
    residenceCity: '',
    residenceDistrict: '',
    semGrade: '',
    conGrade: '',
    sportGrade: '',
    specialStatus: [],
    scholarship: ''
  });

  useEffect(() => {
    // Fetch age groups from the backend
    fetch('http://localhost:5000/api/age-groups')
      .then(response => response.json())
      .then(data => setAgeGroups(Array.isArray(data) ? data : []))
      .catch(error => console.error('Error fetching age groups:', error));

    // Fetch cities from the backend
    fetch('http://localhost:5000/api/cities')
      .then(response => response.json())
      .then(data => setCities(Array.isArray(data) ? data : []))
      .catch(error => console.error('Error fetching cities:', error));

    // Fetch all scholarships initially
    fetch('http://localhost:5000/api/scholarships')
      .then(response => response.json())
      .then(data => setFilteredScholarships(Array.isArray(data) ? data : []))
      .catch(error => console.error('Error fetching scholarships:', error));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value
    }));

    // Fetch filtered scholarships whenever a filter is changed
    fetch('http://localhost:5000/api/scholarships', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...filters, [name]: value })
    })
      .then(response => response.json())
      .then(data => setFilteredScholarships(Array.isArray(data) ? data : []))
      .catch(error => console.error('Error fetching scholarships:', error));
  };

  const handleMultiSelectChange = (e) => {
    const { name, checked, value } = e.target;
    const updatedSpecialStatus = checked
      ? [...filters.specialStatus, value]
      : filters.specialStatus.filter((status) => status !== value);

    setFilters((prevFilters) => ({
      ...prevFilters,
      specialStatus: updatedSpecialStatus
    }));

    // Fetch filtered scholarships whenever a filter is changed
    fetch('http://localhost:5000/api/scholarships', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...filters, specialStatus: updatedSpecialStatus })
    })
      .then(response => response.json())
      .then(data => setFilteredScholarships(Array.isArray(data) ? data : []))
      .catch(error => console.error('Error fetching scholarships:', error));
  };

  const handleAgeGroupChange = (e) => {
    const ageGroup = e.target.value;
    setFilters((prevFilters) => ({
      ...prevFilters,
      ageGroup,
      grade: '',
      schoolCity: '',
      school: ''
    }));
    setSchools([]);

    if (ageGroup === '高中職' || ageGroup === '大專院校') {
      fetch('http://localhost:5000/api/grades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ageGroup })
      })
        .then(response => response.json())
        .then(data => setGrades(Array.isArray(data) ? data : []))
        .catch(error => console.error('Error fetching grades:', error));
    } else {
      setGrades([]); // Clear grades for non-high school/college age groups
    }
  };

  const handleGradeChange = (e) => {
    const grade = e.target.value;
    setFilters((prevFilters) => ({
      ...prevFilters,
      grade,
      schoolCity: '',
      school: ''
    }));
    setSchools([]);

    fetch('http://localhost:5000/api/schools', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ageGroup: filters.ageGroup, grade })
    })
      .then(response => response.json())
      .then(data => {
        console.log('Fetched schools:', data);  // 調試信息
        setSchools(Array.isArray(data) ? data : []);
      })
      .catch(error => console.error('Error fetching schools:', error));
  };

  const handleSchoolCityChange = (e) => {
    const city = e.target.value;
    setFilters((prevFilters) => ({
      ...prevFilters,
      schoolCity: city,
      school: ''
    }));
    setSchools([]);

    const requestBody = {
      ageGroup: filters.ageGroup,
      city
    };

    if (filters.grade) {
      requestBody.grade = filters.grade;
    }

    fetch('http://localhost:5000/api/schools', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    })
      .then(response => response.json())
      .then(data => {
        console.log('Fetched schools for city:', data);  // 調試信息
        setSchools(Array.isArray(data) ? data : []);
      })
      .catch(error => console.error('Error fetching schools:', error));
  };

  const handleResidenceCityChange = (e) => {
    const city = e.target.value;
    setFilters((prevFilters) => ({
      ...prevFilters,
      residenceCity: city,
      residenceDistrict: ''
    }));

    fetch(`http://localhost:5000/api/residence-districts?city=${city}`)
      .then(response => response.json())
      .then(data => setResidenceDistricts(Array.isArray(data) ? data : []))
      .catch(error => console.error('Error fetching residence districts:', error));
  };

  const isFormValid = () => {
    const { ageGroup, grade, schoolCity, school, residenceCity, residenceDistrict, semGrade, sportGrade } = filters;
    const isGradeRequired = ageGroup === '高中職' || ageGroup === '大專院校';
    return ageGroup && (!isGradeRequired || grade) && schoolCity && school && residenceCity && residenceDistrict && semGrade && sportGrade;
  };

  const handleReset = () => {
    setFilters({
      ageGroup: '',
      grade: '',
      schoolCity: '',
      school: '',
      residenceCity: '',
      residenceDistrict: '',
      semGrade: '',
      conGrade: '',
      sportGrade: '',
      specialStatus: [],
      scholarship: ''
    });
    setGrades([]);
    setSchools([]);
    setResidenceDistricts([]);
    setFilteredScholarships([]);
  };

  const handleDelete = () => {
    if (!filters.scholarship1) {
      console.error('No scholarship selected for deletion');
      return;
    }
  
    fetch('http://localhost:5000/api/delete-scholarship', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ scholarshipName: filters.scholarship1 })
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to delete scholarship');
        }
        return response.json();
      })
      .then(() => {
        handleReset();  // Reset filters and reload scholarships after deletion
      })
      .catch(error => console.error('Error deleting scholarship:', error));
  };

  return (
    <div className="scholarship-filter-form">
      <Header />
      <form className="filter-form">
        <div className="select-note">
          刪除獎學金
        </div>
        <div className="filter-label required" onClick={() => setShowResidenceFilters(!showResidenceFilters)}>
          戶籍
          <span>{showResidenceFilters ? '▲' : '▼'}</span>
        </div>
        {showResidenceFilters && (
          <div className="residence-filters">
            <label className="required-label">
              縣市:
              <select name="residenceCity" value={filters.residenceCity} onChange={handleResidenceCityChange} required>
                <option value="">請選擇縣市</option>
                {cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </label>
            <label className="required-label">
              區域:
              <select name="residenceDistrict" value={filters.residenceDistrict} onChange={handleChange} required>
                <option value="">請選擇區域</option>
                {residenceDistricts.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="filter-label required" onClick={() => setShowSchoolFilters(!showSchoolFilters)}>
          學校
          <span>{showSchoolFilters ? '▲' : '▼'}</span>
        </div>
        {showSchoolFilters && (
          <div className="school-filters">
            <label className="required-label">
              年齡層:
              <select name="ageGroup" value={filters.ageGroup} onChange={handleAgeGroupChange} required>
                <option value="">請選擇年齡層</option>
                {ageGroups.map((ageGroup) => (
                  <option key={ageGroup} value={ageGroup}>{ageGroup}</option>
                ))}
              </select>
            </label>
            {filters.ageGroup && (filters.ageGroup === '高中職' || filters.ageGroup === '大專院校') && (
              <label className="required-label">
                年級:
                <select name="grade" value={filters.grade} onChange={handleGradeChange} required>
                  <option value="">請選擇年級</option>
                  {grades.map((grade) => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="required-label">
              縣市:
              <select name="schoolCity" value={filters.schoolCity} onChange={handleSchoolCityChange} required>
                <option value="">請選擇縣市</option>
                {cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </label>
            <label className="required-label">
              學校:
              <select name="school" value={filters.school} onChange={handleChange} required>
                <option value="">請選擇學校</option>
                {schools.map((school) => (
                  <option key={school} value={school}>{school}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="filter-label required" onClick={() => setShowSemGradeFilters(!showSemGradeFilters)}>
          學期成績
          <span>{showSemGradeFilters ? '▲' : '▼'}</span>
        </div>
        {showSemGradeFilters && (
          <div className="sem-grade-filters">
            <label className="required-label">
              學期成績:
              <select name="semGrade" value={filters.semGrade} onChange={handleChange} required>
                <option value="">請選擇成績區間</option>
                {semGrades.map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="filter-label required" onClick={() => setShowConGradeFilters(!showConGradeFilters)}>
          操行成績
          <span>{showConGradeFilters ? '▲' : '▼'}</span>
        </div>
        {showConGradeFilters && (
          <div className="con-grade-filters">
            <label className="required-label">
              操行成績:
              <select name="conGrade" value={filters.conGrade} onChange={handleChange} required>
                <option value="">請選擇成績區間</option>
                {conGrades.map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="filter-label required" onClick={() => setShowSportGradeFilters(!showSportGradeFilters)}>
          體育成績
          <span>{showSportGradeFilters ? '▲' : '▼'}</span>
        </div>
        {showSportGradeFilters && (
          <div className="sport-grade-filters">
            <label className="required-label">
              體育成績:
              <select name="sportGrade" value={filters.sportGrade} onChange={handleChange} required>
                <option value="">請選擇成績區間</option>
                {sportGrades.map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        <div className="filter-label" onClick={() => setShowSpecialStatusFilters(!showSpecialStatusFilters)}>
          特殊身份
          <span>{showSpecialStatusFilters ? '▲' : '▼'}</span>
        </div>
        {showSpecialStatusFilters && (
          <div className="special-status-filters">
            {specialStatuses.map((status) => (
              <label key={status}>
                <input
                  type="checkbox"
                  name="specialStatus"
                  value={status}
                  checked={filters.specialStatus.includes(status)}
                  onChange={handleMultiSelectChange}
                />
                {status}
              </label>
            ))}
          </div>
        )}
        <div className="scholarship-dropdown">
        <label>
          獎學金:
          <select name="scholarship1" value={filters.scholarship1} onChange={handleChange}>
            <option value="">請選擇獎學金</option>
            {filteredScholarships.map((scholarship, index) => (
              <option key={index} value={scholarship.獎學金名稱}>
                {scholarship.獎學金名稱}
              </option>
            ))}
          </select>
        </label>
      </div>
        <div className="buttons">
          <button type="button" onClick={handleReset} className="cancel-button">
            重置
          </button>
          <button type="button" onClick={handleDelete} className="delete-button">
            刪除
          </button>
        </div>
      </form>
    </div>
  );
};

export default Deletescholar;
