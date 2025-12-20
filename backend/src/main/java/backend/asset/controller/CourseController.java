package backend.asset.controller;

import backend.asset.dto.CourseRequest;
import backend.asset.dto.CourseResponse;
import backend.asset.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {
    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    /**
     * Get all courses (ADMIN only)
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<CourseResponse>> getAllCourses(Pageable pageable) {
        return ResponseEntity.ok(courseService.getAllCourses(pageable));
    }

    /**
     * Get active courses for browsing (all authenticated users)
     */
    @GetMapping("/active")
    public ResponseEntity<Page<CourseResponse>> getActiveCourses(Pageable pageable) {
        return ResponseEntity.ok(courseService.getActiveCourses(pageable));
    }

    /**
     * Get my courses (TUTOR only - returns courses owned by current user)
     */
    @GetMapping("/my-courses")
    @PreAuthorize("hasRole('TUTOR')")
    public ResponseEntity<Page<CourseResponse>> getMyCourses(Pageable pageable) {
        return ResponseEntity.ok(courseService.getMyCourses(pageable));
    }

    /**
     * Get single course by ID (all authenticated users)
     */
    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable Long id) {
        return courseService.getCourseById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Create a new course (TUTOR or ADMIN)
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<CourseResponse> createCourse(@Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(courseService.createCourse(request));
    }

    /**
     * Update a course (must be owner or ADMIN)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<CourseResponse> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(courseService.updateCourseWithOwnershipCheck(id, request));
    }

    /**
     * Delete a course (must be owner or ADMIN)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourseWithOwnershipCheck(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Get courses by tutor profile ID (ADMIN only for viewing other tutors' courses)
     */
    @GetMapping("/tutor/{tutorId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CourseResponse>> getCoursesByTutor(@PathVariable Long tutorId) {
        return ResponseEntity.ok(courseService.getCoursesByTutor(tutorId));
    }

    /**
     * Get courses by subject (all authenticated users)
     */
    @GetMapping("/subject/{subject}")
    public ResponseEntity<List<CourseResponse>> getCoursesBySubject(@PathVariable String subject) {
        return ResponseEntity.ok(courseService.getCoursesBySubject(subject));
    }
}
