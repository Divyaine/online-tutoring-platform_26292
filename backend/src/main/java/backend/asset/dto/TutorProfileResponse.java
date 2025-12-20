package backend.asset.dto;

import backend.asset.entity.TutorProfile;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TutorProfileResponse {
    private Long id;
    private UserInfo user;
    private String bio;
    private String specialization;
    private BigDecimal hourlyRate;
    private Integer yearsOfExperience;
    private String education;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private Long id;
        private String username;
        private String email;
        private String firstName;
        private String lastName;
    }

    public static TutorProfileResponse fromEntity(TutorProfile profile) {
        TutorProfileResponse response = new TutorProfileResponse();
        response.setId(profile.getId());
        response.setBio(profile.getBio());
        response.setSpecialization(profile.getSpecialization());
        response.setHourlyRate(profile.getHourlyRate());
        response.setYearsOfExperience(profile.getYearsOfExperience());
        response.setEducation(profile.getEducation());

        if (profile.getUser() != null) {
            UserInfo userInfo = new UserInfo();
            userInfo.setId(profile.getUser().getId());
            userInfo.setUsername(profile.getUser().getUsername());
            userInfo.setEmail(profile.getUser().getEmail());
            userInfo.setFirstName(profile.getUser().getFirstName());
            userInfo.setLastName(profile.getUser().getLastName());
            response.setUser(userInfo);
        }

        return response;
    }
}
