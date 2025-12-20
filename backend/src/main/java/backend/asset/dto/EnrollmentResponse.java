package backend.asset.dto;

import backend.asset.entity.Enrollment;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EnrollmentResponse {
    private Long id;
    private UserInfo user;
    private CourseInfo course;
    private String status;
    private LocalDateTime enrolledAt;
    private LocalDateTime completedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private Long id;
        private String username;
        private String firstName;
        private String lastName;
        private String email;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CourseInfo {
        private Long id;
        private String title;
        private String subject;
    }

    public static EnrollmentResponse fromEntity(Enrollment enrollment) {
        EnrollmentResponse response = new EnrollmentResponse();
        response.setId(enrollment.getId());
        response.setStatus(enrollment.getStatus() != null ? enrollment.getStatus().name() : null);
        response.setEnrolledAt(enrollment.getEnrolledAt());
        response.setCompletedAt(enrollment.getCompletedAt());

        if (enrollment.getUser() != null) {
            UserInfo userInfo = new UserInfo();
            userInfo.setId(enrollment.getUser().getId());
            userInfo.setUsername(enrollment.getUser().getUsername());
            userInfo.setFirstName(enrollment.getUser().getFirstName());
            userInfo.setLastName(enrollment.getUser().getLastName());
            userInfo.setEmail(enrollment.getUser().getEmail());
            response.setUser(userInfo);
        }

        if (enrollment.getCourse() != null) {
            CourseInfo courseInfo = new CourseInfo();
            courseInfo.setId(enrollment.getCourse().getId());
            courseInfo.setTitle(enrollment.getCourse().getTitle());
            courseInfo.setSubject(enrollment.getCourse().getSubject());
            response.setCourse(courseInfo);
        }

        return response;
    }
}
