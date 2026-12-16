package com.greennest.guesthouse.security.controller;

import com.greennest.guesthouse.security.CurrentUser;
import com.greennest.guesthouse.security.dto.AuthDtos.LoginRequest;
import com.greennest.guesthouse.security.dto.AuthDtos.LoginResponse;
import com.greennest.guesthouse.security.service.AuthService;
import com.greennest.guesthouse.user.dto.UserDto;
import com.greennest.guesthouse.user.dto.UserDtos.UserForm;
import com.greennest.guesthouse.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService service;
    private final CurrentUser currentUser;
    private final UserService users;

    public AuthController(AuthService service, CurrentUser currentUser, UserService users) {
        this.users = users;
        this.service = service;
        this.currentUser = currentUser;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) { return service.login(request); }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void register(@Valid @RequestBody UserForm form) { users.register(form); }

    @GetMapping("/me")
    public UserDto me() { return UserDto.from(currentUser.get()); }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@RequestHeader("Authorization") String header) { service.logout(header.substring(7)); }
}
