package backend.asset.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {
    private long totalUsers;
    private long totalCourses;
    private long activeCourses;
    private long totalEnrollments;
    private long totalSessions;
    private long totalTutors;
    private long totalStudents;
    private long totalLocations;
}
