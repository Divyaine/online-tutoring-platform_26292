package backend.asset.repository;

import backend.asset.entity.Course;
import backend.asset.entity.Enrollment;
import backend.asset.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUser(User user);

    List<Enrollment> findByUserId(Long userId);

    List<Enrollment> findByCourse(Course course);

    List<Enrollment> findByCourseId(Long courseId);

    Optional<Enrollment> findByUserAndCourse(User user, Course course);

    boolean existsByUserAndCourse(User user, Course course);

    boolean existsByUserIdAndCourseId(Long userId, Long courseId);

    Optional<Enrollment> findByUserIdAndCourseId(Long userId, Long courseId);

    List<Enrollment> findByStatus(Enrollment.EnrollmentStatus status);

    Page<Enrollment> findByUser(User user, Pageable pageable);

    Page<Enrollment> findByUserId(Long userId, Pageable pageable);

    Page<Enrollment> findByCourse(Course course, Pageable pageable);

    // Find enrollments for courses owned by a tutor (by user ID)
    @Query("SELECT e FROM Enrollment e WHERE e.course.tutor.user.id = :tutorUserId")
    Page<Enrollment> findByTutorUserId(@Param("tutorUserId") Long tutorUserId, Pageable pageable);

    @Query("SELECT e FROM Enrollment e WHERE e.course.tutor.user.id = :tutorUserId")
    List<Enrollment> findByTutorUserId(@Param("tutorUserId") Long tutorUserId);

    // Count enrollments for a specific user
    long countByUserId(Long userId);

    // Count active enrollments for a user
    @Query("SELECT COUNT(e) FROM Enrollment e WHERE e.user.id = :userId AND e.status = 'ACTIVE'")
    long countActiveByUserId(@Param("userId") Long userId);

    // Count students enrolled in a tutor's courses
    @Query("SELECT COUNT(DISTINCT e.user.id) FROM Enrollment e WHERE e.course.tutor.user.id = :tutorUserId AND e.status = 'ACTIVE'")
    long countStudentsByTutorUserId(@Param("tutorUserId") Long tutorUserId);
}
