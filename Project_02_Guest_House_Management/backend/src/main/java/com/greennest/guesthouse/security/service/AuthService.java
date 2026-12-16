package com.greennest.guesthouse.security.service;

import com.greennest.guesthouse.common.exception.ApiException;
import com.greennest.guesthouse.security.dto.AuthDtos.LoginRequest;
import com.greennest.guesthouse.security.dto.AuthDtos.LoginResponse;
import com.greennest.guesthouse.user.dto.UserDto;
import com.greennest.guesthouse.user.entity.Role;
import com.greennest.guesthouse.user.entity.User;
import com.greennest.guesthouse.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final TokenService tokens;

    public AuthService(UserRepository users, PasswordEncoder encoder, TokenService tokens) {
        this.users = users;
        this.encoder = encoder;
        this.tokens = tokens;
    }

    public LoginResponse login(LoginRequest request) {
        User user = users.findByEmailIgnoreCase(request.email().trim())
                .filter(u -> encoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password."));
        if (!user.isActive()) {
            throw ApiException.forbidden(user.isPending()
                    ? "Your account is waiting for admin approval."
                    : "Your account is deactivated. Please contact the admin.");
        }
        if (request.portal() != null && request.portal() != user.getRole()) {
            throw ApiException.forbidden(user.getRole() == Role.ADMIN
                    ? "This is an admin account. Use the admin login."
                    : "This is a resident account. Use the resident login.");
        }
        return new LoginResponse(tokens.issue(user), UserDto.from(user));
    }

    public void logout(String token) { tokens.revoke(token); }
}
