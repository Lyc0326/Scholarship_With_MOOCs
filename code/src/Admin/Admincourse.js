import "./Admincourse.css";
import { useState, useEffect } from "react";
import Axios from "axios";
import Header from "./header";
import SchoolageForm from "./SchoolageForm";
import SchoolageTable from "./SchoolageTable";
import GradeForm from "./GradeForm";
import GradeTable from "./GradeTable";
import CourseForm from "./CourseForm"; 
import CourseTable from "./CourseTable";
import LessonForm from "./LessonForm"; 
import LessonTable from "./LessonTable"; 
import OpenForm from "./OpenForm"; 
import OpenTable from "./OpenTable";

const SERVER_ADDRESS = "http://localhost:5000";

const AdminCourse = ({ setSubPage }) => {
    const [selectedTable, setSelectedTable] = useState("Schoolage");
  
    // Schoolage state variables
    const [schoolageList, setSchoolageList] = useState([]);
    const [searchSchoolage, setSearchSchoolage] = useState("");
  
    // Grade state variables
    const [gradeID, setgradeID] = useState("");
    const [grade, setgrade] = useState("");
    const [schoolageID, setschoolageID] = useState("");
    const [gradeList, setgradeList] = useState([]);
    const [updategradeField, setUpdategradeField] = useState("");
    const [updategradeValue, setUpdategradeValue] = useState("");
    const [searchGrade, setSearchGrade] = useState("");

    // Course state variables
    const [selectedGradeID, setSelectedGradeID] = useState("");
    const [courseID, setCourseID] = useState("");
    const [course, setCourse] = useState("");
    const [courseList, setCourseList] = useState([]);
    const [allGrades, setAllGrades] = useState([]);
    const [updatecourseField, setUpdatecourseField] = useState("");
    const [updatecourseValue, setUpdatecourseValue] = useState("");
    const [searchCourse, setSearchCourse] = useState("");
  
    // Lesson state variables
    const [chooseGradeID, setChooseGradeID] = useState("");
    const [selectedCourseID, setSelectedCourseID] = useState("");
    const [lessonID, setLessonID] = useState("");
    const [lesson, setLesson] = useState("");
    const [lessonList, setLessonList] = useState([]);
    const [everyGrades, setEveryGrades] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [updatelessonField, setUpdatelessonField] = useState("");
    const [updatelessonValue, setUpdatelessonValue] = useState("");
    const [searchLesson, setSearchLesson] = useState("");
  
    // Opencourse state variables
    const [takeGradeID, setTakeGradeID] = useState("");
    const [chooseCourseID, setChooseCourseID] = useState("");
    const [selectedLessonID, setSelectedLessonID] = useState("");
    const [videoID, setVideoID] = useState("");
    const [videoTime, setVideoTime] = useState("");
    const [url, setURL] = useState("");
    const [openUnit, setOpenUnit] = useState("");
    const [openCourseList, setOpenCourseList] = useState([]);
    const [wholeGrades, setWholeGrades] = useState([]);
    const [everyCourses, setEveryCourses] = useState([]);
    const [allLessons, setAllLessons] = useState([]);
    const [updateopenField, setUpdateopenField] = useState("");
    const [updateopenValue, setUpdateopenValue] = useState("");
    const [searchOpenCourse, setSearchOpenCourse] = useState("");

    // page
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
  
    const getSchoolages = () => {
      Axios.get(`${SERVER_ADDRESS}/schoolages`).then((response) => {
        setSchoolageList(response.data);
      });
    };
  
    const addSchoolage = (school_age) => {
      if (window.confirm(`Are you sure you want to add the grade with this?`)) {
      Axios.post(`${SERVER_ADDRESS}/createSchoolage`, { school_age }).then(() => {
        getSchoolages();
      });
      }
    };
  
    const updateSchoolage = (school_age, value) => {
      if (window.confirm(`Are you sure you want to update the grade with this?`)) {
      Axios.put(`${SERVER_ADDRESS}/updateSchoolage`, { school_age, value }).then(() => {
        getSchoolages();
      });
      }
    };
  
    const deleteSchoolage = (school_age) => {
      if (window.confirm(`Are you sure you want to delete the hospital with code ${school_age}?`)) {
        Axios.delete(`${SERVER_ADDRESS}/deleteSchoolage/${school_age}`).then(() => {
          getSchoolages();
        });
      }
    };
    //--------------------------------
    const addGrade = () => {
      if (window.confirm(`Are you sure you want to add the grade with this?`)) {
      Axios.post(`${SERVER_ADDRESS}/createGrade`, {
        school_age: schoolageID,
        grade_id: gradeID,
        grade: grade,
      }).then(() => {
        setschoolageID("");
        setgradeID("");
        setgrade("");
        getGrade();
      });
      }
    };
    
    const getGrade = () => {
      Axios.get(`${SERVER_ADDRESS}/grades`).then((response) => {
        setgradeList(response.data);
      });
    };
    
    const updateGrade = (id, field, value) => {
      if (window.confirm(`Are you sure you want to update the grade with this?`)) {
        Axios.put(`${SERVER_ADDRESS}/updateGrade`, {
          grade_id: id,
          field: field,
          value: value,
        }).then(() => {
          setgradeList(
            gradeList.map((val) => {
              return val['grade_id'] === id ? { ...val, [field]: value } : val;
            })
          );
        });
      }
    };
    
    const deleteGrade = (code) => {
      if (window.confirm(`Are you sure you want to delete the grade with code ${code}?`)) {
        Axios.delete(`${SERVER_ADDRESS}/deleteGrade/${code}`).then((response) => {
          setgradeList(
            gradeList.filter((val) => {
              return val['grade_id'] !== code;
            })
          );
        });
      }
    };
    //-------------------------------------------
    const addCourse = () => {
      if (window.confirm(`Are you sure you want to update the grade with this?`)) {
      Axios.post(`${SERVER_ADDRESS}/createCourse`, {
        grade_id: selectedGradeID,
        course_id: courseID,
        course: course,
      }).then(() => {
        setSelectedGradeID("");
        setCourseID("");
        setCourse("");
        getCourses();
      });
      }
    };
  
    const getCourses = () => {
      Axios.get(`${SERVER_ADDRESS}/courses`).then((response) => {
        setCourseList(response.data);
      });
    };
  
    const getGrades = () => {
      Axios.get(`${SERVER_ADDRESS}/grades`).then((response) => {
        setAllGrades(response.data);
      });
    };
  
    const updateCourse = (id, field, value) => {
      if (window.confirm(`Are you sure you want to update the course with this?`)) {
        Axios.put(`${SERVER_ADDRESS}/updateCourse`, {
          grade_course_id: id,
          field: field,
          value: value,
        }).then(() => {
          setCourseList(
            courseList.map((val) => {
              return val['grade_course_id'] === id ? { ...val, [field]: value } : val;
            })
          );
        });
      }
    };
  
    const deleteCourse = (id) => {
      if (window.confirm(`Are you sure you want to delete the course with id ${id}?`)) {
        Axios.delete(`${SERVER_ADDRESS}/deleteCourse/${id}`).then((response) => {
          setCourseList(
            courseList.filter((val) => {
              return val['grade_course_id'] !== id;
            })
          );
        });
      }
    };
  
    //--------------------------------
    const addLesson = () => {
      if (window.confirm(`Are you sure you want to add the lesson with this?`)) {
      Axios.post(`${SERVER_ADDRESS}/createLesson`, {
        grade_id: chooseGradeID,
        course_id: selectedCourseID,
        lesson_id: lessonID,
        lesson: lesson,
      }).then(() => {
        setChooseGradeID("");
        setSelectedCourseID("");
        setLessonID("");
        setLesson("");
        getLessons();
      });
      }
    };
  
    const getLessons = () => {
      Axios.get(`${SERVER_ADDRESS}/lessons`).then((response) => {
        setLessonList(response.data);
      }).catch(error => {
        console.error("Error fetching lessons:", error);
      });
    };
  
    const getsGrades = () => {
      Axios.get(`${SERVER_ADDRESS}/grades`).then((response) => {
        setEveryGrades(response.data);
      }).catch(error => {
        console.error("Error fetching grades:", error);
      });
    };
  
    const getsCourses = () => {
      Axios.get(`${SERVER_ADDRESS}/lessoncourses`).then((response) => {
        setAllCourses(response.data);
      }).catch(error => {
        console.error("Error fetching courses:", error);
      });
    };
  
    const updateLesson = (id, field, value) => {
      if (window.confirm(`Are you sure you want to update the lesson with this?`)) {
        Axios.put(`${SERVER_ADDRESS}/updateLesson`, {
          grade_course_lesson_id: id,
          field: field,
          value: value,
        }).then(() => {
          setLessonList(
            lessonList.map((val) => {
              return val['grade_course_lesson_id'] === id ? { ...val, [field]: value } : val;
            })
          );
        });
      }
    };
  
    const deleteLesson = (id) => {
      if (window.confirm(`Are you sure you want to delete the lesson with id ${id}?`)) {
        Axios.delete(`${SERVER_ADDRESS}/deleteLesson/${id}`).then((response) => {
          setLessonList(
            lessonList.filter((val) => {
              return val['grade_course_lesson_id'] !== id;
            })
          );
        });
      }
    };
  
    //-----------------------------------
    const addOpenCourse = () => {
      if (window.confirm(`Are you sure you want to add the open course with this?`)) {
      Axios.post(`${SERVER_ADDRESS}/createOpenCourse`, {
        grade_id: takeGradeID,
        course_id: chooseCourseID,
        lesson_id: selectedLessonID,
        video_id: videoID,
        video_time: videoTime,
        url: url,
        開課單位: openUnit,
      }).then(() => {
        setTakeGradeID("");
        setChooseCourseID("");
        setSelectedLessonID("");
        setVideoID("");
        setVideoTime("");
        setURL("");
        setOpenUnit("");
        getOpenCourses();
      });
      }
    };
  
    const getOpenCourses = () => {
      Axios.get(`${SERVER_ADDRESS}/open_courses`).then((response) => {
        setOpenCourseList(response.data);
      }).catch(error => {
        console.error("Error fetching open courses:", error);
      });
    };
  
    const gotGrades = () => {
      Axios.get(`${SERVER_ADDRESS}/grades`).then((response) => {
        setWholeGrades(response.data);
      }).catch(error => {
        console.error("Error fetching grades:", error);
      });
    };
  
    const gotCourses = () => {
      Axios.get(`${SERVER_ADDRESS}/opencourses`).then((response) => {
        setEveryCourses(response.data);
      }).catch(error => {
        console.error("Error fetching courses:", error);
      });
    };
  
    const getsLessons = () => {
      Axios.get(`${SERVER_ADDRESS}/openlessons`).then((response) => {
        setAllLessons(response.data);
      }).catch(error => {
        console.error("Error fetching lessons:", error);
      });
    };
  
    const updateOpenCourse = (id, field, value) => {
      if (window.confirm(`Are you sure you want to update the open course with this?`)) {
        Axios.put(`${SERVER_ADDRESS}/updateOpenCourse`, {
          grade_video_id: id,
          field: field,
          value: value,
        }).then(() => {
          setOpenCourseList(
            openCourseList.map((val) => {
              return val['grade_video_id'] === id ? { ...val, [field]: value } : val;
            })
          );
        });
      }
    };
  
    const deleteOpenCourse = (id) => {
      if (window.confirm(`Are you sure you want to delete the open course with id ${id}?`)) {
        Axios.delete(`${SERVER_ADDRESS}/deleteOpenCourse/${id}`).then((response) => {
          setOpenCourseList(
            openCourseList.filter((val) => {
              return val['grade_video_id'] !== id;
            })
          );
        });
      }
    };
    
    //--------------------------------------
    const handlePageChange = (pageNumber) => {
      setCurrentPage(pageNumber);
    };

    useEffect(() => {
      if (selectedTable === "Schoolage") {
        getSchoolages();
      } else if (selectedTable === "Grade") {
        getGrade();
      } else if (selectedTable === "Course"){
        getCourses();
        getGrades();
      } else if (selectedTable === "Lesson"){
        getLessons();
        getsGrades();
        getsCourses();
      } else {
        getOpenCourses();
        gotGrades();
        gotCourses();
        getsLessons();  
      }
    }, [selectedTable]);
  
    return (
      <div className="admin-course">
        <Header setSelectedTable={setSelectedTable} />
        {selectedTable === "Schoolage" ? (
            <>
            <SchoolageForm addSchoolage={addSchoolage} />
            <SchoolageTable
              SchoolageList={schoolageList}
              updateSchoolage={updateSchoolage}
              deleteSchoolage={deleteSchoolage}
              searchSchoolage={searchSchoolage}
              setSearchSchoolage={setSearchSchoolage}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              handlePageChange={handlePageChange}
            />
          </>
          ) : selectedTable === "Grade" ? (
            <>
            <GradeForm
              gradeID={gradeID}
              grade={grade}
              schoolageID={schoolageID}
              setgradeID={setgradeID}
              setgrade={setgrade}
              setschoolageID={setschoolageID}
              addGrade={addGrade}
            />
            <GradeTable
              gradeList={gradeList}
              updategradeField={updategradeField}
              setUpdategradeField={setUpdategradeField}
              updategradeValue={updategradeValue}
              setUpdategradeValue={setUpdategradeValue}
              updateGrade={updateGrade}
              deleteGrade={deleteGrade}
              searchGrade={searchGrade}
              setSearchGrade={setSearchGrade}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              handlePageChange={handlePageChange}
            />
          </>
          ) : selectedTable === "Course" ? (
            <>
            <CourseForm
              selectedGradeID={selectedGradeID}
              courseID={courseID}
              course={course}
              setSelectedGradeID={setSelectedGradeID}
              setCourseID={setCourseID}
              setCourse={setCourse}
              addCourse={addCourse}
              gradeList={allGrades}
            />
            <CourseTable
              courseList={courseList}
              updatecourseField={updatecourseField}
              setUpdatecourseField={setUpdatecourseField}
              updatecourseValue={updatecourseValue}
              setUpdatecourseValue={setUpdatecourseValue}
              updateCourse={updateCourse}
              deleteCourse={deleteCourse}
              searchCourse={searchCourse}
              setSearchCourse={setSearchCourse}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              handlePageChange={handlePageChange}
              gradeList={allGrades}
            />
          </>
          ) : selectedTable === "Lesson" ? (
            <>
            <LessonForm
              chooseGradeID={chooseGradeID}
              selectedCourseID={selectedCourseID}
              lessonID={lessonID}
              lesson={lesson}
              setChooseGradeID={setChooseGradeID}
              setSelectedCourseID={setSelectedCourseID}
              setLessonID={setLessonID}
              setLesson={setLesson}
              addLesson={addLesson}
              gradeList={everyGrades}
              courseList={allCourses}
            />
            <LessonTable
              lessonList={lessonList}
              updatelessonField={updatelessonField}
              setUpdatelessonField={setUpdatelessonField}
              updatelessonValue={updatelessonValue}
              setUpdatelessonValue={setUpdatelessonValue}
              updateLesson={updateLesson}
              deleteLesson={deleteLesson}
              searchLesson={searchLesson}
              setSearchLesson={setSearchLesson}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              handlePageChange={handlePageChange}
              gradeList={everyGrades}
              courseList={allCourses}
            />
          </>
          ) : (
            <>
            <OpenForm
              takeGradeID={takeGradeID}
              chooseCourseID={chooseCourseID}
              selectedLessonID={selectedLessonID}
              videoID={videoID}
              videoTime={videoTime}
              url={url}
              openUnit={openUnit}
              setTakeGradeID={setTakeGradeID}
              setChooseCourseID={setChooseCourseID}
              setSelectedLessonID={setSelectedLessonID}
              setVideoID={setVideoID}
              setVideoTime={setVideoTime}
              setURL={setURL}
              setOpenUnit={setOpenUnit}
              addOpenCourse={addOpenCourse}
              gradeList={wholeGrades}
              courseList={everyCourses}
              lessonList={allLessons}
            />
            <OpenTable
              openCourseList={openCourseList}
              updateopenField={updateopenField}
              setUpdateopenField={setUpdateopenField}
              updateopenValue={updateopenValue}
              setUpdateopenValue={setUpdateopenValue}
              updateOpenCourse={updateOpenCourse}
              deleteOpenCourse={deleteOpenCourse}
              searchOpenCourse={searchOpenCourse}
              setSearchOpenCourse={setSearchOpenCourse}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              handlePageChange={handlePageChange}
              gradeList={wholeGrades}
              courseList={everyCourses}
              lessonList={allLessons}
            />
          </>
        )}
        <button className="back-button" onClick={() => setSubPage('admin')}>返回</button>
      </div>
    );
  }
export default AdminCourse;
