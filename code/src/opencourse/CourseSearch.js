import React, { useState, useEffect } from 'react';
import './CourseSearch.css';
import Header from './Header';

const CourseSearch = ({ setPage }) => {
    const [schoolLevels, setSchoolLevels] = useState([]);
    const [grades, setGrades] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [units, setUnits] = useState([]);
    const [details, setDetails] = useState([]);

    const [selectedSchoolLevel, setSelectedSchoolLevel] = useState('');
    const [selectedGrade, setSelectedGrade] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedUnit, setSelectedUnit] = useState('');

    useEffect(() => {
        fetch('http://localhost:5000/api/school-levels')
            .then(response => response.json())
            .then(data => {
                console.log('Fetched school levels:', data);
                setSchoolLevels(data);
            })
            .catch(error => console.error('Error fetching school levels:', error));
    }, []);

    useEffect(() => {
        if (selectedSchoolLevel) {
            fetch(`http://localhost:5000/api/grades/${selectedSchoolLevel}`)
                .then(response => response.json())
                .then(data => {
                    console.log(`Fetched grades for school level ${selectedSchoolLevel}:`, data);
                    setGrades(data);
                })
                .catch(error => console.error('Error fetching grades:', error));
        }
    }, [selectedSchoolLevel]);

    useEffect(() => {
        if (selectedGrade) {
            fetch(`http://localhost:5000/api/subjects/${selectedGrade}`)
                .then(response => response.json())
                .then(data => {
                    console.log(`Fetched subjects for grade ${selectedGrade}:`, data);
                    setSubjects(data);
                })
                .catch(error => console.error('Error fetching subjects:', error));
        }
    }, [selectedGrade]);

    useEffect(() => {
        if (selectedSubject) {
            fetch(`http://localhost:5000/api/units/${selectedGrade}/${selectedSubject}`)
                .then(response => response.json())
                .then(data => {
                    console.log(`Fetched units for grade ${selectedGrade} and subject ${selectedSubject}:`, data);
                    setUnits(data);
                })
                .catch(error => console.error('Error fetching units:', error));
        }
    }, [selectedSubject, selectedGrade]);

    const handleSearch = () => {
        if (selectedGrade && selectedSubject && selectedUnit) {
            fetch(`http://localhost:5000/api/details/${selectedGrade}/${selectedSubject}/${selectedUnit}`)
                .then(response => response.json())
                .then(data => {
                    console.log(`Fetched details for grade ${selectedGrade}, subject ${selectedSubject}, and unit ${selectedUnit}:`, data);
                    setDetails(data);
                })
                .catch(error => console.error('Error fetching details:', error));
        }
    };

    const handleClear = () => {
        setSelectedSchoolLevel('');
        setSelectedGrade('');
        setSelectedSubject('');
        setSelectedUnit('');
        setDetails([]);
    };

    return (
        <div className="course-search-container">
            <Header setPage={setPage} />
            <div className="filter-form">
                <p className="note"><span>*</span>為必填選項</p>
                <div>
                    <label className="required-label">學齡層</label>
                    <select value={selectedSchoolLevel} onChange={e => setSelectedSchoolLevel(e.target.value)}>
                        <option value="">請選擇學齡層</option>
                        {schoolLevels.map(level => (
                            <option key={level.school_age} value={level.school_age}>{level.school_age}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="required-label">年級</label>
                    <select value={selectedGrade} onChange={e => setSelectedGrade(e.target.value)} disabled={!selectedSchoolLevel}>
                        <option value="">請選擇年級</option>
                        {grades.map(grade => (
                            <option key={grade.grade_id} value={grade.grade_id}>{grade.grade}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="required-label">科目</label>
                    <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} disabled={!selectedGrade}>
                        <option value="">請選擇科目</option>
                        {subjects.map(subject => (
                            <option key={subject.course_id} value={subject.course_id}>{subject.course}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="required-label">單元</label>
                    <select value={selectedUnit} onChange={e => setSelectedUnit(e.target.value)} disabled={!selectedSubject}>
                        <option value="">請選擇單元</option>
                        {units.map(unit => (
                            <option key={unit.lesson_id} value={unit.lesson_id}>{unit.lesson}</option>
                        ))}
                    </select>
                </div>
                <div className="buttons">
                    <button className="clear-button" onClick={handleClear}>清除</button>
                    <button className="submit-button" onClick={handleSearch}>確認</button>
                </div>
                <div>
                    {details.length > 0 && (
                        <div className="details-section">
                            <h2>影片資訊列表：</h2>
                            <ul className="details-list">
                                {details.map(detail => (
                                    <li key={detail.video_id}>
                                        <p>影片編號：{detail.video_id}</p>
                                        <p>影片時長：{detail.video_time}</p>
                                        <p>網址：<a href={detail.url} target="_blank" rel="noopener noreferrer">{detail.url}</a></p>
                                        <p>開課單位：{detail.開課單位}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CourseSearch;
