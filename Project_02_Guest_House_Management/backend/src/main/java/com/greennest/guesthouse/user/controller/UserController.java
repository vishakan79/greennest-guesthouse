package com.greennest.guesthouse.user.controller;

import com.greennest.guesthouse.user.dto.UserDto;
import com.greennest.guesthouse.user.dto.UserDtos.ActiveRequest;
import com.greennest.guesthouse.user.dto.UserDtos.UserForm;
import com.greennest.guesthouse.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class UserController {

    private final UserService service;

    public UserController(UserService service) { this.service = service; }

    @GetMapping
    public List<UserDto> list() { return service.list(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto create(@Valid @RequestBody UserForm form) { return service.create(form); }

    @PutMapping("/{id}")
    public UserDto update(@PathVariable Long id, @Valid @RequestBody UserForm form) {
        return service.update(id, form);
    }

    @DeleteMapping("/{id}/signup")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reject(@PathVariable Long id) { service.reject(id); }

    @PatchMapping("/{id}/active")
    public UserDto setActive(@PathVariable Long id, @RequestBody ActiveRequest request) {
        return service.setActive(id, request.active());
    }
}
