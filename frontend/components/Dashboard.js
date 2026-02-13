import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchStudents = async () => {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/users/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    };
    fetchStudents();
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Teacher Dashboard (教師ダッシュボード)</h1>
      <ul>
        {students.map(student => (
          <li key={student.user_id}>{student.name} - {student.email}</li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;