package backend.asset.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TutorDashboardResponse {
    private long myCourses;
    private long myStudents;
    private long mySessions;
    private long upcomingSessions;
    private TutorProfileResponse profile;
    private List<CourseResponse> recentCourses;
    private List<SessionResponse> upcomingSessionsList;
}
