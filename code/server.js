const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const path = require('path'); // 引入 path 模組
const port = 5000;

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'scholarship'
};

app.use(express.static(path.join(__dirname, 'build'))); // 提供 React 應用的靜態文件

let db;

const connectToDatabase = async () => {
  try {
    db = await mysql.createConnection(dbConfig);
    console.log('Connected to the database');
  } catch (err) {
    console.error('Error connecting to the database: ', err);
  }
};

connectToDatabase();

//給年齡層
app.get('/api/age-groups', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [ageGroups] = await connection.query("SELECT Age FROM age");
    res.json(ageGroups.map(row => row.Age));
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

//city
app.get('/api/cities', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [cities] = await connection.query("SELECT City FROM city");
    res.json(cities.map(row => row.City));
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

//依照年齡層條件 rerutn 年級
app.post('/api/grades', async (req, res) => {
  const { ageGroup } = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [age] = await connection.query("SELECT Age_ID FROM age WHERE Age = ?", [ageGroup]);
    if (age.length === 0) {
      return res.status(404).json({ error: 'Age group not found' });
    }
    const ageId = age[0].Age_ID;

    const [grades] = await connection.query("SELECT Grade FROM grade WHERE Age_ID = ?", [ageId]);
    res.json(grades.map(row => row.Grade));
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

// return school
app.post('/api/schools', async (req, res) => {
  const { ageGroup, city } = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [age] = await connection.query("SELECT Age_ID FROM age WHERE Age = ?", [ageGroup]);
    if (age.length === 0) {
      return res.status(404).json({ error: 'Age group not found' });
    }
    const ageId = age[0].Age_ID;

    let cityId = null;
    if (city) {
      const [cityResult] = await connection.query("SELECT SchCity_ID FROM schcity WHERE SchCity = ?", [city]);
      if (cityResult.length === 0) {
        return res.status(404).json({ error: 'School city not found' });
      }
      cityId = cityResult[0].SchCity_ID;
    }

    let query = "SELECT School FROM school WHERE Age_ID = ?";
    const queryParams = [ageId];

    if (cityId) {
      query += " AND SchCity_ID = ?";
      queryParams.push(cityId);
    }

    const [schools] = await connection.query(query, queryParams);
    res.json(schools.map(row => row.School));
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

// return site
app.get('/api/residence-districts', async (req, res) => {
  const { city } = req.query;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [cityResult] = await connection.query("SELECT City_ID FROM city WHERE City = ?", [city]);
    if (cityResult.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }
    const cityId = cityResult[0].City_ID;

    const [districts] = await connection.query("SELECT Site FROM site WHERE City_ID = ?", [cityId]);
    res.json(districts.map(row => row.Site));
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

// 依照篩選條件 return 獎學金
app.post('/api/scholarships', async (req, res) => {
  const filters = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    console.log('Received filters:', filters);

    let query = `
      SELECT * FROM scholarship WHERE 1 = 1
    `;

    const queryParams = [];

    if (filters.ageGroup && filters.ageGroup !== '不限') {
      query += ' AND (Age_ID = (SELECT Age_ID FROM age WHERE Age = ?) OR Age_ID = (SELECT Age_ID FROM age WHERE Age = "不限"))';
      queryParams.push(filters.ageGroup);
    }

    if (filters.schoolCity && filters.schoolCity !== '不限') {
      query += ' AND (SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = ?) OR SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = "不限"))';
      queryParams.push(filters.schoolCity);
    }

    if (filters.school && filters.school !== '不限') {
      query += ` AND (School_ID IN (SELECT School_ID FROM school WHERE School = ? AND SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = ?) AND Age_ID = (SELECT Age_ID FROM age WHERE Age = ?)) OR School_ID IN (SELECT School_ID FROM school WHERE School = "不限"))`;
      queryParams.push(filters.school, filters.schoolCity, filters.ageGroup);
    } else if (filters.schoolCity && filters.schoolCity !== '不限') {
      query += ` AND (SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = ?) OR SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = "不限"))`;
      queryParams.push(filters.schoolCity);
    }

    if (filters.residenceCity && filters.residenceCity !== '不限') {
      query += ' AND (City_ID = (SELECT City_ID FROM city WHERE City = ?) OR City_ID = (SELECT City_ID FROM city WHERE City = "不限"))';
      queryParams.push(filters.residenceCity);
    }

    if (filters.residenceDistrict && filters.residenceDistrict !== '不限') {
      query += ' AND (Site_ID = (SELECT Site_ID FROM site WHERE Site = ? AND City_ID = (SELECT City_ID FROM city WHERE City = ?)) OR Site_ID = (SELECT Site_ID FROM site WHERE Site = "不限"))';
      queryParams.push(filters.residenceDistrict, filters.residenceCity);
    }

    if (filters.ageGroup === '高中職' || filters.ageGroup === '大專院校') {
      query += ' AND Grade_ID = (SELECT Grade_ID FROM grade WHERE Grade = ?)';
      queryParams.push(filters.grade);
    }

    if (filters.semGrade && filters.semGrade !== '不限') {
      if (filters.semGrade === '90以上') {
        query += ' AND (學期成績 >= 90 OR 學期成績 = "不限")';
      } else if (filters.semGrade === '80~89') {
        query += ' AND (學期成績 >= 80 AND 學期成績 < 90 OR 學期成績 = "不限")';
      } else if (filters.semGrade === '70~79') {
        query += ' AND (學期成績 >= 70 AND 學期成績 < 80 OR 學期成績 = "不限")';
      } else if (filters.semGrade === '60~69') {
        query += ' AND (學期成績 >= 60 AND 學期成績 < 70 OR 學期成績 = "不限")';
      }
    }

    if (filters.conGrade && filters.conGrade !== '不限') {
      if (filters.conGrade === '90以上') {
        query += ' AND (操行成績 >= 90 OR 操行成績 = "不限")';
      } else if (filters.conGrade === '80~89') {
        query += ' AND (操行成績 >= 80 AND 操行成績 < 90 OR 操行成績 = "不限")';
      } else if (filters.conGrade === '70~79') {
        query += ' AND (操行成績 >= 70 AND 操行成績 < 80 OR 操行成績 = "不限")';
      } else if (filters.conGrade === '60~69') {
        query += ' AND (操行成績 >= 60 AND 操行成績 < 70 OR 操行成績 = "不限")';
      }
    }

    if (filters.sportGrade && filters.sportGrade !== '不限') {
      if (filters.sportGrade === '90以上') {
        query += ' AND (體育成績 >= 90 OR 體育成績 = "不限")';
      } else if (filters.sportGrade === '80~89') {
        query += ' AND (體育成績 >= 80 AND 體育成績 < 90 OR 體育成績 = "不限")';
      } else if (filters.sportGrade === '70~79') {
        query += ' AND (體育成績 >= 70 AND 體育成績 < 80 OR 體育成績 = "不限")';
      } else if (filters.sportGrade === '60~69') {
        query += ' AND (體育成績 >= 60 AND 體育成績 < 70 OR 體育成績 = "不限")';
      }
    }

    const specialStatusConditions = [];
    if (filters.specialStatus && filters.specialStatus.includes('體育生')) {
      specialStatusConditions.push('體育生 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('特殊才藝')) {
      specialStatusConditions.push('特殊才藝 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('清寒生')) {
      specialStatusConditions.push('清寒生 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('原住民')) {
      specialStatusConditions.push('原住民 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('新住民')) {
      specialStatusConditions.push('新住民 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('單親子女')) {
      specialStatusConditions.push('單親子女 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('特殊教育生')) {
      specialStatusConditions.push('特殊教育生 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('在職生')) {
      specialStatusConditions.push('在職生 = 1');
    }

    if (specialStatusConditions.length > 0) {
      query += ` AND (${specialStatusConditions.join(' OR ')})`;
    }

    console.log('Final query:', query);
    console.log('Query parameters:', queryParams);

    const [scholarships] = await connection.query(query, queryParams);
    res.json(scholarships);
  } catch (error) {
    console.error('Error fetching scholarships:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

//login api
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query('SELECT * FROM admin WHERE username = ? AND password = ?', [username, password]);
    if (results.length > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Invalid username or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Database query error' });
  } finally {
    await connection.end();
  }
});

//opencourse api

//拿學齡層
app.get('/api/school-levels', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query('SELECT * FROM 學齡層');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await connection.end();
  }
});

app.get('/api/grades/:schoolAge', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query('SELECT * FROM 年級 WHERE school_age = ?', [req.params.schoolAge]);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await connection.end();
  }
});

app.get('/api/subjects/:gradeId', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query(`
      SELECT course.course_id, course.course
      FROM grade_course
      JOIN course ON grade_course.course_id = course.course_id
      WHERE grade_course.grade_id = ?
    `, [req.params.gradeId]);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await connection.end();
  }
});

app.get('/api/units/:gradeId/:courseId', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query(`
      SELECT lesson.lesson_id, lesson.lesson
      FROM grade_course_lesson
      JOIN lesson ON grade_course_lesson.lesson_id = lesson.lesson_id
      WHERE grade_course_lesson.grade_id = ? AND grade_course_lesson.course_id = ?
    `, [req.params.gradeId, req.params.courseId]);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await connection.end();
  }
});

app.get('/api/details/:gradeId/:courseId/:lessonId', async (req, res) => {
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query(`
      SELECT open_course.*, 年級.grade, course.course, lesson.lesson
      FROM open_course
      JOIN 年級 ON open_course.grade_id = 年級.grade_id
      JOIN course ON open_course.course_id = course.course_id
      JOIN lesson ON open_course.lesson_id = lesson.lesson_id
      WHERE open_course.grade_id = ? AND open_course.course_id = ? AND open_course.lesson_id = ?
    `, [req.params.gradeId, req.params.courseId, req.params.lessonId]);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    await connection.end();
  }
});

// Admin endpoints
// Add a new item
// 學齡層 endpoints
app.post("/createSchoolage", async (req, res) => {
  const { school_age } = req.body;
  console.log('Received request to create school_age:', school_age);
  try {
    const [result] = await db.execute(
      "INSERT INTO 學齡層 (school_age) VALUES (?)",
      [school_age]
    );
    res.send("Value Inserted");
  } catch (err) {
    console.error('Error inserting value:', err);
    res.status(500).send('Error inserting value');
  }
});

app.get("/schoolages", async (req, res) => {
  console.log('Received request to get schoolages');
  try {
    const [result] = await db.execute("SELECT * FROM 學齡層");
    res.send(result);
  } catch (err) {
    console.error('Error fetching values:', err);
    res.status(500).send('Error fetching values');
  }
});

app.put("/updateSchoolage", async (req, res) => {
  const { school_age, value } = req.body;
  console.log('Received request to update school_age:', school_age, 'with value:', value);
  try {
    const [result] = await db.execute(
      "UPDATE 學齡層 SET school_age = ? WHERE school_age = ?",
      [value, school_age]
    );
    res.send(result);
  } catch (err) {
    console.error('Error updating value:', err);
    res.status(500).send('Error updating value');
  }
});

app.delete("/deleteSchoolage/:school_age", async (req, res) => {
  const school_age = req.params.school_age;
  console.log('Received request to delete school_age:', school_age);
  try {
    const [result] = await db.execute("DELETE FROM 學齡層 WHERE school_age = ?", [school_age]);
    res.send(result);
  } catch (err) {
    console.error('Error deleting value:', err);
    res.status(500).send('Error deleting value');
  }
});

// 年級 endpoints
app.post("/createGrade", async (req, res) => {
  const { school_age, grade_id, grade } = req.body;

  // 檢查是否存在 undefined 的參數
  if (school_age === undefined || grade_id === undefined || grade === undefined) {
    console.log('Missing fields:', { school_age, grade_id, grade });
    return res.status(400).send('All fields are required');
  }

  try {
    console.log('Inserting:', { school_age, grade_id, grade });
    const [result] = await db.execute(
      "INSERT INTO 年級 (school_age, grade_id, grade) VALUES (?, ?, ?)",
      [school_age, grade_id, grade]
    );
    res.send("Value Inserted");
  } catch (err) {
    console.error('Error inserting value:', err);
    res.status(500).send('Error inserting value');
  }
});

app.get("/grades", async (req, res) => {
  try {
    console.log('Fetching all grades');
    const [result] = await db.execute("SELECT * FROM 年級");
    res.send(result);
  } catch (err) {
    console.error('Error fetching values:', err);
    res.status(500).send('Error fetching values');
  }
});

app.put("/updateGrade", async (req, res) => {
  const { grade_id, field, value } = req.body;

  // 檢查是否存在 undefined 的參數
  if (grade_id === undefined || field === undefined || value === undefined) {
    console.log('Missing fields:', { grade_id, field, value });
    return res.status(400).send('All fields are required');
  }

  try {
    console.log('Updating:', { grade_id, field, value });
    const [result] = await db.execute(
      `UPDATE 年級 SET ${field} = ? WHERE grade_id = ?`,
      [value, grade_id]
    );
    res.send(result);
  } catch (err) {
    console.error('Error updating value:', err);
    res.status(500).send('Error updating value');
  }
});

app.delete("/deleteGrade/:grade_id", async (req, res) => {
  const grade_id = req.params.grade_id;

  // 檢查是否存在 undefined 的參數
  if (grade_id === undefined) {
    console.log('Missing grade_id:', grade_id);
    return res.status(400).send('Grade ID is required');
  }

  try {
    console.log('Deleting grade with ID:', grade_id);
    const [result] = await db.execute("DELETE FROM 年級 WHERE grade_id = ?", [grade_id]);
    res.send(result);
  } catch (err) {
    console.error('Error deleting value:', err);
    res.status(500).send('Error deleting value');
  }
});

// Course endpoints
// Create Course
app.post("/createCourse", async (req, res) => {
  const { grade_id, course_id, course } = req.body;

  if (grade_id === undefined || course_id === undefined || course === undefined) {
    console.log('Missing fields:', { grade_id, course_id, course });
    return res.status(400).send('All fields are required');
  }

  try {
    await db.execute(
      "INSERT INTO course (course_id, course) VALUES (?, ?) ON DUPLICATE KEY UPDATE course = ?",
      [course_id, course, course]
    );
    await db.execute(
      "INSERT INTO grade_course (grade_id, course_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE grade_id = ?",
      [grade_id, course_id, grade_id]
    );
    res.send("Course Created");
  } catch (err) {
    console.error('Error inserting value:', err);
    res.status(500).send('Error inserting value');
  }
});

// Get Courses
app.get("/courses", async (req, res) => {
  try {
    const [result] = await db.execute(
      `SELECT gc.grade_id, g.grade, c.course_id, c.course, CONCAT(gc.grade_id, '-', c.course_id) as grade_course_id 
       FROM grade_course gc 
       JOIN course c ON gc.course_id = c.course_id 
       JOIN 年級 g ON gc.grade_id = g.grade_id`
    );
    res.send(result);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).send('Error fetching courses');
  }
});

// Update Course
app.put("/updateCourse", async (req, res) => {
  const { grade_course_id, field, value } = req.body;

  if (grade_course_id === undefined || field === undefined || value === undefined) {
    console.log('Missing fields:', { grade_course_id, field, value });
    return res.status(400).send('All fields are required');
  }

  const [grade_id, course_id] = grade_course_id.split('-');

  try {
    if (field === "grade") {
      await db.execute(
        "UPDATE grade_course SET grade_id = ? WHERE grade_id = ? AND course_id = ?",
        [value, grade_id, course_id]
      );
    } else if (field === "course") {
      await db.execute(
        "UPDATE course SET course = ? WHERE course_id = ?",
        [value, course_id]
      );
    }
    res.send("Course Updated");
  } catch (err) {
    console.error('Error updating course:', err);
    res.status(500).send('Error updating course');
  }
});

// Delete Course
app.delete("/deleteCourse/:grade_course_id", async (req, res) => {
  const { grade_course_id } = req.params;
  const [grade_id, course_id] = grade_course_id.split('-');

  try {
    await db.execute("DELETE FROM grade_course WHERE grade_id = ? AND course_id = ?", [grade_id, course_id]);
    res.send("Course Deleted");
  } catch (err) {
    console.error('Error deleting course:', err);
    res.status(500).send('Error deleting course');
  }
});

// Lesson endpoints
// Create Lesson
app.post("/createLesson", async (req, res) => {
  const { grade_id, course_id, lesson_id, lesson } = req.body;

  if (grade_id === undefined || course_id === undefined || lesson_id === undefined || lesson === undefined) {
    console.log('Missing fields:', { grade_id, course_id, lesson_id, lesson });
    return res.status(400).send('All fields are required');
  }

  try {
    await db.execute(
      "INSERT INTO lesson (lesson_id, lesson) VALUES (?, ?) ON DUPLICATE KEY UPDATE lesson = ?",
      [lesson_id, lesson, lesson]
    );
    await db.execute(
      "INSERT INTO grade_course_lesson (grade_id, course_id, lesson_id) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE grade_id = ?",
      [grade_id, course_id, lesson_id, grade_id]
    );
    res.send("Lesson Created");
  } catch (err) {
    console.error('Error inserting value:', err);
    res.status(500).send('Error inserting value');
  }
});

// Get Lessons
app.get("/lessons", async (req, res) => {
  try {
    const [result] = await db.execute(
      `SELECT g.grade, c.course, l.lesson_id, l.lesson, CONCAT(gc.grade_id, '-', gc.course_id, '-', gc.lesson_id) as grade_course_lesson_id 
       FROM grade_course_lesson gc 
       JOIN lesson l ON gc.lesson_id = l.lesson_id 
       JOIN course c ON gc.course_id = c.course_id 
       JOIN 年級 g ON gc.grade_id = g.grade_id`
    );
    res.send(result);
  } catch (err) {
    console.error('Error fetching lessons:', err);
    res.status(500).send('Error fetching lessons');
  }
});

// // Get Grades
// app.get("/grades", async (req, res) => {
//   try {
//     const [result] = await db.execute("SELECT * FROM 年級");
//     res.send(result);
//   } catch (err) {
//     console.error('Error fetching grades:', err);
//     res.status(500).send('Error fetching grades');
//   }
// });

// Get Courses
app.get("/lessoncourses", async (req, res) => {
  try {
    const [result] = await db.execute("SELECT * FROM course");
    res.send(result);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).send('Error fetching courses');
  }
});

// Update Lesson
app.put("/updateLesson", async (req, res) => {
  const { grade_course_lesson_id, field, value } = req.body;

  if (grade_course_lesson_id === undefined || field === undefined || value === undefined) {
    console.log('Missing fields:', { grade_course_lesson_id, field, value });
    return res.status(400).send('All fields are required');
  }

  const [grade_id, course_id, lesson_id] = grade_course_lesson_id.split('-');

  try {
    if (field === "grade_id") {
      await db.execute(
        "UPDATE grade_course_lesson SET grade_id = ? WHERE grade_id = ? AND course_id = ? AND lesson_id = ?",
        [value, grade_id, course_id, lesson_id]
      );
    } else if (field === "course_id") {
      await db.execute(
        "UPDATE grade_course_lesson SET course_id = ? WHERE grade_id = ? AND course_id = ? AND lesson_id = ?",
        [value, grade_id, course_id, lesson_id]
      );
    } else if (field === "lesson") {
      await db.execute(
        "UPDATE lesson SET lesson = ? WHERE lesson_id = ?",
        [value, lesson_id]
      );
    }
    res.send("Lesson Updated");
  } catch (err) {
    console.error('Error updating lesson:', err);
    res.status(500).send('Error updating lesson');
  }
});

// Delete Lesson
app.delete("/deleteLesson/:grade_course_lesson_id", async (req, res) => {
  const { grade_course_lesson_id } = req.params;
  const [grade_id, course_id, lesson_id] = grade_course_lesson_id.split('-');

  try {
    await db.execute("DELETE FROM grade_course_lesson WHERE grade_id = ? AND course_id = ? AND lesson_id = ?", [grade_id, course_id, lesson_id]);
    res.send("Lesson Deleted");
  } catch (err) {
    console.error('Error deleting lesson:', err);
    res.status(500).send('Error deleting lesson');
  }
});

// Open Course endpoints
// Create Open Course
app.post("/createOpenCourse", async (req, res) => {
  const { grade_id, course_id, lesson_id, video_id, video_time, url, 開課單位 } = req.body;

  if (grade_id === undefined || course_id === undefined || lesson_id === undefined || video_id === undefined || video_time === undefined || url === undefined || 開課單位 === undefined) {
    console.log('Missing fields:', { grade_id, course_id, lesson_id, video_id, video_time, url, 開課單位 });
    return res.status(400).send('All fields are required');
  }

  try {
    await db.execute(
      "INSERT INTO open_course (grade_id, course_id, lesson_id, video_id, video_time, url, 開課單位) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [grade_id, course_id, lesson_id, video_id, video_time, url, 開課單位]
    );
    res.send("Open Course Created");
  } catch (err) {
    console.error('Error inserting value:', err);
    res.status(500).send('Error inserting value');
  }
});

// Get Open Courses
app.get("/open_courses", async (req, res) => {
  try {
    const [result] = await db.execute(
      `SELECT oc.grade_id, g.grade, oc.course_id, c.course, oc.lesson_id, l.lesson, oc.video_id, oc.video_time, oc.url, oc.開課單位, CONCAT(oc.grade_id, '-', oc.video_id) as grade_video_id 
       FROM open_course oc 
       JOIN course c ON oc.course_id = c.course_id 
       JOIN lesson l ON oc.lesson_id = l.lesson_id 
       JOIN 年級 g ON oc.grade_id = g.grade_id`
    );
    res.send(result);
  } catch (err) {
    console.error('Error fetching open courses:', err);
    res.status(500).send('Error fetching open courses');
  }
});

// Get Courses
app.get("/opencourses", async (req, res) => {
  try {
    const [result] = await db.execute("SELECT * FROM course");
    res.send(result);
  } catch (err) {
    console.error('Error fetching courses:', err);
    res.status(500).send('Error fetching courses');
  }
});

// Get Lessons
app.get("/openlessons", async (req, res) => {
  try {
    const [result] = await db.execute("SELECT * FROM lesson");
    res.send(result);
  } catch (err) {
    console.error('Error fetching lessons:', err);
    res.status(500).send('Error fetching lessons');
  }
});

// Update Open Course
app.put("/updateOpenCourse", async (req, res) => {
  const { grade_video_id, field, value } = req.body;

  if (grade_video_id === undefined || field === undefined || value === undefined) {
    console.log('Missing fields:', { grade_video_id, field, value });
    return res.status(400).send('All fields are required');
  }

  const [grade_id, video_id] = grade_video_id.split('-');

  try {
    if (["grade_id", "course_id", "lesson_id", "video_time", "url", "開課單位"].includes(field)) {
      await db.execute(
        `UPDATE open_course SET ${field} = ? WHERE grade_id = ? AND video_id = ?`,
        [value, grade_id, video_id]
      );
    }
    res.send("Open Course Updated");
  } catch (err) {
    console.error('Error updating open course:', err);
    res.status(500).send('Error updating open course');
  }
});

// Delete Open Course
app.delete("/deleteOpenCourse/:grade_video_id", async (req, res) => {
  const { grade_video_id } = req.params;
  const [grade_id, video_id] = grade_video_id.split('-');

  try {
    await db.execute("DELETE FROM open_course WHERE grade_id = ? AND video_id = ?", [grade_id, video_id]);
    res.send("Open Course Deleted");
  } catch (err) {
    console.error('Error deleting open course:', err);
    res.status(500).send('Error deleting open course');
  }
});

// 新增獎學金的API
app.post('/api/add-scholarship', async (req, res) => {
  const {
    input1,
    ageGroup,
    grade,
    schoolCity,
    school,
    residenceCity,
    residenceDistrict,
    semGrade,
    conGrade,
    sportGrade,
    specialStatus,
    input2,
    input3,
    input4,
    input5,
    input6,
    input7,
    input8
  } = req.body;

  const connection = await mysql.createConnection(dbConfig);
  try {
    // 獲取 City_ID
    const [cityResult] = await connection.query("SELECT City_ID FROM city WHERE City = ?", [residenceCity]);
    if (cityResult.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }
    const City_ID = cityResult[0].City_ID;

    // 獲取 Site_ID
    const [siteResult] = await connection.query("SELECT Site_ID FROM site WHERE Site = ? AND City_ID = ?", [residenceDistrict, City_ID]);
    if (siteResult.length === 0) {
      return res.status(404).json({ error: 'Site not found' });
    }
    const Site_ID = siteResult[0].Site_ID;

    // 獲取 Age_ID
    const [ageResult] = await connection.query("SELECT Age_ID FROM age WHERE Age = ?", [ageGroup]);
    if (ageResult.length === 0) {
      return res.status(404).json({ error: 'Age group not found' });
    }
    const Age_ID = ageResult[0].Age_ID;

    // 獲取 SchCity_ID
    const [schCityResult] = await connection.query("SELECT SchCity_ID FROM schcity WHERE SchCity = ?", [schoolCity]);
    if (schCityResult.length === 0) {
      return res.status(404).json({ error: 'School city not found' });
    }
    const SchCity_ID = schCityResult[0].SchCity_ID;

    // 獲取 School_ID
    const [schoolResult] = await connection.query("SELECT School_ID FROM school WHERE School = ? AND SchCity_ID = ? AND Age_ID = ?", [school, SchCity_ID, Age_ID]);
    if (schoolResult.length === 0) {
      return res.status(404).json({ error: 'School not found' });
    }
    const School_ID = schoolResult[0].School_ID;

    // 插入新獎學金記錄
    const [result] = await connection.query(
      `INSERT INTO scholarship (
        獎學金名稱,
        City_ID,
        Site_ID,
        Age_ID,
        SchCity_ID,
        School_ID,
        學期成績,
        Grade_ID,
        體育成績,
        操行成績,
        體育生,
        特殊才藝,
        清寒生,
        原住民,
        新住民,
        單親子女,
        特殊教育生,
        在職生,
        申請資格,
        申請說明,
        申請日期,
        截止日期,
        開設機構,
        聯絡資訊,
        網站
      ) VALUES (?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input1,
        City_ID,
        Site_ID,
        Age_ID,
        SchCity_ID,
        School_ID,
        semGrade,
        grade,
        sportGrade,
        conGrade,
        specialStatus.includes('體育生') ? 1 : 0,
        specialStatus.includes('特殊才藝') ? 1 : 0,
        specialStatus.includes('清寒生') ? 1 : 0,
        specialStatus.includes('原住民') ? 1 : 0,
        specialStatus.includes('新住民') ? 1 : 0,
        specialStatus.includes('單親子女') ? 1 : 0,
        specialStatus.includes('特殊教育生') ? 1 : 0,
        specialStatus.includes('在職生') ? 1 : 0,
        input2,
        input3,
        input4,
        input5,
        input6,
        input7,
        input8
      ]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('Error adding scholarship:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

app.get('/api/scholarships', async (req, res) => {
  const { specialStatus } = req.query;
  const connection = await mysql.createConnection(dbConfig);
  try {
    let query = 'SELECT * FROM scholarship WHERE 1=1';
    const queryParams = [];

    if (specialStatus) {
      query += ` AND ${specialStatus} = 1`;
    }

    const [results] = await connection.query(query, queryParams);
    res.json(results);
  } catch (error) {
    console.error('Error fetching scholarships:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

// 删除特定奖学金
app.post('/api/delete-scholarship', async (req, res) => {
  const { scholarshipName } = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [result] = await connection.query('DELETE FROM scholarship WHERE 獎學金名稱 = ?', [scholarshipName]);
    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: 'Scholarship not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

app.delete('/api/delete-scholarship', async (req, res) => {
  const { scholarshipName } = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [result] = await connection.query('DELETE FROM scholarship WHERE 獎學金名稱 = ?', [scholarshipName]);
    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.status(404).json({ success: false, message: 'Scholarship not found' });
    }
  } catch (error) {
    console.error('Error deleting scholarship:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

//update
app.get('/api/scholarship-details', async (req, res) => {
  const { name } = req.query;
  const connection = await mysql.createConnection(dbConfig);
  try {
    const [results] = await connection.query('SELECT * FROM scholarship WHERE 獎學金名稱 = ?', [name]);
    if (results.length > 0) {
      res.json(results[0]);
    } else {
      res.status(404).json({ message: 'Scholarship not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

// app.post('/api/update-scholarship', async (req, res) => {
//   const {
//     獎學金名稱,
//     City_ID,
//     Site_ID,
//     Age_ID,
//     SchCity_ID,
//     School_ID,
//     學期成績,
//     Grade_ID,
//     體育成績,
//     操行成績,
//     體育生,
//     特殊才藝,
//     清寒生,
//     原住民,
//     新住民,
//     單親子女,
//     特殊教育生,
//     在職生,
//     申請資格,
//     申請說明,
//     申請日期,
//     截止日期,
//     開設機構,
//     聯絡資訊,
//     網站
//   } = req.body;
//   console.log('接收到的更新數據:', req.body);
//   const connection = await mysql.createConnection(dbConfig);
//   try {
//     const [result] = await connection.query(
//       `UPDATE scholarship SET
//         City_ID = ?,
//         Site_ID = ?,
//         Age_ID = ?,
//         SchCity_ID = ?,
//         School_ID = ?,
//         學期成績 = ?,
//         Grade_ID = ?,
//         體育成績 = ?,
//         操行成績 = ?,
//         體育生 = ?,
//         特殊才藝 = ?,
//         清寒生 = ?,
//         原住民 = ?,
//         新住民 = ?,
//         單親子女 = ?,
//         特殊教育生 = ?,
//         在職生 = ?,
//         申請資格 = ?,
//         申請說明 = ?,
//         申請日期 = ?,
//         截止日期 = ?,
//         開設機構 = ?,
//         聯絡資訊 = ?,
//         網站 = ?
//       WHERE 獎學金名稱 = ?`,
//       [
//         City_ID,
//         Site_ID,
//         Age_ID,
//         SchCity_ID,
//         School_ID,
//         學期成績,
//         Grade_ID,
//         體育成績,
//         操行成績,
//         體育生,
//         特殊才藝,
//         清寒生,
//         原住民,
//         新住民,
//         單親子女,
//         特殊教育生,
//         在職生,
//         申請資格,
//         申請說明,
//         申請日期,
//         截止日期,
//         開設機構,
//         聯絡資訊,
//         網站,
//         獎學金名稱
//       ]
//     );
//     console.log('更新結果:', result);
//     res.status(200).json({ success: true, affectedRows: result.affectedRows });
//   } catch (error) {
//     console.error('Error updating scholarship:', error);
//     res.status(500).json({ error: error.message });
//   } finally {
//     await connection.end();
//   }
// });

app.post('/api/update-scholarship', async (req, res) => {
  const {
    獎學金名稱, // 使用獎學金名稱來查找記錄
    City_ID,
    Site_ID,
    Age_ID,
    SchCity_ID,
    School_ID,
    學期成績,
    Grade_ID,
    體育成績,
    操行成績,
    體育生,
    特殊才藝,
    清寒生,
    原住民,
    新住民,
    單親子女,
    特殊教育生,
    在職生,
    申請資格,
    申請說明,
    申請日期,
    截止日期,
    開設機構,
    聯絡資訊,
    網站
  } = req.body;

  console.log('接收到的更新數據:', req.body);

  const connection = await mysql.createConnection(dbConfig);
  try {
    // 檢查是否存在這條記錄
    const [checkResult] = await connection.query('SELECT * FROM scholarship WHERE 獎學金名稱 = ?', [獎學金名稱]);
    if (checkResult.length === 0) {
      return res.status(404).json({ success: false, message: 'Scholarship not found' });
    }

    // 更新操作，不包括獎學金名稱
    const [result] = await connection.query(
      `UPDATE scholarship SET
        City_ID = ?,
        Site_ID = ?,
        Age_ID = ?,
        SchCity_ID = ?,
        School_ID = ?,
        學期成績 = ?,
        Grade_ID = ?,
        體育成績 = ?,
        操行成績 = ?,
        體育生 = ?,
        特殊才藝 = ?,
        清寒生 = ?,
        原住民 = ?,
        新住民 = ?,
        單親子女 = ?,
        特殊教育生 = ?,
        在職生 = ?,
        申請資格 = ?,
        申請說明 = ?,
        申請日期 = ?,
        截止日期 = ?,
        開設機構 = ?,
        聯絡資訊 = ?,
        網站 = ?
      WHERE 獎學金名稱 = ?`,
      [
        City_ID,
        Site_ID,
        Age_ID,
        SchCity_ID,
        School_ID,
        學期成績,
        Grade_ID,
        體育成績,
        操行成績,
        體育生,
        特殊才藝,
        清寒生,
        原住民,
        新住民,
        單親子女,
        特殊教育生,
        在職生,
        申請資格,
        申請說明,
        申請日期,
        截止日期,
        開設機構,
        聯絡資訊,
        網站,
        獎學金名稱 // 使用獎學金名稱來查找記錄
      ]
    );
    console.log('更新結果:', result);
    if (result.affectedRows > 0) {
      res.status(200).json({ success: true, affectedRows: result.affectedRows });
    } else {
      res.status(404).json({ success: false, message: 'Scholarship not found' });
    }
  } catch (error) {
    console.error('更新獎學金時出錯:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});





app.post('/api/scholarships2', async (req, res) => {
  const filters = req.body;
  const connection = await mysql.createConnection(dbConfig);
  try {
    console.log('Received filters:', filters);

    let query = `
      SELECT 獎學金名稱 FROM scholarship WHERE 1 = 1
    `;

    const queryParams = [];

    if (filters.ageGroup && filters.ageGroup !== '不限') {
      query += ' AND (Age_ID = (SELECT Age_ID FROM age WHERE Age = ?) OR Age_ID = (SELECT Age_ID FROM age WHERE Age = "不限"))';
      queryParams.push(filters.ageGroup);
    }

    if (filters.schoolCity && filters.schoolCity !== '不限') {
      query += ' AND (SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = ?) OR SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = "不限"))';
      queryParams.push(filters.schoolCity);
    }

    if (filters.school && filters.school !== '不限') {
      query += ` AND (School_ID IN (SELECT School_ID FROM school WHERE School = ? AND SchCity_ID = (SELECT SchCity_ID FROM schcity WHERE SchCity = ?) AND Age_ID = (SELECT Age_ID FROM age WHERE Age = ?)) OR School_ID IN (SELECT School_ID FROM school WHERE School = "不限"))`;
      queryParams.push(filters.school, filters.schoolCity, filters.ageGroup);
    }

    if (filters.residenceCity && filters.residenceCity !== '不限') {
      query += ' AND (City_ID = (SELECT City_ID FROM city WHERE City = ?) OR City_ID = (SELECT City_ID FROM city WHERE City = "不限"))';
      queryParams.push(filters.residenceCity);
    }

    if (filters.residenceDistrict && filters.residenceDistrict !== '不限') {
      query += ' AND (Site_ID = (SELECT Site_ID FROM site WHERE Site = ? AND City_ID = (SELECT City_ID FROM city WHERE City = ?)) OR Site_ID = (SELECT Site_ID FROM site WHERE Site = "不限"))';
      queryParams.push(filters.residenceDistrict, filters.residenceCity);
    }

    if (filters.ageGroup && (filters.ageGroup === '高中職' || filters.ageGroup === '大專院校')) {
      query += ' AND Grade_ID = (SELECT Grade_ID FROM grade WHERE Grade = ?)';
      queryParams.push(filters.grade);
    }

    if (filters.semGrade && filters.semGrade !== '不限') {
      if (filters.semGrade === '90以上') {
        query += ' AND (學期成績 >= 90 OR 學期成績 = "不限")';
      } else if (filters.semGrade === '80~89') {
        query += ' AND (學期成績 >= 80 AND 學期成績 < 90 OR 學期成績 = "不限")';
      } else if (filters.semGrade === '70~79') {
        query += ' AND (學期成績 >= 70 AND 學期成績 < 80 OR 學期成績 = "不限")';
      } else if (filters.semGrade === '60~69') {
        query += ' AND (學期成績 >= 60 AND 學期成績 < 70 OR 學期成績 = "不限")';
      }
    }

    if (filters.conGrade && filters.conGrade !== '不限') {
      if (filters.conGrade === '90以上') {
        query += ' AND (操行成績 >= 90 OR 操行成績 = "不限")';
      } else if (filters.conGrade === '80~89') {
        query += ' AND (操行成績 >= 80 AND 操行成績 < 90 OR 操行成績 = "不限")';
      } else if (filters.conGrade === '70~79') {
        query += ' AND (操行成績 >= 70 AND 操行成績 < 80 OR 操行成績 = "不限")';
      } else if (filters.conGrade === '60~69') {
        query += ' AND (操行成績 >= 60 AND 操行成績 < 70 OR 操行成績 = "不限")';
      }
    }

    if (filters.sportGrade && filters.sportGrade !== '不限') {
      if (filters.sportGrade === '90以上') {
        query += ' AND (體育成績 >= 90 OR 體育成績 = "不限")';
      } else if (filters.sportGrade === '80~89') {
        query += ' AND (體育成績 >= 80 AND 體育成績 < 90 OR 體育成績 = "不限")';
      } else if (filters.sportGrade === '70~79') {
        query += ' AND (體育成績 >= 70 AND 體育成績 < 80 OR 體育成績 = "不限")';
      } else if (filters.sportGrade === '60~69') {
        query += ' AND (體育成績 >= 60 AND 體育成績 < 70 OR 體育成績 = "不限")';
      }
    }

    const specialStatusConditions = [];
    if (filters.specialStatus && filters.specialStatus.includes('體育生')) {
      specialStatusConditions.push('體育生 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('特殊才藝')) {
      specialStatusConditions.push('特殊才藝 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('清寒生')) {
      specialStatusConditions.push('清寒生 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('原住民')) {
      specialStatusConditions.push('原住民 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('新住民')) {
      specialStatusConditions.push('新住民 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('單親子女')) {
      specialStatusConditions.push('單親子女 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('特殊教育生')) {
      specialStatusConditions.push('特殊教育生 = 1');
    }
    if (filters.specialStatus && filters.specialStatus.includes('在職生')) {
      specialStatusConditions.push('在職生 = 1');
    }

    if (specialStatusConditions.length > 0) {
      query += ` AND (${specialStatusConditions.join(' OR ')})`;
    }

    console.log('Final query:', query);
    console.log('Query parameters:', queryParams);

    const [scholarships] = await connection.query(query, queryParams);
    res.json(scholarships);
  } catch (error) {
    console.error('Error fetching scholarships:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});


app.get('/api/scholarships2', async (req, res) => {
  const { specialStatus } = req.query;
  const connection = await mysql.createConnection(dbConfig);
  try {
    let query = 'SELECT * FROM scholarship WHERE 1=1';
    const queryParams = [];

    if (specialStatus) {
      query += ` AND ${specialStatus} = 1`;
    }

    const [results] = await connection.query(query, queryParams);
    res.json(results);
  } catch (error) {
    console.error('Error fetching scholarships2:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await connection.end();
  }
});

// 提供 React 應用的靜態文件
app.use(express.static(path.join(__dirname, 'build')));

// 針對所有其他請求，提供 React 應用的 index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});


app.listen(port, () => {
  console.log(`Server is running on http://localhost: ${port}`);
});
