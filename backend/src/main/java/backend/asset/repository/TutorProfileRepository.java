package backend.asset.repository;

import backend.asset.entity.TutorProfile;
import backend.asset.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TutorProfileRepository extends JpaRepository<TutorProfile, Long> {
    Optional<TutorProfile> findByUser(User user);

    Optional<TutorProfile> findByUserId(Long userId);

    boolean existsByUser(User user);

    boolean existsByUserId(Long userId);

    List<TutorProfile> findBySpecialization(String specialization);

    Page<TutorProfile> findAll(Pageable pageable);
}
