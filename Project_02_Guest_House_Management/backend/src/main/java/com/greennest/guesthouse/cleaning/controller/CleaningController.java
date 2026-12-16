package com.greennest.guesthouse.cleaning.controller;

import com.greennest.guesthouse.cleaning.dto.CleaningDtos.ScheduleForm;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.ChangeForm;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.Decision;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.TaskDto;
import com.greennest.guesthouse.cleaning.dto.CleaningDtos.RequestDto;
import com.greennest.guesthouse.cleaning.service.CleaningService;
import com.greennest.guesthouse.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
public class CleaningController {
    private final CleaningService service;
    private final CurrentUser currentUser;

    public CleaningController(CleaningService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/api/cleaning")
    public List<TaskDto> list() { return service.list(); }

    @PostMapping("/api/cleaning/{id}/start")
    public TaskDto start(@PathVariable Long id) { return service.start(id, currentUser.get()); }

    @PostMapping("/api/cleaning/{id}/submit")
    public TaskDto submit(@PathVariable Long id,
                   @RequestParam(required = false) MultipartFile photo,
                   @RequestParam(required = false) String note) {
        return service.submit(id, currentUser.get(), photo, note);
    }

    @PostMapping("/api/cleaning/{id}/change-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public RequestDto requestChange(@PathVariable Long id, @Valid @RequestBody ChangeForm form) {
        return service.requestChange(id, currentUser.get(), form);
    }

    @PostMapping("/api/admin/cleaning")
    @ResponseStatus(HttpStatus.CREATED)
    public TaskDto create(@Valid @RequestBody ScheduleForm form) { return service.create(form); }

    @PutMapping("/api/admin/cleaning/{id}")
    public TaskDto update(@PathVariable Long id, @Valid @RequestBody ScheduleForm form) {
        return service.update(id, form);
    }

    @PostMapping("/api/admin/cleaning/{id}/verify")
    public TaskDto verify(@PathVariable Long id, @Valid @RequestBody Decision decision) {
        return service.verify(id, decision);
    }

    @GetMapping("/api/admin/change-requests")
    public List<RequestDto> requests() { return service.requests(); }

    @PostMapping("/api/admin/change-requests/{id}")
    public RequestDto decide(@PathVariable Long id, @Valid @RequestBody Decision decision) {
        return service.decide(id, decision);
    }
}
