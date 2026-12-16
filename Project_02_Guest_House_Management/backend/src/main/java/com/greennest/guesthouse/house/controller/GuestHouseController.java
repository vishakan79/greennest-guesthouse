package com.greennest.guesthouse.house.controller;

import com.greennest.guesthouse.house.entity.GuestHouse;
import com.greennest.guesthouse.house.service.GuestHouseService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
public class GuestHouseController {
    private final GuestHouseService service;

    public GuestHouseController(GuestHouseService service) { this.service = service; }

    @GetMapping("/api/guest-house")
    public GuestHouse get() { return service.get(); }

    @PutMapping("/api/admin/guest-house")
    public GuestHouse update(@Valid @RequestBody GuestHouse details) { return service.update(details); }
}
