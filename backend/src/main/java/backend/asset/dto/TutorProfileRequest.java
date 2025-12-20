package backend.asset.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class TutorProfileRequest {
    private Long userId;
    private String bio;
    private String specialization;
    private BigDecimal hourlyRate;
    private Integer yearsOfExperience;
    private String education;
}
