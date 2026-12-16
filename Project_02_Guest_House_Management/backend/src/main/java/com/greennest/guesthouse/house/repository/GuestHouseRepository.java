package com.greennest.guesthouse.house.repository;

import com.greennest.guesthouse.house.entity.GuestHouse;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuestHouseRepository extends JpaRepository<GuestHouse, Long> {}
