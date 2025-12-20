package backend.asset.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CourseRequest {
    @NotBlank
    private String title;

    private String description;

    private String subject;

    private String level;

    private BigDecimal price;

    private Integer duration;

    private Boolean active = true;

    // Tutor profile ID - if null, will try to get from current user
    private Long tutorId;
}
