package backend.asset.service;

import backend.asset.dto.SessionRequest;
import backend.asset.dto.SessionResponse;
import backend.asset.entity.Course;
import backend.asset.entity.Session;
import backend.asset.entity.User;
import backend.asset.repository.CourseRepository;
import backend.asset.repository.SessionRepository;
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
public class SessionService {
    private final SessionRepository sessionRepository;
    private final CourseRepository courseRepository;
    private final OwnershipService ownershipService;

    public SessionService(SessionRepository sessionRepository,
                         CourseRepository courseRepository,
                         OwnershipService ownershipService) {
        this.sessionRepository = sessionRepository;
        this.courseRepository = courseRepository;
        this.ownershipService = ownershipService;
    }

    public List<SessionResponse> getAllSessions() {
        return sessionRepository.findAll().stream()
                .map(SessionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public Page<SessionResponse> getAllSessions(Pageable pageable) {
        return sessionRepository.findAll(pageable).map(SessionResponse::fromEntity);
    }

    public Optional<SessionResponse> getSessionById(Long id) {
        return sessionRepository.findById(id).map(SessionResponse::fromEntity);
    }

    public List<SessionResponse> getSessionsByCourse(Long courseId) {
        return sessionRepository.findByCourseId(courseId).stream()
                .map(SessionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<SessionResponse> getSessionsByStatus(Session.SessionStatus status) {
        return sessionRepository.findByStatus(status).stream()
                .map(SessionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Get sessions for courses owned by the current tutor
     */
    public Page<SessionResponse> getMySessions(Pageable pageable) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return sessionRepository.findByTutorUserId(currentUser.getId(), pageable)
                .map(SessionResponse::fromEntity);
    }

    /**
     * Get sessions for courses the current student is enrolled in
     */
    public Page<SessionResponse> getEnrolledSessions(Pageable pageable) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return sessionRepository.findByEnrolledStudent(currentUser.getId(), pageable)
                .map(SessionResponse::fromEntity);
    }

    /**
     * Get upcoming sessions for a student
     */
    public List<SessionResponse> getUpcomingSessionsForStudent() {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return sessionRepository.findUpcomingForStudent(currentUser.getId(), LocalDateTime.now())
                .stream()
                .map(SessionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public SessionResponse createSession(SessionRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + request.getCourseId()));

        Session session = new Session();
        session.setTitle(request.getTitle());
        session.setDescription(request.getDescription());
        session.setCourse(course);
        session.setStartTime(request.getStartTime());
        session.setEndTime(request.getEndTime());
        session.setMeetingLink(request.getMeetingLink());
        session.setRecordingLink(request.getRecordingLink());
        session.setStatus(parseStatus(request.getStatus()));

        Session savedSession = sessionRepository.save(session);
        return SessionResponse.fromEntity(savedSession);
    }

    /**
     * Create session with ownership check (must own the course)
     */
    @Transactional
    public SessionResponse createSessionWithOwnershipCheck(SessionRequest request) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserCourseOwner(request.getCourseId())) {
            throw new AccessDeniedException("You can only create sessions for your own courses");
        }
        return createSession(request);
    }

    @Transactional
    public SessionResponse updateSession(Long id, SessionRequest request) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session not found with id: " + id));

        session.setTitle(request.getTitle());
        session.setDescription(request.getDescription());
        session.setStartTime(request.getStartTime());
        session.setEndTime(request.getEndTime());
        session.setMeetingLink(request.getMeetingLink());
        session.setRecordingLink(request.getRecordingLink());
        if (request.getStatus() != null) {
            session.setStatus(parseStatus(request.getStatus()));
        }

        // Only admin can change the course of a session
        if (request.getCourseId() != null && ownershipService.isAdmin()) {
            Course course = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> new RuntimeException("Course not found with id: " + request.getCourseId()));
            session.setCourse(course);
        }

        Session savedSession = sessionRepository.save(session);
        return SessionResponse.fromEntity(savedSession);
    }

    /**
     * Update session with ownership check
     */
    @Transactional
    public SessionResponse updateSessionWithOwnershipCheck(Long id, SessionRequest request) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserSessionOwner(id)) {
            throw new AccessDeniedException("You can only edit sessions for your own courses");
        }
        return updateSession(id, request);
    }

    @Transactional
    public void deleteSession(Long id) {
        if (!sessionRepository.existsById(id)) {
            throw new RuntimeException("Session not found with id: " + id);
        }
        sessionRepository.deleteById(id);
    }

    /**
     * Delete session with ownership check
     */
    @Transactional
    public void deleteSessionWithOwnershipCheck(Long id) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserSessionOwner(id)) {
            throw new AccessDeniedException("You can only delete sessions for your own courses");
        }
        deleteSession(id);
    }

    private Session.SessionStatus parseStatus(String status) {
        if (status == null || status.isEmpty()) {
            return Session.SessionStatus.SCHEDULED;
        }
        try {
            return Session.SessionStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            return Session.SessionStatus.SCHEDULED;
        }
    }
}
