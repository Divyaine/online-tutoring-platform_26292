package backend.asset.dto;

import backend.asset.entity.Session;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SessionResponse {
    private Long id;
    private CourseInfo course;
    private String title;
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String meetingLink;
    private String recordingLink;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CourseInfo {
        private Long id;
        private String title;
        private String subject;
    }

    public static SessionResponse fromEntity(Session session) {
        SessionResponse response = new SessionResponse();
        response.setId(session.getId());
        response.setTitle(session.getTitle());
        response.setDescription(session.getDescription());
        response.setStartTime(session.getStartTime());
        response.setEndTime(session.getEndTime());
        response.setMeetingLink(session.getMeetingLink());
        response.setRecordingLink(session.getRecordingLink());
        response.setStatus(session.getStatus() != null ? session.getStatus().name() : null);
        response.setCreatedAt(session.getCreatedAt());
        response.setUpdatedAt(session.getUpdatedAt());

        if (session.getCourse() != null) {
            CourseInfo courseInfo = new CourseInfo();
            courseInfo.setId(session.getCourse().getId());
            courseInfo.setTitle(session.getCourse().getTitle());
            courseInfo.setSubject(session.getCourse().getSubject());
            response.setCourse(courseInfo);
        }

        return response;
    }
}
