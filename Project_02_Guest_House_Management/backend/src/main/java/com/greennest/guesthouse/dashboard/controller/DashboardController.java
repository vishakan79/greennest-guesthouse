package com.greennest.guesthouse.dashboard.controller;

import com.greennest.guesthouse.dashboard.dto.DashboardDtos.Stats;
import com.greennest.guesthouse.dashboard.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {
    private final DashboardService service;

    public DashboardController(DashboardService service) { this.service = service; }

    @GetMapping("/api/admin/dashboard")
    public Stats stats() { return service.stats(); }
}
