import React from "react";

function OpencourseForm({
  takeGradeID,
  chooseCourseID,
  selectedLessonID,
  videoID,
  videoTime,
  url,
  openUnit,
  setTakeGradeID,
  setChooseCourseID,
  setSelectedLessonID,
  setVideoID,
  setVideoTime,
  setURL,
  setOpenUnit,
  addOpenCourse,
  gradeList,
  courseList,
  lessonList
}) {
  return (
    <div className="information">
      <label>年級名稱:</label>
      <select value={takeGradeID} onChange={(event) => setTakeGradeID(event.target.value)}>
        <option value="">請選擇年級名稱</option>
        {Array.isArray(gradeList) && gradeList.map((grade) => (
          <option key={grade.grade_id} value={grade.grade_id}>{grade.grade}</option>
        ))}
      </select>
      
      <label>科目名稱:</label>
      <select value={chooseCourseID} onChange={(event) => setChooseCourseID(event.target.value)}>
        <option value="">請選擇科目名稱</option>
        {Array.isArray(courseList) && courseList.map((course) => (
          <option key={course.course_id} value={course.course_id}>{course.course}</option>
        ))}
      </select>

      <label>單元名稱:</label>
      <select value={selectedLessonID} onChange={(event) => setSelectedLessonID(event.target.value)}>
        <option value="">請選擇單元名稱</option>
        {Array.isArray(lessonList) && lessonList.map((lesson) => (
          <option key={lesson.lesson_id} value={lesson.lesson_id}>{lesson.lesson}</option>
        ))}
      </select>

      <label>影片代碼:</label>
      <input
        type="text"
        value={videoID}
        placeholder="請輸入影片代碼"
        onChange={(event) => setVideoID(event.target.value)}
      />
      
      <label>影片時長:</label>
      <input
        type="text"
        value={videoTime}
        placeholder="請輸入影片時長"
        onChange={(event) => setVideoTime(event.target.value)}
      />
      
      <label>影片網址:</label>
      <input
        type="text"
        value={url}
        placeholder="請輸入影片網址"
        onChange={(event) => setURL(event.target.value)}
      />
      
      <label>開課單位:</label>
      <input
        type="text"
        value={openUnit}
        placeholder="請輸入開課單位"
        onChange={(event) => setOpenUnit(event.target.value)}
      />
      
      <button onClick={addOpenCourse}>新增課程資訊</button>
    </div>
  );
}

export default OpencourseForm;
