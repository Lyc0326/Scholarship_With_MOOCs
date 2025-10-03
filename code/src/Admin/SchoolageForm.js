import React, { useState } from "react";
// import Axios from "axios";

function SchoolageForm({ addSchoolage }) {
  const [school_age, setSchoolage] = useState("");

  const handleAddSchoolage = () => {
    addSchoolage(school_age);
    setSchoolage(""); // 重置輸入框
  };

  return (
    <div className="information">
      <label>學齡層:</label>
      <input
        type="text"
        value={school_age}
        placeholder="請輸入學齡層"
        onChange={(event) => setSchoolage(event.target.value)}
      />
      <button onClick={handleAddSchoolage}>新增學齡層</button>
    </div>
  );
}

export default SchoolageForm;
