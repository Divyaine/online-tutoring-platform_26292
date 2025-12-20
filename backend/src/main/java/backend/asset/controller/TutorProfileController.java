package backend.asset.controller;

import backend.asset.dto.TutorProfileRequest;
import backend.asset.dto.TutorProfileResponse;
import backend.asset.service.TutorProfileService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tutor-profiles")
public class TutorProfileController {
    private final TutorProfileService tutorProfileService;

    public TutorProfileController(TutorProfileService tutorProfileService) {
        this.tutorProfileService = tutorProfileService;
    }

    /**
     * Get all tutor profiles (ADMIN only)
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<TutorProfileResponse>> getAllTutorProfiles(Pageable pageable) {
        return ResponseEntity.ok(tutorProfileService.getAllTutorProfiles(pageable));
    }

    /**
     * Get my tutor profile (for current authenticated tutor)
     */
    @GetMapping("/my-profile")
    @PreAuthorize("hasRole('TUTOR')")
    public ResponseEntity<TutorProfileResponse> getMyProfile() {
        return tutorProfileService.getMyProfile()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Get tutor profile by ID (all authenticated users)
     */
    @GetMapping("/{id}")
    public ResponseEntity<TutorProfileResponse> getTutorProfileById(@PathVariable Long id) {
        return tutorProfileService.getTutorProfileById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Get tutor profile by user ID (all authenticated users)
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<TutorProfileResponse> getTutorProfileByUserId(@PathVariable Long userId) {
        return tutorProfileService.getTutorProfileByUserId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Create tutor profile (TUTOR can create their own, ADMIN can create for anyone)
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<TutorProfileResponse> createTutorProfile(@RequestBody TutorProfileRequest request) {
        return ResponseEntity.ok(tutorProfileService.createTutorProfile(request));
    }

    /**
     * Update tutor profile (must own the profile or be ADMIN)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<TutorProfileResponse> updateTutorProfile(@PathVariable Long id,
            @RequestBody TutorProfileRequest request) {
        return ResponseEntity.ok(tutorProfileService.updateTutorProfileWithOwnershipCheck(id, request));
    }

    /**
     * Delete tutor profile (must own the profile or be ADMIN)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TUTOR', 'ADMIN')")
    public ResponseEntity<Void> deleteTutorProfile(@PathVariable Long id) {
        tutorProfileService.deleteTutorProfileWithOwnershipCheck(id);
        return ResponseEntity.ok().build();
    }

    /**
     * Get tutor profiles by specialization (all authenticated users)
     */
    @GetMapping("/specialization/{specialization}")
    public ResponseEntity<List<TutorProfileResponse>> getTutorProfilesBySpecialization(@PathVariable String specialization) {
        return ResponseEntity.ok(tutorProfileService.getTutorProfilesBySpecialization(specialization));
    }
}
