import prisma from "../db/prismaClient.js";

class EnrollmentService {
  async enrollStudent(user, student_id, course_id) {
  try {
    // 1. Vérification du rôle et de la présence de l'utilisateur
    // Seul l'admin est autorisé à inscrire un étudiant via cette API.
    if (!user || user.role !== "admin") {
      return {
        success: false,
        message: "Only admins are allowed to enroll students in a course."
      };
    }

    // Empêcher l'admin de s'inscrire lui-même en utilisant son propre id
    if (Number(student_id) === Number(user.id)) {
      return {
        success: false,
        message: "Admins cannot enroll themselves as students."
      };
    }

    // 2. Vérification que le student existe et est bien un user avec rôle 'student'
    const student = await prisma.user.findUnique({ where: { id: Number(student_id) } });
    if (!student) {
      return {
        success: false,
        message: "Student not found."
      };
    }

    if (student.role !== 'student') {
      return {
        success: false,
        message: "The provided user is not a student."
      };
    }

    // 3. Vérification que le course existe
    const course = await prisma.course.findUnique({ where: { id: Number(course_id) } });
    if (!course) {
      return {
        success: false,
        message: "Course not found."
      };
    }

    // 4. Vérification si déjà inscrit
    const alreadyEnrolled = await prisma.studentCourse.findUnique({
      where: {
        student_id_course_id: {
          student_id: Number(student_id),
          course_id: Number(course_id)
        }
      }
    });

    if (alreadyEnrolled) {
      return {
        success: false,
        message: "This student is already enrolled in this course and cannot enroll twice."
      };
    }

    // 3. Inscription
    const enrollment = await prisma.studentCourse.create({
      data: {
        student_id: Number(student_id),
        course_id: Number(course_id)
      },
      include: {
        student: true,
        course: true
      }
    });

    return {
      success: true,
      message: "Enrollment successful.",
      data: enrollment
    };

  } catch (error) {
    console.error(error);
    return {
      success: false,
      message: "Something went wrong during enrollment.",
      error: error.message
    };
  }
}


  async getEnrollmentById(id) {
    return prisma.studentCourse.findUnique({
      where: { id: Number(id) },
      include: {
        student: true,
        course: true
      }
    });
  }

  async getEnrollments() {
    return prisma.studentCourse.findMany({
      include: {
        student: true,
        course: true
      }
    });
  }

  async deleteEnrollment(id) {
    return prisma.studentCourse.delete({
      where: { id: Number(id) }
    });
  }

  async getCoursesByStudent(student_id) {
  return prisma.studentCourse.findMany({
    where: { student_id: Number(student_id) },
    include: {
      course: {
        include: {
          department: true,
          teacher: {
            select: { id: true, full_name: true, email: true }
          },
          sessions: {
            include: {
              attendances: {
                where: { student_id: Number(student_id) }
              }
            }
          }
        }
      }
    }
  });
}

  async getEnrollmentsByCourse(course_id) {
    return prisma.studentCourse.findMany({
      where: { course_id: Number(course_id) },
      include: {
        student: true,
        course: true
      }
    });
  }

  async getCourseById(course_id) {
    return prisma.course.findUnique({
      where: { id: Number(course_id) }
    });
  }

}



export default new EnrollmentService();
