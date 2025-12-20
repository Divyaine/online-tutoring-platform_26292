package backend.asset.repository;

import backend.asset.entity.Course;
import backend.asset.entity.Session;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {
    List<Session> findByCourse(Course course);

    List<Session> findByCourseId(Long courseId);

    List<Session> findByStatus(Session.SessionStatus status);

    List<Session> findByStartTimeBetween(LocalDateTime start, LocalDateTime end);

    Page<Session> findByCourse(Course course, Pageable pageable);

    Page<Session> findByStatus(Session.SessionStatus status, Pageable pageable);

    // Find sessions for courses owned by a specific tutor (by user ID)
    @Query("SELECT s FROM Session s WHERE s.course.tutor.user.id = :userId")
    Page<Session> findByTutorUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT s FROM Session s WHERE s.course.tutor.user.id = :userId")
    List<Session> findByTutorUserId(@Param("userId") Long userId);

    // Find upcoming sessions for courses a student is enrolled in
    @Query("SELECT s FROM Session s JOIN Enrollment e ON s.course = e.course " +
           "WHERE e.user.id = :userId AND e.status = 'ACTIVE' AND s.startTime > :now " +
           "ORDER BY s.startTime ASC")
    List<Session> findUpcomingForStudent(@Param("userId") Long userId, @Param("now") LocalDateTime now);

    @Query("SELECT s FROM Session s JOIN Enrollment e ON s.course = e.course " +
           "WHERE e.user.id = :userId AND e.status = 'ACTIVE' " +
           "ORDER BY s.startTime DESC")
    Page<Session> findByEnrolledStudent(@Param("userId") Long userId, Pageable pageable);

    // Count sessions by tutor's user ID
    @Query("SELECT COUNT(s) FROM Session s WHERE s.course.tutor.user.id = :userId")
    long countByTutorUserId(@Param("userId") Long userId);

    // Count upcoming sessions for a tutor
    @Query("SELECT COUNT(s) FROM Session s WHERE s.course.tutor.user.id = :userId AND s.startTime > :now")
    long countUpcomingByTutorUserId(@Param("userId") Long userId, @Param("now") LocalDateTime now);
}
