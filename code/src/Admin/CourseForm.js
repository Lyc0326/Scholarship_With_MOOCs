import React from "react";

function CourseForm({ selectedGradeID, courseID, course, setSelectedGradeID, setCourseID, setCourse, addCourse, gradeList }) {
  return (
    <div className="information">
      <label>年級名稱:</label>
      <select value={selectedGradeID} onChange={(event) => setSelectedGradeID(event.target.value)}>
        <option value="">請選擇年級名稱</option>
        {gradeList.map((grade) => (
          <option key={grade.grade_id} value={grade.grade_id}>{grade.grade}</option>
        ))}
      </select>
      
      <label>科目代碼:</label>
      <input
        type="text"
        value={courseID}
        placeholder="請輸入科目代碼"
        onChange={(event) => setCourseID(event.target.value)}
      />
      
      <label>科目名稱:</label>
      <input
        type="text"
        value={course}
        placeholder="請輸入科目名稱"
        onChange={(event) => setCourse(event.target.value)}
      />
      
      <button onClick={addCourse}>新增科目</button>
    </div>
  );
}

export default CourseForm;
