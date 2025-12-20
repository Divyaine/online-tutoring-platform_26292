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
public class StudentDashboardResponse {
    private long myEnrollments;
    private long activeEnrollments;
    private long upcomingSessions;
    private long availableCourses;
    private List<EnrollmentResponse> recentEnrollments;
    private List<SessionResponse> upcomingSessionsList;
}
