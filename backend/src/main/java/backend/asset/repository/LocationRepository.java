package backend.asset.repository;

import backend.asset.entity.Location;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocationRepository extends JpaRepository<Location, Long> {
    Optional<Location> findByVillageCode(String villageCode);

    Optional<Location> findByVillageName(String villageName);

    boolean existsByVillageCode(String villageCode);

    boolean existsByVillageName(String villageName);

    List<Location> findByProvinceCode(String provinceCode);

    List<Location> findByProvinceName(String provinceName);

    List<Location> findByDistrictCode(String districtCode);

    List<Location> findByDistrictName(String districtName);

    List<Location> findBySectorCode(String sectorCode);

    List<Location> findBySectorName(String sectorName);

    List<Location> findByCellCode(String cellCode);

    List<Location> findByCellName(String cellName);

    Page<Location> findByProvinceCode(String provinceCode, Pageable pageable);

    Page<Location> findByProvinceName(String provinceName, Pageable pageable);

    Page<Location> findByDistrictCode(String districtCode, Pageable pageable);

    Page<Location> findBySectorCode(String sectorCode, Pageable pageable);

    Page<Location> findByCellCode(String cellCode, Pageable pageable);

    List<Location> findAll(Sort sort);

    Page<Location> findAll(Pageable pageable);
}
