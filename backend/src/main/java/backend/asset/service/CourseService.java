package backend.asset.service;

import backend.asset.dto.CourseRequest;
import backend.asset.dto.CourseResponse;
import backend.asset.entity.Course;
import backend.asset.entity.TutorProfile;
import backend.asset.entity.User;
import backend.asset.repository.CourseRepository;
import backend.asset.repository.TutorProfileRepository;
import backend.asset.repository.UserRepository;
import backend.asset.security.OwnershipService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CourseService {
    private final CourseRepository courseRepository;
    private final TutorProfileRepository tutorProfileRepository;
    private final UserRepository userRepository;
    private final OwnershipService ownershipService;

    public CourseService(CourseRepository courseRepository,
                         TutorProfileRepository tutorProfileRepository,
                         UserRepository userRepository,
                         OwnershipService ownershipService) {
        this.courseRepository = courseRepository;
        this.tutorProfileRepository = tutorProfileRepository;
        this.userRepository = userRepository;
        this.ownershipService = ownershipService;
    }

    public Page<CourseResponse> getAllCourses(Pageable pageable) {
        return courseRepository.findAll(pageable).map(CourseResponse::fromEntity);
    }

    public Page<CourseResponse> getActiveCourses(Pageable pageable) {
        return courseRepository.findByActiveTrue(pageable).map(CourseResponse::fromEntity);
    }

    public Optional<CourseResponse> getCourseById(Long id) {
        return courseRepository.findById(id).map(CourseResponse::fromEntity);
    }

    public List<CourseResponse> getCoursesByTutor(Long tutorId) {
        return courseRepository.findByTutorId(tutorId).stream()
                .map(CourseResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<CourseResponse> getCoursesBySubject(String subject) {
        return courseRepository.findBySubject(subject).stream()
                .map(CourseResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Get courses for the current tutor (my courses)
     */
    public Page<CourseResponse> getMyCourses(Pageable pageable) {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return courseRepository.findByTutorUserId(currentUser.getId(), pageable)
                .map(CourseResponse::fromEntity);
    }

    @Transactional
    public CourseResponse createCourse(CourseRequest request) {
        Course course = new Course();
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setSubject(request.getSubject());
        course.setLevel(request.getLevel());
        course.setPrice(request.getPrice());
        course.setDuration(request.getDuration());
        course.setActive(request.getActive() != null ? request.getActive() : true);

        // Set tutor profile
        TutorProfile tutorProfile = resolveTutorProfile(request.getTutorId());
        course.setTutor(tutorProfile);

        Course savedCourse = courseRepository.save(course);
        return CourseResponse.fromEntity(savedCourse);
    }

    @Transactional
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + id));

        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setSubject(request.getSubject());
        course.setLevel(request.getLevel());
        course.setPrice(request.getPrice());
        course.setDuration(request.getDuration());
        if (request.getActive() != null) {
            course.setActive(request.getActive());
        }

        // Update tutor profile if provided (only admin can change tutor)
        if (request.getTutorId() != null && ownershipService.isAdmin()) {
            TutorProfile tutorProfile = tutorProfileRepository.findById(request.getTutorId())
                    .orElseThrow(() -> new RuntimeException("Tutor profile not found with id: " + request.getTutorId()));
            course.setTutor(tutorProfile);
        }

        Course savedCourse = courseRepository.save(course);
        return CourseResponse.fromEntity(savedCourse);
    }

    /**
     * Update course with ownership check (for tutors)
     */
    @Transactional
    public CourseResponse updateCourseWithOwnershipCheck(Long id, CourseRequest request) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserCourseOwner(id)) {
            throw new AccessDeniedException("You can only edit your own courses");
        }
        return updateCourse(id, request);
    }

    @Transactional
    public void deleteCourse(Long id) {
        if (!courseRepository.existsById(id)) {
            throw new RuntimeException("Course not found with id: " + id);
        }
        courseRepository.deleteById(id);
    }

    /**
     * Delete course with ownership check (for tutors)
     */
    @Transactional
    public void deleteCourseWithOwnershipCheck(Long id) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserCourseOwner(id)) {
            throw new AccessDeniedException("You can only delete your own courses");
        }
        deleteCourse(id);
    }

    private TutorProfile resolveTutorProfile(Long tutorId) {
        // If tutorId is provided, try to find tutor profile
        if (tutorId != null) {
            // First try to find by tutor profile ID
            Optional<TutorProfile> byProfileId = tutorProfileRepository.findById(tutorId);
            if (byProfileId.isPresent()) {
                return byProfileId.get();
            }

            // If not found, try to find by user ID (frontend might send user.id instead of tutorProfile.id)
            Optional<TutorProfile> byUserId = tutorProfileRepository.findByUserId(tutorId);
            if (byUserId.isPresent()) {
                return byUserId.get();
            }

            // Neither found - provide helpful error
            throw new RuntimeException("No tutor profile found. Please create a tutor profile first.");
        }

        // Otherwise, try to get tutor profile from the current user
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Current user not found"));

        return tutorProfileRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new RuntimeException("You must have a tutor profile to create courses. Please create a tutor profile first."));
    }
}
