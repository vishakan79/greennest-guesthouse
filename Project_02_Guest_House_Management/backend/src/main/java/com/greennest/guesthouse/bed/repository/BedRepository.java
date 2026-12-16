package com.greennest.guesthouse.bed.repository;

import com.greennest.guesthouse.bed.entity.Bed;
import com.greennest.guesthouse.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BedRepository extends JpaRepository<Bed, Long> {
    List<Bed> findAllByOrderByBedNumberAsc();
    boolean existsByBedNumberIgnoreCase(String bedNumber);
    Optional<Bed> findByOccupant(User occupant);
}
