import React from 'react';

function Header({ setSelectedTable }) {
    return (
      <header>
        {/* <button onClick={() => setSelectedTable("AdminPage")}>返回</button> */}
        <button onClick={() => setSelectedTable("Schoolage")}>學齡層</button>
        <button onClick={() => setSelectedTable("Grade")}>年級/學群</button>
        <button onClick={() => setSelectedTable("Course")}>科目</button> 
        <button onClick={() => setSelectedTable("Lesson")}>單元</button>
        <button onClick={() => setSelectedTable("OpenCourse")}>課程資訊</button>
      </header>
    );
  }
  
  export default Header;