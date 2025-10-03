import React, { useState, useEffect } from "react";
import Axios from "axios";
import Pagination from "./Pagination";

const SERVER_ADDRESS = "http://localhost:5000";

function GradeTable({
  gradeList,
  updateGrade,
  deleteGrade,
  searchGrade,
  setSearchGrade,
  currentPage,
  itemsPerPage,
  handlePageChange,
}) {
  const [schoolageOptions, setSchoolageOptions] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [updateField, setUpdateField] = useState("");
  const [updateValue, setUpdateValue] = useState("");

  useEffect(() => {
    Axios.get(`${SERVER_ADDRESS}/schoolages`)
      .then((response) => {
        setSchoolageOptions(response.data.map((Schoolage) => Schoolage["school_age"]));
      })
      .catch((error) => {
        console.error("Error fetching Schoolage types:", error);
      });
  }, []);

  const handleSearchChange = (event) => {
    setSearchGrade(event.target.value);
    handlePageChange(1); // Reset to the first page on search
  };

  const filteredGradeList = gradeList.filter((val) =>
    val["grade"].toLowerCase().includes(searchGrade.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentGrade = filteredGradeList.slice(indexOfFirstItem, indexOfLastItem);

  const handleUpdateClick = (grade_id) => {
    if (!grade_id || !updateField || !updateValue) {
      alert("Please fill in all fields");
      return;
    }
    updateGrade(grade_id, updateField, updateValue);
    setSelectedRow(null);
    setUpdateField("");
    setUpdateValue("");
  };

  const renderInputField = () => {
    switch (updateField) {
      case "school_age":
        return (
          <select value={updateValue} onChange={(event) => setUpdateValue(event.target.value)}>
            <option value="" disabled hidden>
              請選擇
            </option>
            {schoolageOptions.map((option, index) => (
              <option key={index} value={option}>{option}</option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type="text"
            placeholder="Value"
            value={updateValue}
            onChange={(event) => setUpdateValue(event.target.value)}
          />
        );
    }
  };

  return (
    <div className="grades">
      <div className="search">
        <input
          type="text"
          placeholder="請搜尋年級名稱"
          value={searchGrade}
          onChange={handleSearchChange}
        />
      </div>
      <table className="grade-table">
        <thead>
          <tr>
            <th>年齡層</th>
            <th>年級代碼</th>
            <th>年級名稱</th>
            <th>更動</th>
          </tr>
        </thead>
        <tbody>
          {currentGrade.map((val, key) => (
            <tr key={key}>
              <td>{val["school_age"]}</td>
              <td>{val["grade_id"]}</td>
              <td>{val["grade"]}</td>
              <td className="actions">
                {selectedRow === key ? (
                  <>
                    <select
                      value={updateField}
                      onChange={(event) => setUpdateField(event.target.value)}
                    >
                      <option value="" disabled hidden>
                        類別
                      </option>
                      <option value="school_age">年齡層</option>
                      <option value="grade">年級名稱</option>
                    </select>
                    {renderInputField()}
                    <div className="actions-row">
                      <button
                        className="update-button"
                        onClick={() => handleUpdateClick(val["grade_id"])}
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
                    <button className="no-button" onClick={() => deleteGrade(val["grade_id"])}>刪除</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredGradeList.length}
        itemsPerPage={itemsPerPage}
        handlePageChange={handlePageChange}
      />
    </div>
  );
}

export default GradeTable;
