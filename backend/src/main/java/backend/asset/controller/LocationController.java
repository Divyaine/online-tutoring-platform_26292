package backend.asset.controller;

import backend.asset.entity.Location;
import backend.asset.repository.LocationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {
    private final LocationRepository locationRepository;

    public LocationController(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    /**
     * Get all locations with pagination (all authenticated users)
     */
    @GetMapping
    public ResponseEntity<Page<Location>> getAllLocations(Pageable pageable) {
        return ResponseEntity.ok(locationRepository.findAll(pageable));
    }

    /**
     * Get all locations sorted (all authenticated users)
     */
    @GetMapping("/all")
    public ResponseEntity<List<Location>> getAllLocationsSorted(@RequestParam(defaultValue = "id") String sortBy) {
        return ResponseEntity.ok(locationRepository.findAll(Sort.by(sortBy)));
    }

    /**
     * Get location by ID (all authenticated users)
     */
    @GetMapping("/{id}")
    public ResponseEntity<Location> getLocationById(@PathVariable Long id) {
        return locationRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Create a location (ADMIN only)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Location> createLocation(@RequestBody Location location) {
        return ResponseEntity.ok(locationRepository.save(location));
    }

    /**
     * Update a location (ADMIN only)
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Location> updateLocation(@PathVariable Long id, @RequestBody Location locationDetails) {
        return locationRepository.findById(id)
                .map(location -> {
                    location.setProvinceCode(locationDetails.getProvinceCode());
                    location.setProvinceName(locationDetails.getProvinceName());
                    location.setDistrictCode(locationDetails.getDistrictCode());
                    location.setDistrictName(locationDetails.getDistrictName());
                    location.setSectorCode(locationDetails.getSectorCode());
                    location.setSectorName(locationDetails.getSectorName());
                    location.setCellCode(locationDetails.getCellCode());
                    location.setCellName(locationDetails.getCellName());
                    location.setVillageCode(locationDetails.getVillageCode());
                    location.setVillageName(locationDetails.getVillageName());
                    return ResponseEntity.ok(locationRepository.save(location));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Delete a location (ADMIN only)
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteLocation(@PathVariable Long id) {
        if (locationRepository.existsById(id)) {
            locationRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Get locations by province code (all authenticated users)
     */
    @GetMapping("/province/{provinceCode}")
    public ResponseEntity<List<Location>> getLocationsByProvinceCode(@PathVariable String provinceCode) {
        return ResponseEntity.ok(locationRepository.findByProvinceCode(provinceCode));
    }

    /**
     * Get locations by province name (all authenticated users)
     */
    @GetMapping("/province/name/{provinceName}")
    public ResponseEntity<List<Location>> getLocationsByProvinceName(@PathVariable String provinceName) {
        return ResponseEntity.ok(locationRepository.findByProvinceName(provinceName));
    }
}
