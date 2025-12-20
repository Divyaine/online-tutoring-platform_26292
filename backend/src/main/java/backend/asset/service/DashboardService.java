package backend.asset.service;

import backend.asset.dto.*;
import backend.asset.entity.User;
import backend.asset.repository.*;
import backend.asset.security.OwnershipService;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final SessionRepository sessionRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final LocationRepository locationRepository;
    private final OwnershipService ownershipService;

    public DashboardService(UserRepository userRepository,
                           CourseRepository courseRepository,
                           EnrollmentRepository enrollmentRepository,
                           SessionRepository sessionRepository,
                           TutorProfileRepository tutorProfileRepository,
                           LocationRepository locationRepository,
                           OwnershipService ownershipService) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.sessionRepository = sessionRepository;
        this.tutorProfileRepository = tutorProfileRepository;
        this.locationRepository = locationRepository;
        this.ownershipService = ownershipService;
    }

    /**
     * Get admin dashboard with full system statistics
     */
    public AdminDashboardResponse getAdminDashboard() {
        return AdminDashboardResponse.builder()
                .totalUsers(userRepository.count())
                .totalCourses(courseRepository.count())
                .activeCourses(courseRepository.countByActiveTrue())
                .totalEnrollments(enrollmentRepository.count())
                .totalSessions(sessionRepository.count())
                .totalTutors(tutorProfileRepository.count())
                .totalStudents(enrollmentRepository.count()) // Approximation
                .totalLocations(locationRepository.count())
                .build();
    }

    /**
     * Get tutor dashboard with their personal statistics
     */
    public TutorDashboardResponse getTutorDashboard() {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }

        Long userId = currentUser.getId();
        LocalDateTime now = LocalDateTime.now();

        // Get tutor profile
        TutorProfileResponse profile = tutorProfileRepository.findByUserId(userId)
                .map(TutorProfileResponse::fromEntity)
                .orElse(null);

        // Get recent courses (last 5)
        List<CourseResponse> recentCourses = courseRepository.findByTutorUserId(userId, PageRequest.of(0, 5))
                .getContent()
                .stream()
                .map(CourseResponse::fromEntity)
                .collect(Collectors.toList());

        // Get upcoming sessions (next 5)
        List<SessionResponse> upcomingSessions = sessionRepository.findByTutorUserId(userId)
                .stream()
                .filter(s -> s.getStartTime() != null && s.getStartTime().isAfter(now))
                .sorted((a, b) -> a.getStartTime().compareTo(b.getStartTime()))
                .limit(5)
                .map(SessionResponse::fromEntity)
                .collect(Collectors.toList());

        return TutorDashboardResponse.builder()
                .myCourses(courseRepository.countByTutorUserId(userId))
                .myStudents(enrollmentRepository.countStudentsByTutorUserId(userId))
                .mySessions(sessionRepository.countByTutorUserId(userId))
                .upcomingSessions(sessionRepository.countUpcomingByTutorUserId(userId, now))
                .profile(profile)
                .recentCourses(recentCourses)
                .upcomingSessionsList(upcomingSessions)
                .build();
    }

    /**
     * Get student dashboard with their personal statistics
     */
    public StudentDashboardResponse getStudentDashboard() {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }

        Long userId = currentUser.getId();
        LocalDateTime now = LocalDateTime.now();

        // Get recent enrollments (last 5)
        List<EnrollmentResponse> recentEnrollments = enrollmentRepository.findByUserId(userId, PageRequest.of(0, 5))
                .getContent()
                .stream()
                .map(EnrollmentResponse::fromEntity)
                .collect(Collectors.toList());

        // Get upcoming sessions
        List<SessionResponse> upcomingSessions = sessionRepository.findUpcomingForStudent(userId, now)
                .stream()
                .limit(5)
                .map(SessionResponse::fromEntity)
                .collect(Collectors.toList());

        return StudentDashboardResponse.builder()
                .myEnrollments(enrollmentRepository.countByUserId(userId))
                .activeEnrollments(enrollmentRepository.countActiveByUserId(userId))
                .upcomingSessions((long) upcomingSessions.size())
                .availableCourses(courseRepository.countByActiveTrue())
                .recentEnrollments(recentEnrollments)
                .upcomingSessionsList(upcomingSessions)
                .build();
    }
}
