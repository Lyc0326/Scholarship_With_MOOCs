import React, { useState } from "react";
import Pagination from "./Pagination";

function CourseTable({
  courseList,
  updatecourseField,
  setUpdatecourseField,
  updatecourseValue,
  setUpdatecourseValue,
  updateCourse,
  deleteCourse,
  searchCourse,
  setSearchCourse,
  currentPage,
  itemsPerPage,
  handlePageChange,
  gradeList,
}) {
  const [selectedRow, setSelectedRow] = useState(null);

  const handleSearchChange = (event) => {
    setSearchCourse(event.target.value);
    handlePageChange(1); // Reset to the first page on search
  };

  const filteredCourseList = courseList.filter((val) =>
    val.course.toLowerCase().includes(searchCourse.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCourses = filteredCourseList.slice(indexOfFirstItem, indexOfLastItem);

  const handleUpdateClick = (id, field, value) => {
    if (!id || !field || !value) {
      alert("Please fill in all fields");
      return;
    }
    updateCourse(id, field, value);
    setSelectedRow(null);
    setUpdatecourseField("");
    setUpdatecourseValue("");
  };

  const renderInputField = () => {
    switch (updatecourseField) {
      case "grade":
        return (
          <select value={updatecourseValue} onChange={(event) => setUpdatecourseValue(event.target.value)}>
            <option value="" disabled hidden>
              請選擇年級
            </option>
            {gradeList.map((grade) => (
              <option key={grade.grade_id} value={grade.grade_id}>{grade.grade}</option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type="text"
            placeholder="Value"
            value={updatecourseValue}
            onChange={(event) => setUpdatecourseValue(event.target.value)}
          />
        );
    }
  };

  return (
    <div className="courses">
      <div className="search">
        <input
          type="text"
          placeholder="請搜尋科目名稱"
          value={searchCourse}
          onChange={handleSearchChange}
        />
      </div>
      <table className="course-table">
        <thead>
          <tr>
            <th>年級</th>
            <th>科目代碼</th>
            <th>科目名稱</th>
            <th>更動</th>
          </tr>
        </thead>
        <tbody>
          {currentCourses.map((val, key) => (
            <tr key={key}>
              <td>{val.grade}</td>
              <td>{val.course_id}</td>
              <td>{val.course}</td>
              <td className="actions">
                {selectedRow === key ? (
                  <>
                    <select
                      value={updatecourseField}
                      onChange={(event) => setUpdatecourseField(event.target.value)}
                    >
                      <option value="" disabled hidden>
                        類別
                      </option>
                      <option value="grade">年級</option>
                      <option value="course">科目名稱</option>
                    </select>
                    {renderInputField()}
                    <div className="actions-row">
                      <button
                        className="update-button"
                        onClick={() => handleUpdateClick(val.grade_course_id, updatecourseField, updatecourseValue)}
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
                    <button className="no-button" onClick={() => deleteCourse(val.grade_course_id)}>刪除</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredCourseList.length}
        itemsPerPage={itemsPerPage}
        handlePageChange={handlePageChange}
      />
    </div>
  );
}

export default CourseTable;
