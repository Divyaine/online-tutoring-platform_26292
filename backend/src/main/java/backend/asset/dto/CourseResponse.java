package backend.asset.dto;

import backend.asset.entity.Course;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponse {
    private Long id;
    private String title;
    private String description;
    private TutorInfo tutor;
    private String subject;
    private String level;
    private BigDecimal price;
    private Integer duration;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TutorInfo {
        private Long id;
        private String username;
        private String firstName;
        private String lastName;
        private String specialization;
    }

    public static CourseResponse fromEntity(Course course) {
        CourseResponse response = new CourseResponse();
        response.setId(course.getId());
        response.setTitle(course.getTitle());
        response.setDescription(course.getDescription());
        response.setSubject(course.getSubject());
        response.setLevel(course.getLevel());
        response.setPrice(course.getPrice());
        response.setDuration(course.getDuration());
        response.setActive(course.getActive());
        response.setCreatedAt(course.getCreatedAt());
        response.setUpdatedAt(course.getUpdatedAt());

        if (course.getTutor() != null) {
            TutorInfo tutorInfo = new TutorInfo();
            tutorInfo.setId(course.getTutor().getId());
            tutorInfo.setSpecialization(course.getTutor().getSpecialization());
            if (course.getTutor().getUser() != null) {
                tutorInfo.setUsername(course.getTutor().getUser().getUsername());
                tutorInfo.setFirstName(course.getTutor().getUser().getFirstName());
                tutorInfo.setLastName(course.getTutor().getUser().getLastName());
            }
            response.setTutor(tutorInfo);
        }

        return response;
    }
}
