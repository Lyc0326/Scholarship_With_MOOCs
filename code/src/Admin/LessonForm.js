import React from "react";

function LessonForm({
  chooseGradeID,
  selectedCourseID,
  lessonID,
  lesson,
  setChooseGradeID,
  setSelectedCourseID,
  setLessonID,
  setLesson,
  addLesson,
  gradeList,
  courseList
}) {
  return (
    <div className="information">
      <label>年級名稱:</label>
      <select value={chooseGradeID} onChange={(event) => setChooseGradeID(event.target.value)}>
        <option value="">請選擇年級名稱</option>
        {Array.isArray(gradeList) && gradeList.map((grade) => (
          <option key={grade.grade_id} value={grade.grade_id}>{grade.grade}</option>
        ))}
      </select>
      
      <label>科目名稱:</label>
      <select value={selectedCourseID} onChange={(event) => setSelectedCourseID(event.target.value)}>
        <option value="">請選擇科目名稱</option>
        {Array.isArray(courseList) && courseList.map((course) => (
          <option key={course.course_id} value={course.course_id}>{course.course}</option>
        ))}
      </select>

      <label>單元代碼:</label>
      <input
        type="text"
        value={lessonID}
        placeholder="請輸入單元代碼"
        onChange={(event) => setLessonID(event.target.value)}
      />
      
      <label>單元名稱:</label>
      <input
        type="text"
        value={lesson}
        placeholder="請輸入單元名稱"
        onChange={(event) => setLesson(event.target.value)}
      />
      
      <button onClick={addLesson}>新增單元</button>
    </div>
  );
}

export default LessonForm;
