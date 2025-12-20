package backend.asset.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EnrollmentRequest {
    @NotNull
    private Long userId;

    @NotNull
    private Long courseId;

    private String status = "ACTIVE";
}
