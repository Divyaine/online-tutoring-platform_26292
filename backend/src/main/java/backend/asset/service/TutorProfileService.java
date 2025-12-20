package backend.asset.service;

import backend.asset.dto.TutorProfileRequest;
import backend.asset.dto.TutorProfileResponse;
import backend.asset.entity.TutorProfile;
import backend.asset.entity.User;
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
public class TutorProfileService {
    private final TutorProfileRepository tutorProfileRepository;
    private final UserRepository userRepository;
    private final OwnershipService ownershipService;

    public TutorProfileService(TutorProfileRepository tutorProfileRepository,
                               UserRepository userRepository,
                               OwnershipService ownershipService) {
        this.tutorProfileRepository = tutorProfileRepository;
        this.userRepository = userRepository;
        this.ownershipService = ownershipService;
    }

    public Page<TutorProfileResponse> getAllTutorProfiles(Pageable pageable) {
        return tutorProfileRepository.findAll(pageable).map(TutorProfileResponse::fromEntity);
    }

    public Optional<TutorProfileResponse> getTutorProfileById(Long id) {
        return tutorProfileRepository.findById(id).map(TutorProfileResponse::fromEntity);
    }

    public Optional<TutorProfileResponse> getTutorProfileByUserId(Long userId) {
        return tutorProfileRepository.findByUserId(userId).map(TutorProfileResponse::fromEntity);
    }

    public List<TutorProfileResponse> getTutorProfilesBySpecialization(String specialization) {
        return tutorProfileRepository.findBySpecialization(specialization).stream()
                .map(TutorProfileResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public TutorProfileResponse createTutorProfile(TutorProfileRequest request) {
        // Get user - either from request or current user
        User user;
        if (request.getUserId() != null) {
            user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getUserId()));
        } else {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("Current user not found"));
        }

        // Check if profile already exists
        if (tutorProfileRepository.existsByUserId(user.getId())) {
            throw new RuntimeException("Tutor profile already exists for this user");
        }

        TutorProfile profile = new TutorProfile();
        profile.setUser(user);
        profile.setBio(request.getBio());
        profile.setSpecialization(request.getSpecialization());
        profile.setHourlyRate(request.getHourlyRate());
        profile.setYearsOfExperience(request.getYearsOfExperience());
        profile.setEducation(request.getEducation());

        TutorProfile savedProfile = tutorProfileRepository.save(profile);
        return TutorProfileResponse.fromEntity(savedProfile);
    }

    @Transactional
    public TutorProfileResponse updateTutorProfile(Long id, TutorProfileRequest request) {
        TutorProfile profile = tutorProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tutor profile not found with id: " + id));

        if (request.getBio() != null) {
            profile.setBio(request.getBio());
        }
        if (request.getSpecialization() != null) {
            profile.setSpecialization(request.getSpecialization());
        }
        if (request.getHourlyRate() != null) {
            profile.setHourlyRate(request.getHourlyRate());
        }
        if (request.getYearsOfExperience() != null) {
            profile.setYearsOfExperience(request.getYearsOfExperience());
        }
        if (request.getEducation() != null) {
            profile.setEducation(request.getEducation());
        }

        TutorProfile savedProfile = tutorProfileRepository.save(profile);
        return TutorProfileResponse.fromEntity(savedProfile);
    }

    @Transactional
    public void deleteTutorProfile(Long id) {
        if (!tutorProfileRepository.existsById(id)) {
            throw new RuntimeException("Tutor profile not found with id: " + id);
        }
        tutorProfileRepository.deleteById(id);
    }

    /**
     * Get the current user's tutor profile
     */
    public Optional<TutorProfileResponse> getMyProfile() {
        User currentUser = ownershipService.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User not authenticated");
        }
        return tutorProfileRepository.findByUserId(currentUser.getId())
                .map(TutorProfileResponse::fromEntity);
    }

    /**
     * Update tutor profile with ownership check
     */
    @Transactional
    public TutorProfileResponse updateTutorProfileWithOwnershipCheck(Long id, TutorProfileRequest request) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserTutorProfileOwner(id)) {
            throw new AccessDeniedException("You can only edit your own tutor profile");
        }
        return updateTutorProfile(id, request);
    }

    /**
     * Delete tutor profile with ownership check
     */
    @Transactional
    public void deleteTutorProfileWithOwnershipCheck(Long id) {
        if (!ownershipService.isAdmin() && !ownershipService.isCurrentUserTutorProfileOwner(id)) {
            throw new AccessDeniedException("You can only delete your own tutor profile");
        }
        deleteTutorProfile(id);
    }
}
