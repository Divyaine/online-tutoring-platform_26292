package backend.asset.controller;

import backend.asset.dto.SessionRequest;
import backend.asset.dto.SessionResponse;
import backend.asset.entity.Session;
import backend.asset.service.SessionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {
    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    /**
     * Get all sessions (ADMIN only)
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<SessionResponse>> getAllSessions(Pageable pageable) {
        return ResponseEntity.ok(sessionService.getAllSessions(pageable));
    }

    /**
     * Get my sessions - for tutors (sessions for courses they own)
     */
    @GetMapping("/my-sessions")
    @PreAuthorize("hasRole('TUTOR')")
    public ResponseEntity<Page<SessionResponse>> getMySessions(Pageable pageable) {
        return ResponseEntity.ok(sessionService.getMySessions(pageable));
    }

    /**
     * Get enrolled sessions - for students (sessions for courses they're enrolled in)
     */
    @GetMapping("/enrolled")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Page<SessionResponse>> getEnrolledSessions(Pageable pageable) {
        return ResponseEntity.ok(sessionService.getEnrolledSessions(pageable));
    }

    /**
     * Get upcoming sessions for current student
     */
    @GetMapping("/upcoming")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<SessionResponse>> getUpcomingSessions() {
        return ResponseEntity.ok(sessionService.getUpcomingSessionsForStudent());
    }

    /**
     * Get session by ID (accessible to ADMIN, course owner, or enrolled student)
     */
    @GetMapping("/{id}")
    public ResponseEntity<SessionResponse> getSessionById(@PathVariable Long id) {
        return sessionService.getSessionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Create a new session (must own the course or be ADMIN)
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<SessionResponse> createSession(@Valid @RequestBody SessionRequest request) {
        return ResponseEntity.ok(sessionService.createSessionWithOwnershipCheck(request));
    }

    /**
     * Update a session (must own the course or be ADMIN)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<SessionResponse> updateSession(@PathVariable Long id, @Valid @RequestBody SessionRequest request) {
        return ResponseEntity.ok(sessionService.updateSessionWithOwnershipCheck(id, request));
    }

    /**
     * Delete a session (must own the course or be ADMIN)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<Void> deleteSession(@PathVariable Long id) {
        sessionService.deleteSessionWithOwnershipCheck(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Get sessions by course ID (ADMIN or course owner only)
     */
    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<List<SessionResponse>> getSessionsByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(sessionService.getSessionsByCourse(courseId));
    }

    /**
     * Get sessions by status (ADMIN only)
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SessionResponse>> getSessionsByStatus(@PathVariable Session.SessionStatus status) {
        return ResponseEntity.ok(sessionService.getSessionsByStatus(status));
    }
}
