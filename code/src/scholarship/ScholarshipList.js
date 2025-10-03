import React, { useEffect, useState } from 'react';
import './ScholarshipList.css';

const ScholarshipList = ({ filters, onBack }) => {
  const [scholarships, setScholarships] = useState([]);
  const [showMore, setShowMore] = useState([]);

  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        console.log('Fetching scholarships with filters: ', filters);
        const response = await fetch('http://localhost:5000/api/scholarships', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(filters),
        });

        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Received data:', data);
        setScholarships(data);
        setShowMore(new Array(data.length).fill(false));
      } catch (error) {
        console.error('Error fetching scholarships:', error);
      }
    };

    fetchScholarships();
  }, [filters]);

  const toggleShowMore = (index) => {
    setShowMore((prevShowMore) => {
      const newShowMore = [...prevShowMore];
      newShowMore[index] = !newShowMore[index];
      return newShowMore;
    });
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return new Date(dateString).toLocaleDateString('zh-TW', options);
  };

  return (
    <div className="scholarship-list">
      <h1 className="scholarship-info-heading">獎學金資訊</h1>
      <button className="back-button" onClick={onBack}>返回</button>
      {scholarships.length > 0 ? (
        <ul>
          {scholarships.map((scholarship, index) => (
            <li key={index}>
              <h2><b>{scholarship.獎學金名稱}</b></h2>
              {showMore[index] && (
                <div>
                  <p>申請資格: <br />{scholarship.申請資格}</p>
                  <p>申請說明: <br />{scholarship.申請說明}</p>
                  <p>申請日期: {formatDate(scholarship.申請日期)}</p>
                  <p>截止日期: {formatDate(scholarship.截止日期)}</p>
                  <p>開設機構: {scholarship.開設機構}</p>
                  <p>網站: {scholarship.網站}</p>
                </div>
              )}
              <button onClick={() => toggleShowMore(index)}>
                {showMore[index] ? '顯示較少' : '顯示更多'}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>沒有符合條件的獎學金</p>
      )}
    </div>
  );
};

export default ScholarshipList;
