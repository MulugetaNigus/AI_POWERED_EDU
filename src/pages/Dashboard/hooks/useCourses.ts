// src/pages/Dashboard/hooks/useCourses.ts
import { useState, useEffect } from 'react';
import axios from 'axios';
import { CourseData } from '../types';

export const useCourses = () => {
  const [courses, setCourses] = useState<CourseData[]>([]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('https://extreamx-backend.onrender.com/api/v1/getAllCourses');
        if (response.data.message === 'success') {
          setCourses(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

    fetchCourses();
  }, []);

  // Filter and group courses by grade
  const groupedCourses = courses.reduce((acc, course) => {
    const grade = course.grade;
    if (!acc[grade]) {
      acc[grade] = [];
    }
    acc[grade].push({
      name: course.courseName,
      icon: "📚",
      description: course.courseDescription,
      accuracy: course.accuracy
    });
    return acc;
  }, {} as Record<string, Array<{ name: string; icon: string; description: string; accuracy: string }>>);

  const grades = Object.keys(groupedCourses).map(grade => ({
    level: grade,
    courses: groupedCourses[grade]
  }));

  return { courses, grades };
};
