package backend.asset.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SessionRequest {
    @NotBlank
    private String title;

    private String description;

    @NotNull
    private Long courseId;

    @NotNull
    private LocalDateTime startTime;

    @NotNull
    private LocalDateTime endTime;

    private String meetingLink;

    private String recordingLink;

    private String status = "SCHEDULED";
}
