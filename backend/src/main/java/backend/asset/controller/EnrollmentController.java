package backend.asset.controller;

import backend.asset.dto.EnrollmentRequest;
import backend.asset.dto.EnrollmentResponse;
import backend.asset.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {
    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    /**
     * Get all enrollments (ADMIN only)
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<EnrollmentResponse>> getAllEnrollments(Pageable pageable) {
        return ResponseEntity.ok(enrollmentService.getAllEnrollments(pageable));
    }

    /**
     * Get my enrollments (STUDENT - shows courses they're enrolled in)
     */
    @GetMapping("/my-enrollments")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Page<EnrollmentResponse>> getMyEnrollments(Pageable pageable) {
        return ResponseEntity.ok(enrollmentService.getMyEnrollments(pageable));
    }

    /**
     * Get my students (TUTOR - shows students enrolled in their courses)
     */
    @GetMapping("/my-students")
    @PreAuthorize("hasRole('TUTOR')")
    public ResponseEntity<Page<EnrollmentResponse>> getMyStudents(Pageable pageable) {
        return ResponseEntity.ok(enrollmentService.getMyStudentEnrollments(pageable));
    }

    /**
     * Get enrollment by ID
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EnrollmentResponse> getEnrollmentById(@PathVariable Long id) {
        return enrollmentService.getEnrollmentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Self-enroll in a course (STUDENT only)
     */
    @PostMapping("/enroll/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<EnrollmentResponse> selfEnroll(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.selfEnroll(courseId));
    }

    /**
     * Self-unenroll from a course (STUDENT only)
     */
    @DeleteMapping("/unenroll/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> selfUnenroll(@PathVariable Long courseId) {
        enrollmentService.selfUnenroll(courseId);
        return ResponseEntity.ok().build();
    }

    /**
     * Check if current user is enrolled in a course
     */
    @GetMapping("/check/{courseId}")
    public ResponseEntity<Map<String, Boolean>> checkEnrollment(@PathVariable Long courseId) {
        boolean enrolled = enrollmentService.isEnrolledInCourse(courseId);
        return ResponseEntity.ok(Map.of("enrolled", enrolled));
    }

    /**
     * Create enrollment (ADMIN only - can enroll any user)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EnrollmentResponse> createEnrollment(@Valid @RequestBody EnrollmentRequest request) {
        return ResponseEntity.ok(enrollmentService.createEnrollment(request));
    }

    /**
     * Update enrollment status (ADMIN only)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EnrollmentResponse> updateEnrollment(@PathVariable Long id,
            @Valid @RequestBody EnrollmentRequest request) {
        return ResponseEntity.ok(enrollmentService.updateEnrollment(id, request));
    }

    /**
     * Delete enrollment (ADMIN only)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteEnrollment(@PathVariable Long id) {
        enrollmentService.deleteEnrollment(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Get enrollments by user (ADMIN only)
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<EnrollmentResponse>> getEnrollmentsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByUser(userId));
    }

    /**
     * Get enrollments by course (ADMIN or course owner)
     */
    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<List<EnrollmentResponse>> getEnrollmentsByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByCourse(courseId));
    }
}
