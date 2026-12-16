package com.greennest.guesthouse.bed.controller;

import com.greennest.guesthouse.bed.dto.BedDtos.AssignForm;
import com.greennest.guesthouse.bed.dto.BedDtos.BedDto;
import com.greennest.guesthouse.bed.dto.BedDtos.BedForm;
import com.greennest.guesthouse.bed.service.BedService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class BedController {
    private final BedService service;

    public BedController(BedService service) { this.service = service; }

    @GetMapping("/api/beds")
    public List<BedDto> list() { return service.list(); }

    @PostMapping("/api/admin/beds")
    @ResponseStatus(HttpStatus.CREATED)
    public BedDto create(@Valid @RequestBody BedForm form) { return service.create(form); }

    @PostMapping("/api/admin/beds/{id}/assign")
    public BedDto assign(@PathVariable Long id, @Valid @RequestBody AssignForm form) { return service.assign(id, form); }

    @PostMapping("/api/admin/beds/{id}/vacate")
    public BedDto vacate(@PathVariable Long id) { return service.vacate(id); }
}
