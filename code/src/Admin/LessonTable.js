import React, { useState } from "react";
import Pagination from "./Pagination";

function LessonTable({
  lessonList,
  updatelessonField,
  setUpdatelessonField,
  updatelessonValue,
  setUpdatelessonValue,
  updateLesson,
  deleteLesson,
  searchLesson,
  setSearchLesson,
  currentPage,
  itemsPerPage,
  handlePageChange,
  gradeList,
  courseList,
}) {
  const [selectedRow, setSelectedRow] = useState(null);

  const handleSearchChange = (event) => {
    setSearchLesson(event.target.value);
    handlePageChange(1); // Reset to the first page on search
  };

  const filteredLessonList = lessonList.filter((val) =>
    val.lesson.toLowerCase().includes(searchLesson.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLessons = filteredLessonList.slice(indexOfFirstItem, indexOfLastItem);

  const handleUpdateClick = (id, field, value) => {
    if (!id || !field || !value) {
      alert("Please fill in all fields");
      return;
    }
    updateLesson(id, field, value);
    setSelectedRow(null);
    setUpdatelessonField("");
    setUpdatelessonValue("");
  };

  const renderInputField = () => {
    switch (updatelessonField) {
      case "grade_id":
        return (
          <select value={updatelessonValue} onChange={(event) => setUpdatelessonValue(event.target.value)}>
            <option value="" disabled hidden>
              請選擇年級
            </option>
            {gradeList.map((grade) => (
              <option key={grade.grade_id} value={grade.grade_id}>{grade.grade}</option>
            ))}
          </select>
        );
      case "course_id":
        return (
          <select value={updatelessonValue} onChange={(event) => setUpdatelessonValue(event.target.value)}>
            <option value="" disabled hidden>
              請選擇科目
            </option>
            {courseList.map((course) => (
              <option key={course.course_id} value={course.course_id}>{course.course}</option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type="text"
            placeholder="Value"
            value={updatelessonValue}
            onChange={(event) => setUpdatelessonValue(event.target.value)}
          />
        );
    }
  };

  return (
    <div className="lessons">
      <div className="search">
        <input
          type="text"
          placeholder="請搜尋單元名稱"
          value={searchLesson}
          onChange={handleSearchChange}
        />
      </div>
      <table className="lesson-table">
        <thead>
          <tr>
            <th>年級</th>
            <th>科目名稱</th>
            <th>單元代碼</th>
            <th>單元名稱</th>
            <th>更動</th>
          </tr>
        </thead>
        <tbody>
          {currentLessons.map((val, key) => (
            <tr key={key}>
              <td>{val.grade}</td>
              <td>{val.course}</td>
              <td>{val.lesson_id}</td>
              <td>{val.lesson}</td>
              <td className="actions">
                {selectedRow === key ? (
                  <>
                    <select
                      value={updatelessonField}
                      onChange={(event) => setUpdatelessonField(event.target.value)}
                    >
                      <option value="" disabled hidden>
                        類別
                      </option>
                      <option value="grade_id">年級</option>
                      <option value="course_id">科目名稱</option>
                      <option value="lesson">單元名稱</option>
                    </select>
                    {renderInputField()}
                    <div className="actions-row">
                      <button
                        className="update-button"
                        onClick={() => handleUpdateClick(val.grade_course_lesson_id, updatelessonField, updatelessonValue)}
                      >
                        更新
                      </button>
                      <button className="cancel-button" onClick={() => setSelectedRow(null)}>
                        取消
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button className="edit-button" onClick={() => setSelectedRow(key)}>編輯</button>
                    <button className="no-button" onClick={() => deleteLesson(val.grade_course_lesson_id)}>刪除</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredLessonList.length}
        itemsPerPage={itemsPerPage}
        handlePageChange={handlePageChange}
      />
    </div>
  );
}

export default LessonTable;
