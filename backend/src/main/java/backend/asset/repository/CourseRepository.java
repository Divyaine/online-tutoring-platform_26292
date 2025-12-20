package backend.asset.repository;

import backend.asset.entity.Course;
import backend.asset.entity.TutorProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByTitle(String title);

    boolean existsByTitle(String title);

    List<Course> findByTutor(TutorProfile tutor);

    List<Course> findByTutorId(Long tutorId);

    List<Course> findBySubject(String subject);

    List<Course> findByLevel(String level);

    List<Course> findByActiveTrue();

    Page<Course> findByActiveTrue(Pageable pageable);

    Page<Course> findByTutor(TutorProfile tutor, Pageable pageable);

    Page<Course> findAll(Pageable pageable);

    // Find courses by tutor's user ID (for tutor's own courses)
    @Query("SELECT c FROM Course c WHERE c.tutor.user.id = :userId")
    Page<Course> findByTutorUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT c FROM Course c WHERE c.tutor.user.id = :userId")
    List<Course> findByTutorUserId(@Param("userId") Long userId);

    // Count courses by tutor's user ID
    @Query("SELECT COUNT(c) FROM Course c WHERE c.tutor.user.id = :userId")
    long countByTutorUserId(@Param("userId") Long userId);

    // Count active courses
    long countByActiveTrue();
}
