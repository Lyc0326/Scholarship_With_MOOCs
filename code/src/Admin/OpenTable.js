import React, { useState } from "react";
import Pagination from "./Pagination";

function OpencourseTable({
  openCourseList,
  updateopenField,
  setUpdateopenField,
  updateopenValue,
  setUpdateopenValue,
  updateOpenCourse,
  deleteOpenCourse,
  searchOpenCourse,
  setSearchOpenCourse,
  currentPage,
  itemsPerPage,
  handlePageChange,
  gradeList,
  courseList,
  lessonList,
}) {
  const [selectedRow, setSelectedRow] = useState(null);

  const handleSearchChange = (event) => {
    setSearchOpenCourse(event.target.value);
    handlePageChange(1); // Reset to the first page on search
  };

  const filteredOpenCourseList = openCourseList.filter((val) =>
    val.lesson.toLowerCase().includes(searchOpenCourse.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOpenCourses = filteredOpenCourseList.slice(indexOfFirstItem, indexOfLastItem);

  const handleUpdateClick = (id, field, value) => {
    if (!id || !field || !value) {
      alert("Please fill in all fields");
      return;
    }
    updateOpenCourse(id, field, value);
    setSelectedRow(null);
    setUpdateopenField("");
    setUpdateopenValue("");
  };

  const renderInputField = () => {
    switch (updateopenField) {
      case "grade_id":
        return (
          <select value={updateopenValue} onChange={(event) => setUpdateopenValue(event.target.value)}>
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
          <select value={updateopenValue} onChange={(event) => setUpdateopenValue(event.target.value)}>
            <option value="" disabled hidden>
              請選擇科目
            </option>
            {courseList.map((course) => (
              <option key={course.course_id} value={course.course_id}>{course.course}</option>
            ))}
          </select>
        );
      case "lesson_id":
        return (
          <select value={updateopenValue} onChange={(event) => setUpdateopenValue(event.target.value)}>
            <option value="" disabled hidden>
              請選擇單元
            </option>
            {lessonList.map((lesson) => (
              <option key={lesson.lesson_id} value={lesson.lesson_id}>{lesson.lesson}</option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type="text"
            placeholder="Value"
            value={updateopenValue}
            onChange={(event) => setUpdateopenValue(event.target.value)}
          />
        );
    }
  };

  return (
    <div className="open-courses">
      <div className="search">
        <input
          type="text"
          placeholder="請搜尋單元名稱"
          value={searchOpenCourse}
          onChange={handleSearchChange}
        />
      </div>
      <table className="open-course-table">
        <thead>
          <tr>
            <th>年級</th>
            <th>科目名稱</th>
            <th>單元名稱</th>
            <th>影片時長</th>
            <th>影片網址</th>
            <th>開課單位</th>
            <th>更動</th>
          </tr>
        </thead>
        <tbody>
          {currentOpenCourses.map((val, key) => (
            <tr key={key}>
              <td>{val.grade}</td>
              <td>{val.course}</td>
              <td>{val.lesson}</td>
              <td>{val.video_time}</td>
              <td>{val.url}</td>
              <td>{val.開課單位}</td>
              <td className="actions">
                {selectedRow === key ? (
                  <>
                    <select
                      value={updateopenField}
                      onChange={(event) => setUpdateopenField(event.target.value)}
                    >
                      <option value="" disabled hidden>
                        類別
                      </option>
                      <option value="grade_id">年級</option>
                      <option value="course_id">科目名稱</option>
                      <option value="lesson_id">單元名稱</option>
                      <option value="video_time">影片時長</option>
                      <option value="url">影片網址</option>
                      <option value="開課單位">開課單位</option>
                    </select>
                    {renderInputField()}
                    <div className="actions-row">
                      <button
                        className="update-button"
                        onClick={() => handleUpdateClick(val.grade_video_id, updateopenField, updateopenValue)}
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
                    <button className="no-button" onClick={() => deleteOpenCourse(val.grade_video_id)}>刪除</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredOpenCourseList.length}
        itemsPerPage={itemsPerPage}
        handlePageChange={handlePageChange}
      />
    </div>
  );
}

export default OpencourseTable;
