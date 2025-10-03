import React, { useState, useEffect } from "react";
import Axios from "axios";

const SERVER_ADDRESS = "http://localhost:5000";

function GradeForm({ gradeID, grade, schoolageID, setgradeID, setgrade, setschoolageID, addGrade }) {
  const [schoolageOptions, setSchoolageOptions] = useState([]);

  useEffect(() => {
    Axios.get(`${SERVER_ADDRESS}/schoolages`)
      .then((response) => {
        setSchoolageOptions(response.data.map((Schoolage) => Schoolage["school_age"]));
      })
      .catch((error) => {
        console.error("Error fetching Schoolage types:", error);
      });
  }, []);

  return (
    <div className="information">
      <label>年級代碼:</label>
      <input
        type="text"
        value={gradeID}
        placeholder="請輸入年級代碼"
        onChange={(event) => setgradeID(event.target.value)}
      />
      
      <label>年級名稱:</label>
      <input
        type="text"
        value={grade}
        placeholder="請輸入年級名稱"
        onChange={(event) => setgrade(event.target.value)}
      />
      
      <label>學齡層:</label>
      <select value={schoolageID} onChange={(event) => setschoolageID(event.target.value)}>
        <option value="">請選擇學齡層</option>
        {schoolageOptions.map((option, index) => (
          <option key={index} value={option}>{option}</option>
        ))}
      </select>
      <button onClick={addGrade}>新增年級/學群</button>
    </div>
  );
}

export default GradeForm;
