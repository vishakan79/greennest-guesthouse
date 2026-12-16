package com.greennest.guesthouse.house.service;

import com.greennest.guesthouse.house.entity.GuestHouse;
import com.greennest.guesthouse.house.repository.GuestHouseRepository;
import org.springframework.stereotype.Service;

@Service
public class GuestHouseService {
    private final GuestHouseRepository repository;

    public GuestHouseService(GuestHouseRepository repository) { this.repository = repository; }

    public GuestHouse get() { return repository.findById(1L).orElseThrow(); }

    /** There is exactly one guest house, so an update always writes row 1. */
    public GuestHouse update(GuestHouse details) {
        details.resetId();
        return repository.save(details);
    }
}
