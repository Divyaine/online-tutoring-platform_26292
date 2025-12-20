package backend.asset.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "locations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = {"id"})
@ToString(of = {"id", "provinceName", "districtName"})
public class Location {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String provinceCode;

    @Column(nullable = false)
    private String provinceName;

    @Column(nullable = false)
    private String districtCode;

    @Column(nullable = false)
    private String districtName;

    @Column(nullable = false)
    private String sectorCode;

    @Column(nullable = false)
    private String sectorName;

    @Column(nullable = false)
    private String cellCode;

    @Column(nullable = false)
    private String cellName;

    @Column(nullable = false)
    private String villageCode;

    @Column(nullable = false)
    private String villageName;

    @OneToMany(mappedBy = "location")
    @JsonIgnore
    private List<User> users = new ArrayList<>();
}
