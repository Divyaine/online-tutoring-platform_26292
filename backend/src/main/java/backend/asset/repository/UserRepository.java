package backend.asset.repository;

import backend.asset.entity.Location;
import backend.asset.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.roles WHERE u.username = :username")
    Optional<User> findByUsername(@Param("username") String username);

    @Query("SELECT u FROM User u LEFT JOIN FETCH u.roles WHERE u.email = :email")
    Optional<User> findByEmail(@Param("email") String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByEmailAndEnabledTrue(String email);

    List<User> findByLocation(Location location);

    List<User> findByLocationId(Long locationId);

    @Query("SELECT u FROM User u WHERE u.location.provinceCode = :provinceCode")
    List<User> findByProvinceCode(@Param("provinceCode") String provinceCode);

    @Query("SELECT u FROM User u WHERE u.location.provinceName = :provinceName")
    List<User> findByProvinceName(@Param("provinceName") String provinceName);

    @Query("SELECT u FROM User u WHERE u.location.provinceCode = :provinceCode")
    Page<User> findByProvinceCode(@Param("provinceCode") String provinceCode, Pageable pageable);

    @Query("SELECT u FROM User u WHERE u.location.provinceName = :provinceName")
    Page<User> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);

    Optional<User> findByResetPasswordToken(String token);

    List<User> findByEnabledTrue();

    Page<User> findAll(Pageable pageable);
}
