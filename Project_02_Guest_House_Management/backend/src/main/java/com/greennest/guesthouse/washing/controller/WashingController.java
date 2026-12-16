package com.greennest.guesthouse.washing.controller;

import com.greennest.guesthouse.washing.dto.WashingDtos.MachineDto;
import com.greennest.guesthouse.washing.dto.WashingDtos.SessionDto;
import com.greennest.guesthouse.washing.service.WashingService;
import com.greennest.guesthouse.security.CurrentUser;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class WashingController {
    private final WashingService service;
    private final CurrentUser currentUser;

    public WashingController(WashingService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/api/washing")
    public MachineDto status() { return service.status(); }

    @GetMapping("/api/washing/history")
    public List<SessionDto> history() { return service.history(); }

    @PostMapping("/api/washing/start")
    public MachineDto start() { return service.start(currentUser.get()); }

    @PostMapping("/api/washing/release")
    public MachineDto release() { return service.release(currentUser.get()); }

    @PostMapping("/api/admin/washing/force-release")
    public MachineDto forceRelease() { return service.forceRelease(); }
}
