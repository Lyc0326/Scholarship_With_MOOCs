import React, { useState } from "react";
import Pagination from "./Pagination";

function SchoolageTable({
  SchoolageList,
  updateSchoolage,
  deleteSchoolage,
  searchSchoolage,
  setSearchSchoolage,
  currentPage,
  itemsPerPage,
  handlePageChange,
}) {
  const [selectedRow, setSelectedRow] = useState(null);
  const [updateValue, setUpdateValue] = useState("");

  const handleSearchChange = (event) => {
    setSearchSchoolage(event.target.value);
    handlePageChange(1); // Reset to the first page on search
  };

  const filteredSchoolageList = SchoolageList.filter((val) =>
    val.school_age.toLowerCase().includes(searchSchoolage.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSchoolage = filteredSchoolageList.slice(indexOfFirstItem, indexOfLastItem);

  const handleUpdateClick = (school_age, value) => {
    if (value === "") {
      value = null;
    }
    updateSchoolage(school_age, value);
    setSelectedRow(null);
    setUpdateValue("");
  };

  const handleRowSelect = (key, school_age) => {
    setSelectedRow(key);
    setUpdateValue(school_age); // 這裡設置要更新的值
  };

  return (
    <div className="schoolage">
      <div className="search">
        <input
          type="text"
          placeholder="請搜尋學齡層"
          value={searchSchoolage}
          onChange={handleSearchChange}
        />
      </div>

      <table className="schoolage-table">
        <thead>
          <tr>
            <th>學齡層</th>
            <th>更動</th>
          </tr>
        </thead>
        <tbody>
          {currentSchoolage.map((val, key) => (
            <tr key={key}>
              <td>{val.school_age}</td>
              <td className="actions">
                {selectedRow === key ? (
                  <>
                    <input
                      type="text"
                      placeholder="Value"
                      value={updateValue}
                      onChange={(event) => setUpdateValue(event.target.value)}
                    />
                    <div className="actions-row">
                      <button
                        className="update-button"
                        onClick={() => handleUpdateClick(val.school_age, updateValue)}
                      >
                        更新
                      </button>
                      <button className="delete-button" onClick={() => deleteSchoolage(val.school_age)}>
                        刪除
                      </button>
                    </div>
                  </>
                ) : (
                  <button className="edit-button" onClick={() => handleRowSelect(key, val.school_age)}>編輯</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredSchoolageList.length}
        itemsPerPage={itemsPerPage}
        handlePageChange={handlePageChange}
      />
    </div>
  );
}

export default SchoolageTable;
