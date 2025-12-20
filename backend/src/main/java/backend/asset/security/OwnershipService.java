package backend.asset.security;

import backend.asset.entity.*;
import backend.asset.repository.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class OwnershipService {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final SessionRepository sessionRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final TutorProfileRepository tutorProfileRepository;

    public OwnershipService(UserRepository userRepository,
                           CourseRepository courseRepository,
                           SessionRepository sessionRepository,
                           EnrollmentRepository enrollmentRepository,
                           TutorProfileRepository tutorProfileRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.sessionRepository = sessionRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.tutorProfileRepository = tutorProfileRepository;
    }

    /**
     * Get the currently authenticated user
     */
    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }
        String username = auth.getName();
        return userRepository.findByUsername(username).orElse(null);
    }

    /**
     * Get the tutor profile of the currently authenticated user
     */
    public Optional<TutorProfile> getCurrentUserTutorProfile() {
        User user = getCurrentUser();
        if (user == null) return Optional.empty();
        return tutorProfileRepository.findByUserId(user.getId());
    }

    /**
     * Check if the current user is the owner of a course
     */
    public boolean isCurrentUserCourseOwner(Long courseId) {
        User user = getCurrentUser();
        if (user == null) return false;

        Optional<Course> course = courseRepository.findById(courseId);
        if (course.isEmpty()) return false;

        TutorProfile tutor = course.get().getTutor();
        if (tutor == null) return false;

        return tutor.getUser() != null && tutor.getUser().getId().equals(user.getId());
    }

    /**
     * Check if the current user is the owner of an enrollment
     */
    public boolean isCurrentUserEnrollmentOwner(Long enrollmentId) {
        User user = getCurrentUser();
        if (user == null) return false;

        Optional<Enrollment> enrollment = enrollmentRepository.findById(enrollmentId);
        if (enrollment.isEmpty()) return false;

        return enrollment.get().getUser().getId().equals(user.getId());
    }

    /**
     * Check if the current user is the owner of a session (through course ownership)
     */
    public boolean isCurrentUserSessionOwner(Long sessionId) {
        User user = getCurrentUser();
        if (user == null) return false;

        Optional<Session> session = sessionRepository.findById(sessionId);
        if (session.isEmpty()) return false;

        Course course = session.get().getCourse();
        if (course == null || course.getTutor() == null) return false;

        return course.getTutor().getUser() != null &&
               course.getTutor().getUser().getId().equals(user.getId());
    }

    /**
     * Check if the current user can access sessions for a course
     * (course owner or enrolled student)
     */
    public boolean canAccessCourseSessions(Long courseId) {
        User user = getCurrentUser();
        if (user == null) return false;

        // Check if user is course owner
        if (isCurrentUserCourseOwner(courseId)) return true;

        // Check if user is enrolled in the course
        Optional<Course> course = courseRepository.findById(courseId);
        if (course.isEmpty()) return false;

        return enrollmentRepository.existsByUserAndCourse(user, course.get());
    }

    /**
     * Check if the current user is the owner of a tutor profile
     */
    public boolean isCurrentUserTutorProfileOwner(Long profileId) {
        User user = getCurrentUser();
        if (user == null) return false;

        Optional<TutorProfile> profile = tutorProfileRepository.findById(profileId);
        if (profile.isEmpty()) return false;

        return profile.get().getUser().getId().equals(user.getId());
    }

    /**
     * Check if the current user has a specific role
     */
    public boolean hasRole(String roleName) {
        User user = getCurrentUser();
        if (user == null || user.getRoles() == null) return false;

        return user.getRoles().stream()
                .anyMatch(role -> role.getName().equals(roleName));
    }

    /**
     * Check if current user is an admin
     */
    public boolean isAdmin() {
        return hasRole("ADMIN");
    }

    /**
     * Check if current user is a tutor
     */
    public boolean isTutor() {
        return hasRole("TUTOR");
    }

    /**
     * Check if current user is a student
     */
    public boolean isStudent() {
        return hasRole("STUDENT");
    }

    /**
     * Check if current user is enrolled in a specific course
     */
    public boolean isEnrolledInCourse(Long courseId) {
        User user = getCurrentUser();
        if (user == null) return false;

        Optional<Course> course = courseRepository.findById(courseId);
        if (course.isEmpty()) return false;

        return enrollmentRepository.existsByUserAndCourse(user, course.get());
    }
}
