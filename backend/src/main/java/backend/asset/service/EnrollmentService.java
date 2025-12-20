package backend.asset.service;

import backend.asset.dto.EnrollmentRequest;
import backend.asset.dto.EnrollmentResponse;
import backend.asset.entity.Course;
import backend.asset.entity.Enrollment;
import backend.asset.entity.User;
import backend.asset.repository.CourseRepository;
import backend.asset.repository.EnrollmentRepository;
import backend.asset.repository.UserRepository;
import backend.asset.security.OwnershipService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final OwnershipService ownershipService;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
                             UserRepository userRepository,
                             CourseRepository courseRepository,
                             OwnershipService ownershipService) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.ownershipService = ownershipService;
    }

    public List<EnrollmentResponse> getAllEnrollments() {
        return enrollmentRepository.findAll().stream()
                .map(EnrollmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public Page<EnrollmentResponse> getAllEnrollments(Pageable pageable) {
        return enrollmentRepository.findAll(pageable).map(EnrollmentResponse::fromEntity);
    }

    public Optional<EnrollmentResponse> getEnrollmentById(Long id) {
        return enrollmentRepository.findById(id).map(EnrollmentResponse::fromEntity);
    }

    public List<EnrollmentResponse> getEnrollmentsByUser(Long userId) {
        return enrollmentRepository.findByUserId(userId).stream()
                .map(EnrollmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<EnrollmentResponse> getEnrollmentsByCourse(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId).stream()
                .map(EnrollmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Get current user's enrollments
     */
    public Page<EnrollmentResponse> getMyEnrollments(Pageable pageable) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return enrollmentRepository.findByUserId(currentUser.getId(), pageable)
                .map(EnrollmentResponse::fromEntity);
    }

    /**
     * Get enrollments for tutor's courses (students in my courses)
     */
    public Page<EnrollmentResponse> getMyStudentEnrollments(Pageable pageable) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return enrollmentRepository.findByTutorUserId(currentUser.getId(), pageable)
                .map(EnrollmentResponse::fromEntity);
    }

    @Transactional
    public EnrollmentResponse createEnrollment(EnrollmentRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));

        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + request.getCourseId()));

        // Check if enrollment already exists
        if (enrollmentRepository.existsByUserAndCourse(user, course)) {
            throw new RuntimeException("User is already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(user);
        enrollment.setCourse(course);
        enrollment.setStatus(parseStatus(request.getStatus()));

        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(savedEnrollment);
    }

    /**
     * Self-enroll in a course (for students)
     */
    @Transactional
    public EnrollmentResponse selfEnroll(Long courseId) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));

        // Check if course is active
        if (!course.getActive()) {
            throw new RuntimeException("Cannot enroll in an inactive course");
        }

        // Check if enrollment already exists
        if (enrollmentRepository.existsByUserAndCourse(currentUser, course)) {
            throw new RuntimeException("You are already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(currentUser);
        enrollment.setCourse(course);
        enrollment.setStatus(Enrollment.EnrollmentStatus.ACTIVE);

        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(savedEnrollment);
    }

    /**
     * Self-unenroll from a course (for students)
     */
    @Transactional
    public void selfUnenroll(Long courseId) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }

        Enrollment enrollment = enrollmentRepository.findByUserIdAndCourseId(currentUser.getId(), courseId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found"));

        enrollmentRepository.delete(enrollment);
    }

    @Transactional
    public EnrollmentResponse updateEnrollment(Long id, EnrollmentRequest request) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Enrollment not found with id: " + id));

        if (request.getStatus() != null) {
            Enrollment.EnrollmentStatus newStatus = parseStatus(request.getStatus());
            enrollment.setStatus(newStatus);
            if (newStatus == Enrollment.EnrollmentStatus.COMPLETED) {
                enrollment.setCompletedAt(LocalDateTime.now());
            }
        }

        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        return EnrollmentResponse.fromEntity(savedEnrollment);
    }

    @Transactional
    public void deleteEnrollment(Long id) {
        if (!enrollmentRepository.existsById(id)) {
            throw new RuntimeException("Enrollment not found with id: " + id);
        }
        enrollmentRepository.deleteById(id);
    }

    /**
     * Check if current user is enrolled in a course
     */
    public boolean isEnrolledInCourse(Long courseId) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            return false;
        }
        return enrollmentRepository.existsByUserIdAndCourseId(currentUser.getId(), courseId);
    }

    private Enrollment.EnrollmentStatus parseStatus(String status) {
        if (status == null || status.isEmpty()) {
            return Enrollment.EnrollmentStatus.ACTIVE;
        }
        try {
            return Enrollment.EnrollmentStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            return Enrollment.EnrollmentStatus.ACTIVE;
        }
    }
}
